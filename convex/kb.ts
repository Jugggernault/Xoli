import { mutation, action, query, internalMutation, internalAction } from "./_generated/server";
import { v } from "convex/values";
import { api, internal } from "./_generated/api";

// ─────────────────────────────────────────────────────────────────────────────
// generateUploadUrl
// Client calls this to get a short-lived Convex Storage upload URL.
// After a successful upload, the client must call onFileUploaded.
// ─────────────────────────────────────────────────────────────────────────────
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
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
    const now = Date.now();

    const docId = await ctx.db.insert("kb_documents", {
      orgId: args.orgId,
      storageId: args.storageId,
      name: args.name,
      mimeType: args.mimeType,
      sizeBytes: args.sizeBytes,
      resourceType: args.resourceType,
      uploadedByBetterAuthUserId: args.uploadedByBetterAuthUserId,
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

    // Schedule Google cleanup before deleting the DB record
    if (doc.googleFileId) {
      await ctx.scheduler.runAfter(0, internal.kb.deleteFromGoogleFileSearch, {
        googleFileId: doc.googleFileId,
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
      v.literal("indexed"),
      v.literal("failed")
    ),
    googleFileId: v.optional(v.string()),
    processingError: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.docId, {
      status: args.status,
      googleFileId: args.googleFileId,
      processingError: args.processingError,
      updatedAt: Date.now(),
    });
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
    const doc = await ctx.runQuery(api.kb.getDocumentById, { docId: args.docId });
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
    const org = await ctx.runQuery(api.kb.getOrgById, { orgId: doc.orgId });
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
              display_name: `${org.name} — Base de connaissances`,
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

      // ── 2. Upload file to the store ───────────────────────────────────────
      const fileBuffer = await blob.arrayBuffer();
      const metadata = JSON.stringify({
        display_name: doc.name,
        mime_type: doc.mimeType,
      });
      const metaBlob = new Blob([metadata], { type: "application/json" });
      const fileBlob = new Blob([fileBuffer], { type: doc.mimeType });

      const form = new FormData();
      form.append("metadata", metaBlob);
      form.append("file", fileBlob, doc.name);

      const uploadRes = await fetch(
        `${GEMINI_API}/upload/v1beta/${storeName}:uploadFile?key=${apiKey}`,
        { method: "POST", body: form },
      );

      if (!uploadRes.ok) {
        throw new Error(
          `Failed to upload to File Search Store: ${uploadRes.status} ${await uploadRes.text()}`,
        );
      }

      const uploadData = (await uploadRes.json()) as { name: string };

      // ── 3. Mark document as indexed ───────────────────────────────────────
      await ctx.runMutation(internal.kb.updateDocumentStatus, {
        docId: args.docId,
        status: "indexed",
        googleFileId: uploadData.name,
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
// ─────────────────────────────────────────────────────────────────────────────
export const deleteFromGoogleFileSearch = internalAction({
  args: { googleFileId: v.string() },
  handler: async (ctx, args) => {
    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!apiKey) return;

    try {
      await fetch(
        `${GEMINI_API}/v1beta/${args.googleFileId}?key=${apiKey}`,
        { method: "DELETE" },
      );
    } catch (err) {
      // Log but don't throw — document is already removed from our DB
      console.error("[kb] Failed to delete from Google File Search:", err);
    }
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Internal queries used by actions (actions cannot read ctx.db directly)
// ─────────────────────────────────────────────────────────────────────────────
export const getDocumentById = query({
  args: { docId: v.id("kb_documents") },
  handler: async (ctx, args) => ctx.db.get(args.docId),
});

export const getOrgById = query({
  args: { orgId: v.id("org_profiles") },
  handler: async (ctx, args) => ctx.db.get(args.orgId),
});
