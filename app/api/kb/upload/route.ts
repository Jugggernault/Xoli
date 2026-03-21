import { NextRequest } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";
import { getToken } from "@/lib/auth-server";
import type { Id } from "@/convex/_generated/dataModel";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "text/plain",
  "text/markdown",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "text/html",
  "text/csv",
]);

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/kb/upload
//
// Accepts: multipart/form-data with fields:
//   - file        (File)
//   - orgId       (string) — Convex org_profiles ID
//   - resourceType ("guide" | "resource")
//   - uploadedByBetterAuthUserId (string)
//
// Flow:
//   1. Validate auth + inputs
//   2. Generate Convex Storage upload URL
//   3. Stream file bytes to Convex Storage
//   4. Call kb.onFileUploaded — creates kb_documents record + schedules Google indexing
//   5. Return { docId }
// ─────────────────────────────────────────────────────────────────────────────
export async function POST(request: NextRequest) {
  // ── Auth check ────────────────────────────────────────────────────────────
  const token = await getToken();
  if (!token) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  // ── Parse multipart body ──────────────────────────────────────────────────
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return Response.json({ error: "Invalid multipart body" }, { status: 400 });
  }

  const file = formData.get("file");
  const orgId = formData.get("orgId");
  const resourceType = formData.get("resourceType");
  const uploadedByBetterAuthUserId = formData.get("uploadedByBetterAuthUserId");

  if (
    !(file instanceof File) ||
    typeof orgId !== "string" ||
    !orgId ||
    (resourceType !== "guide" && resourceType !== "resource") ||
    typeof uploadedByBetterAuthUserId !== "string" ||
    !uploadedByBetterAuthUserId
  ) {
    return Response.json({ error: "Missing or invalid fields" }, { status: 400 });
  }

  // ── Validate file ─────────────────────────────────────────────────────────
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return Response.json(
      { error: `File exceeds ${MAX_FILE_SIZE_BYTES / 1024 / 1024} MB limit` },
      { status: 413 }
    );
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return Response.json(
      { error: `Unsupported file type: ${file.type}` },
      { status: 415 }
    );
  }

  // ── Generate Convex Storage upload URL ────────────────────────────────────
  let uploadUrl: string;
  try {
    uploadUrl = await convex.mutation(api.kb.generateUploadUrl, {});
  } catch (err) {
    console.error("[kb/upload] Failed to generate upload URL:", err);
    return Response.json({ error: "Storage unavailable" }, { status: 502 });
  }

  // ── Upload file to Convex Storage ─────────────────────────────────────────
  const fileBuffer = await file.arrayBuffer();

  const storageRes = await fetch(uploadUrl, {
    method: "POST",
    headers: { "Content-Type": file.type },
    body: fileBuffer,
  });

  if (!storageRes.ok) {
    return Response.json(
      { error: "Failed to upload file to storage" },
      { status: 502 }
    );
  }

  const { storageId } = (await storageRes.json()) as { storageId: string };

  // ── Create kb_documents record + trigger indexing ─────────────────────────
  let docId: Id<"kb_documents">;
  try {
    docId = await convex.mutation(api.kb.onFileUploaded, {
      orgId: orgId as Id<"org_profiles">,
      storageId: storageId as Id<"_storage">,
      name: file.name,
      mimeType: file.type,
      sizeBytes: file.size,
      resourceType,
      uploadedByBetterAuthUserId,
    });
  } catch (err) {
    console.error("[kb/upload] Failed to create document record:", err);
    return Response.json({ error: "Failed to record document" }, { status: 502 });
  }

  return Response.json({ docId }, { status: 201 });
}
