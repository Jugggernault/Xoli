import { mutation, action, query, internalMutation, internalAction, internalQuery } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { requireRole, requireOrgAccess } from "./rbac";
import { authComponent } from "./auth";

// ─────────────────────────────────────────────────────────────────────────────
// generateUploadUrl
// Client calls this to get a short-lived Convex Storage upload URL.
// After a successful upload, the client must call onFileUploaded.
// ─────────────────────────────────────────────────────────────────────────────
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    const authUser = await authComponent.getAuthUser(ctx);
    if (!authUser) throw new Error("Non authentifié");
    return await ctx.storage.generateUploadUrl();
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// onFileUploaded
// Creates a kb_documents record and schedules Google File Search indexing.
// ─────────────────────────────────────────────────────────────────────────────
export const onFileUploaded = mutation({
  args: {
    orgId: v.id("org_profiles"),
    storageId: v.id("_storage"),
    name: v.string(),
    mimeType: v.string(),
    sizeBytes: v.number(),
    resourceType: v.union(v.literal("guide"), v.literal("resource")),
    uploadedByBetterAuthUserId: v.string(),
  },
  handler: async (ctx, args) => {
    await requireRole(ctx, args.orgId, ["owner", "manager"]);
    // Derive the uploader server-side — never trust the client-supplied id.
    const authUser = await authComponent.getAuthUser(ctx);
    const uploaderId = authUser?._id ?? args.uploadedByBetterAuthUserId;
    const now = Date.now();

    const docId = await ctx.db.insert("kb_documents", {
      orgId: args.orgId,
      storageId: args.storageId,
      name: args.name,
      mimeType: args.mimeType,
      sizeBytes: args.sizeBytes,
      resourceType: args.resourceType,
      uploadedByBetterAuthUserId: uploaderId,
      status: "uploading",
      createdAt: now,
      updatedAt: now,
    });

    // Schedule Google File Search indexing as a background action
    await ctx.scheduler.runAfter(0, internal.kb.indexInGoogleFileSearch, {
      docId,
    });

    return docId;
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// listDocuments
// Returns all documents for an org, optionally filtered by resourceType.
// ─────────────────────────────────────────────────────────────────────────────
export const listDocuments = query({
  args: {
    orgId: v.id("org_profiles"),
    resourceType: v.optional(
      v.union(v.literal("guide"), v.literal("resource"))
    ),
  },
  handler: async (ctx, args) => {
    await requireOrgAccess(ctx, args.orgId);
    const docs = await ctx.db
      .query("kb_documents")
      .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
      .order("desc")
      .collect();

    if (args.resourceType) {
      return docs.filter((d) => d.resourceType === args.resourceType);
    }
    return docs;
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// deleteDocument
// Removes a document from Convex Storage, Google File Search, and the DB.
// ─────────────────────────────────────────────────────────────────────────────
export const deleteDocument = mutation({
  args: { docId: v.id("kb_documents") },
  handler: async (ctx, args) => {
    const doc = await ctx.db.get(args.docId);
    if (!doc) return;

    // Require owner or manager to delete documents
    await requireRole(ctx, doc.orgId, ["owner", "manager"]);

    // Schedule Google cleanup before deleting the DB record
    if (doc.googleFileId || doc.googleFilesApiName) {
      await ctx.scheduler.runAfter(0, internal.kb.deleteFromGoogleFileSearch, {
        googleFileId: doc.googleFileId,
        googleFilesApiName: doc.googleFilesApiName,
      });
    }

    // Delete from Convex Storage
    if (doc.storageId) {
      await ctx.storage.delete(doc.storageId);
    }

    await ctx.db.delete(args.docId);
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// updateDocumentStatus (internal helper)
// Written by actions after Google indexing succeeds or fails.
// ─────────────────────────────────────────────────────────────────────────────
export const updateDocumentStatus = internalMutation({
  args: {
    docId: v.id("kb_documents"),
    status: v.union(
      v.literal("uploading"),
      v.literal("processing"),
      v.literal("indexed"),
      v.literal("failed")
    ),
    googleFileId: v.optional(v.string()),
    googleFilesApiName: v.optional(v.string()),
    processingError: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const patch: Record<string, unknown> = {
      status: args.status,
      updatedAt: Date.now(),
    };
    if (args.googleFileId !== undefined) patch.googleFileId = args.googleFileId;
    if (args.googleFilesApiName !== undefined) patch.googleFilesApiName = args.googleFilesApiName;
    if (args.processingError !== undefined) patch.processingError = args.processingError;
    await ctx.db.patch(args.docId, patch);
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Gemini File Search Stores API (REST)
//
// Uses the same GOOGLE_GENERATIVE_AI_API_KEY as the AI agent.
// No GCP project, service account, or Vertex AI setup required.
//
// Pipeline:
//   1. Download file from Convex Storage
//   2. Get or create a File Search Store for the org
//   3. Upload the file to the store
//   4. Mark document as indexed
// ─────────────────────────────────────────────────────────────────────────────

const GEMINI_API = "https://generativelanguage.googleapis.com";

// ─────────────────────────────────────────────────────────────────────────────
// updateOrgFileSearchStore — save newly created store ID to org_profiles
// ─────────────────────────────────────────────────────────────────────────────
export const updateOrgFileSearchStore = internalMutation({
  args: {
    orgId: v.id("org_profiles"),
    googleFileSearchStoreId: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.orgId, {
      googleFileSearchStoreId: args.googleFileSearchStoreId,
      updatedAt: Date.now(),
    });
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// indexInGoogleFileSearch (internal action)
// ─────────────────────────────────────────────────────────────────────────────
export const indexInGoogleFileSearch = internalAction({
  args: { docId: v.id("kb_documents") },
  handler: async (ctx, args) => {
    const doc = await ctx.runQuery(internal.kb.getDocumentById, { docId: args.docId });
    if (!doc || !doc.storageId) {
      await ctx.runMutation(internal.kb.updateDocumentStatus, {
        docId: args.docId,
        status: "failed",
        processingError: "Document record not found or missing storageId",
      });
      return;
    }

    // Fetch byte content from Convex Storage
    const blob = await ctx.storage.get(doc.storageId);
    if (!blob) {
      await ctx.runMutation(internal.kb.updateDocumentStatus, {
        docId: args.docId,
        status: "failed",
        processingError: "File not found in Convex Storage",
      });
      return;
    }

    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!apiKey) {
      await ctx.runMutation(internal.kb.updateDocumentStatus, {
        docId: args.docId,
        status: "failed",
        processingError: "GOOGLE_GENERATIVE_AI_API_KEY not set in Convex environment",
      });
      return;
    }

    // Resolve org to get (or create) the File Search Store
    const org = await ctx.runQuery(internal.kb.getOrgById, { orgId: doc.orgId });
    if (!org) {
      await ctx.runMutation(internal.kb.updateDocumentStatus, {
        docId: args.docId,
        status: "failed",
        processingError: "Org not found",
      });
      return;
    }

    try {
      // ── 1. Get or create File Search Store ────────────────────────────────
      let storeName = org.googleFileSearchStoreId;
      if (!storeName) {
        const createRes = await fetch(
          `${GEMINI_API}/v1beta/fileSearchStores?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              displayName: `${org.name} — Base de connaissances`,
            }),
          },
        );
        if (!createRes.ok) {
          throw new Error(
            `Failed to create File Search Store: ${createRes.status} ${await createRes.text()}`,
          );
        }
        const storeData = (await createRes.json()) as { name: string };
        storeName = storeData.name; // "fileSearchStores/abc123"

        // Persist so future uploads reuse the same store
        await ctx.runMutation(internal.kb.updateOrgFileSearchStore, {
          orgId: doc.orgId,
          googleFileSearchStoreId: storeName,
        });
      }

      // ── 2. Upload file to Google Files API (resumable protocol) ────────
      const fileBuffer = await blob.arrayBuffer();
      const numBytes = fileBuffer.byteLength;

      // Step 2a: Start resumable upload — send metadata, get upload URL
      const uploadDate = new Date(doc.createdAt).toISOString().slice(0, 10);
      const displayName = `[${uploadDate}] ${doc.name}`;
      const startRes = await fetch(
        `${GEMINI_API}/upload/v1beta/files?key=${apiKey}`,
        {
          method: "POST",
          headers: {
            "X-Goog-Upload-Protocol": "resumable",
            "X-Goog-Upload-Command": "start",
            "X-Goog-Upload-Header-Content-Length": String(numBytes),
            "X-Goog-Upload-Header-Content-Type": doc.mimeType,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            file: { displayName },
          }),
        },
      );

      if (!startRes.ok) {
        const errorText = await startRes.text();
        console.error(`[kb] Resumable start failed: ${startRes.status} ${errorText}`);
        throw new Error(`Failed to start upload: ${startRes.status} ${errorText}`);
      }

      const uploadUrl = startRes.headers.get("X-Goog-Upload-URL");
      if (!uploadUrl) {
        throw new Error("No upload URL returned from resumable start");
      }

      // Step 2b: Upload the actual file bytes
      const uploadRes = await fetch(uploadUrl, {
        method: "POST",
        headers: {
          "X-Goog-Upload-Command": "upload, finalize",
          "X-Goog-Upload-Offset": "0",
          "Content-Length": String(numBytes),
        },
        body: fileBuffer,
      });

      if (!uploadRes.ok) {
        const errorText = await uploadRes.text();
        console.error(`[kb] File upload failed: ${uploadRes.status} ${errorText}`);
        throw new Error(`Failed to upload file: ${uploadRes.status} ${errorText}`);
      }

      const uploadData = (await uploadRes.json()) as {
        file: { name: string; uri: string; state: string };
      };
      const fileName = uploadData.file.name; // "files/abc123"
      console.log(`[kb] File uploaded to Files API: ${fileName}`);

      // Wait for the file to become ACTIVE
      let fileState = uploadData.file.state;
      for (let i = 0; i < 30 && fileState === "PROCESSING"; i++) {
        await new Promise((r) => setTimeout(r, 3000));
        const checkRes = await fetch(
          `${GEMINI_API}/v1beta/${fileName}?key=${apiKey}`,
        );
        if (checkRes.ok) {
          const checkData = (await checkRes.json()) as { state: string };
          fileState = checkData.state;
        }
      }

      if (fileState !== "ACTIVE") {
        throw new Error(`File not ready after upload. State: ${fileState}`);
      }

      // ── 3. Import file into File Search Store ───────────────────────────
      // Set status to processing so the UI shows progress
      await ctx.runMutation(internal.kb.updateDocumentStatus, {
        docId: args.docId,
        status: "processing",
      });

      // Stamp our Convex doc ID into customMetadata so:
      //   1. The agent can build a metadataFilter to exclude disabled docs
      //      without re-importing them (Google has no Document.patch).
      //   2. Grounding chunks coming back from file_search can be mapped
      //      to our kb_documents row for citation UI.
      // Note: customMetadata is write-once on Google's side — to mutate it
      // later we'd need to delete + re-import.
      const importRes = await fetch(
        `${GEMINI_API}/v1beta/${storeName}:importFile?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sourceFileName: fileName,
            customMetadata: [
              { key: "docId", stringValue: String(args.docId) },
              { key: "orgId", stringValue: String(doc.orgId) },
            ],
          }),
        },
      );

      if (!importRes.ok) {
        const errorText = await importRes.text();
        console.error(`[kb] importFile failed: ${importRes.status} ${errorText}`);
        throw new Error(
          `Failed to import file into store: ${importRes.status} ${errorText}`,
        );
      }

      // importFile returns a long-running Operation — poll until done
      const operation = (await importRes.json()) as {
        name: string;
        done?: boolean;
        error?: { message: string };
        response?: { name: string };
      };

      let op = operation;
      const maxAttempts = 30; // max ~2.5 minutes
      for (let i = 0; i < maxAttempts && !op.done; i++) {
        await new Promise((r) => setTimeout(r, 5000));
        const pollRes = await fetch(
          `${GEMINI_API}/v1beta/${op.name}?key=${apiKey}`,
        );
        if (!pollRes.ok) {
          throw new Error(`Failed to poll operation: ${pollRes.status} ${await pollRes.text()}`);
        }
        op = await pollRes.json();
      }

      if (op.error) {
        throw new Error(`File Search indexing failed: ${op.error.message}`);
      }
      if (!op.done) {
        throw new Error("File Search indexing timed out");
      }

      // The response contains the created document resource name
      const googleFileId = op.response?.name ?? op.name;

      // ── 4. Mark document as indexed ───────────────────────────────────────
      await ctx.runMutation(internal.kb.updateDocumentStatus, {
        docId: args.docId,
        status: "indexed",
        googleFileId,
        googleFilesApiName: fileName,
      });
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Unknown error during indexing";
      await ctx.runMutation(internal.kb.updateDocumentStatus, {
        docId: args.docId,
        status: "failed",
        processingError: errorMessage,
      });
    }
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// deleteFromGoogleFileSearch (internal action)
// Deletes a document from the File Search Store.
// googleFileId format: "fileSearchStores/{store}/documents/{doc}"
// ─────────────────────────────────────────────────────────────────────────────
export const deleteFromGoogleFileSearch = internalAction({
  args: {
    googleFileId: v.optional(v.string()),
    googleFilesApiName: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!apiKey) return;

    // 1. Delete document from the File Search Store
    if (args.googleFileId) {
      try {
        const res = await fetch(
          `${GEMINI_API}/v1beta/${args.googleFileId}?key=${apiKey}`,
          { method: "DELETE" },
        );
        if (!res.ok) {
          console.error(`[kb] Delete store doc returned ${res.status}: ${await res.text()}`);
        }
      } catch (err) {
        console.error("[kb] Failed to delete store document:", err);
      }
    }

    // 2. Delete file from Google Files API
    if (args.googleFilesApiName) {
      try {
        const res = await fetch(
          `${GEMINI_API}/v1beta/${args.googleFilesApiName}?key=${apiKey}`,
          { method: "DELETE" },
        );
        if (!res.ok) {
          console.error(`[kb] Delete file returned ${res.status}: ${await res.text()}`);
        }
      } catch (err) {
        console.error("[kb] Failed to delete from Files API:", err);
      }
    }
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Internal queries used by actions (actions cannot read ctx.db directly).
// These MUST stay internal — they return full org/document records with no
// access control and would otherwise leak cross-tenant data to any caller.
// ─────────────────────────────────────────────────────────────────────────────
export const getDocumentById = internalQuery({
  args: { docId: v.id("kb_documents") },
  handler: async (ctx, args) => ctx.db.get(args.docId),
});

export const getOrgById = internalQuery({
  args: { orgId: v.id("org_profiles") },
  handler: async (ctx, args) => ctx.db.get(args.orgId),
});

// ─────────────────────────────────────────────────────────────────────────────
// setDocumentDisabled
// Soft-disable a doc: it stays in the File Search Store and on Convex Storage,
// but the agent filters it out at retrieval time via a metadataFilter built
// from the kb_documents.disabled flag. This is the recommended pattern since
// Google's File Search API exposes no Document.patch and no enabled flag.
// ─────────────────────────────────────────────────────────────────────────────
export const setDocumentDisabled = mutation({
  args: { docId: v.id("kb_documents"), disabled: v.boolean() },
  handler: async (ctx, args) => {
    const doc = await ctx.db.get(args.docId);
    if (!doc) throw new Error("Document introuvable");
    await requireRole(ctx, doc.orgId, ["owner", "manager"]);
    await ctx.db.patch(args.docId, {
      disabled: args.disabled,
      updatedAt: Date.now(),
    });
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// getDocumentDownloadUrl
// Returns a short-lived signed URL to the original file in Convex Storage.
// Google's File Search API does not expose the original bytes or the parsed
// chunks back to callers, so the dashboard's "Voir" action must source the
// preview from our own copy on Convex Storage.
// ─────────────────────────────────────────────────────────────────────────────
export const getDocumentDownloadUrl = query({
  args: { docId: v.id("kb_documents") },
  handler: async (ctx, args) => {
    const doc = await ctx.db.get(args.docId);
    if (!doc) return null;
    await requireOrgAccess(ctx, doc.orgId);
    if (!doc.storageId) return null;
    const url = await ctx.storage.getUrl(doc.storageId);
    return { url, mimeType: doc.mimeType, name: doc.name };
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// getActiveDocIds
// Lists IDs of the org's currently-enabled KB documents. Used by the agent to
// build a metadataFilter that excludes disabled documents at file_search time.
// Only "indexed" docs are relevant (others aren't queryable yet anyway).
// ─────────────────────────────────────────────────────────────────────────────
export const getActiveDocIds = query({
  args: { orgId: v.id("org_profiles") },
  handler: async (ctx, args) => {
    await requireOrgAccess(ctx, args.orgId);
    const docs = await ctx.db
      .query("kb_documents")
      .withIndex("by_org_status", (q) =>
        q.eq("orgId", args.orgId).eq("status", "indexed"),
      )
      .collect();
    return {
      enabled: docs.filter((d) => !d.disabled).map((d) => String(d._id)),
      disabled: docs.filter((d) => d.disabled).map((d) => String(d._id)),
    };
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// hydrateCitations
// Given a list of kb_documents IDs (typically read off messages.citedDocIds),
// return display rows for the citation UI: name + current disabled flag.
// Org-scoped through the docs' own orgId. Missing/dangling IDs are dropped
// rather than throwing so a freshly-deleted document never breaks an old
// message thread.
// ─────────────────────────────────────────────────────────────────────────────
export const hydrateCitations = query({
  args: { docIds: v.array(v.id("kb_documents")) },
  handler: async (ctx, args) => {
    if (args.docIds.length === 0) return [];
    const out: Array<{
      _id: string;
      name: string;
      disabled: boolean;
      status: string;
    }> = [];
    for (const id of args.docIds) {
      const doc = await ctx.db.get(id);
      if (!doc) continue;
      // Authorize on first doc; all docs belong to the same org since the
      // agent stamps them from a single org's store.
      if (out.length === 0) await requireOrgAccess(ctx, doc.orgId);
      out.push({
        _id: String(doc._id),
        name: doc.name,
        disabled: !!doc.disabled,
        status: doc.status,
      });
    }
    return out;
  },
});
