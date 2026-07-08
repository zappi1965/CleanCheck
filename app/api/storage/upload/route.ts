import { promises as fs } from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { uploadToSupabaseStorage, hasSupabaseServer, supabaseRest } from "@/lib/supabase-rest";
import { createPilotPhoto } from "@/lib/pilot-store";
import { requireApiSession } from "@/lib/api-security";
import { canUseDemoFallback, shouldFailInsteadOfFallback } from "@/lib/runtime-mode";
import { safeFilename } from "@/lib/sanitize";
import { analyzeUpload, defaultRetentionDays, type UploadPurpose } from "@/lib/upload-pipeline";
import { emitDomainEvent } from "@/lib/domain-events";

const UPLOAD_ROOT = path.join(process.cwd(), "public", "demo-uploads");
const MAX_UPLOAD_MB = Number(process.env.MAX_UPLOAD_MB || 12);
const allowedBuckets = new Set(["photos", "voice-notes", "signatures", "reports"]);
const allowedMimePrefixes = ["image/", "audio/", "application/pdf"];

function assertUploadAllowed(file: File, bucket: string) {
  if (!allowedBuckets.has(bucket)) throw new Error("Ungültiger Storage-Bucket.");
  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) throw new Error(`Datei ist zu groß. Limit: ${MAX_UPLOAD_MB} MB.`);
  const mime = file.type || "application/octet-stream";
  if (!allowedMimePrefixes.some((prefix) => mime.startsWith(prefix))) throw new Error("Dateityp ist nicht erlaubt.");
  if (bucket === "photos" && !mime.startsWith("image/")) throw new Error("Fotos müssen Bilddateien sein.");
  if (bucket === "voice-notes" && !mime.startsWith("audio/")) throw new Error("Sprachnotizen müssen Audiodateien sein.");
}

export async function POST(request: Request) {
  const auth = await requireApiSession();
  if (!auth.ok && process.env.AUTH_GUARD === "strict") return auth.response;

  try {
    const form = await request.formData();
    const file = form.get("file");
    const bucket = String(form.get("bucket") || "photos");
    const shiftId = String(form.get("shiftId") || "shift-today");
    const area = String(form.get("area") || "Objekt");
    const taskId = String(form.get("taskId") || "") || undefined;
    if (!(file instanceof File)) return NextResponse.json({ ok: false, message: "Keine Datei übergeben." }, { status: 400 });
    assertUploadAllowed(file, bucket);

    const bytes = Buffer.from(await file.arrayBuffer());
    const pipeline = analyzeUpload(bytes, { mimeType: file.type, fileName: file.name, bucket: bucket as UploadPurpose });
    const objectPath = `${shiftId}/${Date.now()}-${safeFilename(file.name || "upload.bin")}`;
    let url = `/demo-uploads/${bucket}/${objectPath}`;
    let mode: "supabase-storage" | "local-public" = "local-public";

    if (hasSupabaseServer()) {
      try {
        url = await uploadToSupabaseStorage(bucket, objectPath, bytes, file.type || "application/octet-stream");
        mode = "supabase-storage";
      } catch (error) {
        if (shouldFailInsteadOfFallback()) throw error;
        console.warn("Supabase storage failed, storing local demo upload", error);
      }
    } else if (!canUseDemoFallback()) {
      return NextResponse.json({ ok: false, message: "Supabase Storage ist im Produktivmodus erforderlich." }, { status: 503 });
    }

    if (mode === "local-public") {
      const target = path.join(UPLOAD_ROOT, bucket, objectPath);
      await fs.mkdir(path.dirname(target), { recursive: true });
      await fs.writeFile(target, bytes);
    }

    let storageFileId: string | undefined;
    if (hasSupabaseServer()) {
      try {
        const rows = await supabaseRest<Array<{ id: string }>>("/rest/v1/storage_files?select=id", {
          method: "POST",
          headers: { prefer: "return=representation" },
          body: JSON.stringify({
            organization_id: auth.ok ? auth.session.organizationId : "00000000-0000-0000-0000-000000000001",
            bucket,
            path: objectPath,
            file_type: file.type || "application/octet-stream",
            size_bytes: file.size,
            visibility: pipeline.privacy.customerVisibilityDefault,
            status: "active",
            metadata: { sha256: pipeline.sha256, derivativePlan: pipeline.derivativePlan, retentionDays: defaultRetentionDays(pipeline.privacy.retentionCategory), privacy: pipeline.privacy },
            created_by: auth.ok ? auth.session.userId : "30000000-0000-0000-0000-000000000004"
          })
        });
        storageFileId = rows[0]?.id;
      } catch (error) {
        if (shouldFailInsteadOfFallback()) throw error;
        console.warn("storage_files insert failed", error);
      }
    }

    const photo = bucket === "photos" ? await createPilotPhoto({
      shiftId,
      taskId,
      area,
      type: String(form.get("type") || "after") as "general" | "before" | "after" | "defect",
      url,
      uploadMode: mode,
      sizeBytes: file.size,
      note: `${area} · ${file.name || "Foto"}`
    }) : null;

    await emitDomainEvent({
      type: bucket === "photos" ? "photo.uploaded" : bucket === "signatures" ? "signature.created" : "file.uploaded",
      entityType: bucket,
      entityId: storageFileId || objectPath,
      payload: { shiftId, area, bucket, path: objectPath, mode, sha256: pipeline.sha256, sizeBytes: file.size, derivativePlan: pipeline.derivativePlan, privacy: pipeline.privacy },
      session: auth.ok ? auth.session : undefined
    });

    return NextResponse.json({
      ok: true,
      mode,
      url,
      bucket,
      path: objectPath,
      storageFileId,
      photo,
      fileName: file.name,
      mimeType: file.type,
      sizeBytes: file.size,
      sha256: pipeline.sha256,
      derivativePlan: pipeline.derivativePlan,
      retentionDays: defaultRetentionDays(pipeline.privacy.retentionCategory),
      privacy: pipeline.privacy,
      warnings: pipeline.warnings,
      shiftId,
      area,
      createdAt: new Date().toISOString()
    });
  } catch (error) {
    return NextResponse.json({ ok: false, message: error instanceof Error ? error.message : "Upload fehlgeschlagen." }, { status: 400 });
  }
}
