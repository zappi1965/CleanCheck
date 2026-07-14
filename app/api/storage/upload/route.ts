import { promises as fs } from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { getSupabaseConfig, supabaseUserRest, uploadToSupabaseStorageAsUser } from "@/lib/supabase-rest";
import { createPilotPhoto, readPilotState } from "@/lib/pilot-store";
import { canAccessShift, requireApiSession } from "@/lib/api-security";
import { canUseDemoFallback } from "@/lib/runtime-mode";
import { analyzeUpload, defaultRetentionDays, type UploadPurpose } from "@/lib/upload-pipeline";
import { emitDomainEvent } from "@/lib/domain-events";

const UPLOAD_ROOT = path.join(process.cwd(), ".demo-db", "uploads");
const MAX_UPLOAD_MB = Math.min(25, Math.max(1, Number(process.env.MAX_UPLOAD_MB || 12)));
const allowedBuckets = new Set<UploadPurpose>(["photos", "voice-notes", "signatures", "reports"]);

type DetectedFile = { mime: string; extension: string };

function detectFile(bytes: Buffer): DetectedFile | null {
  if (bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { mime: "image/png", extension: "png" };
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { mime: "image/jpeg", extension: "jpg" };
  if (bytes.length >= 12 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return { mime: "image/webp", extension: "webp" };
  if (bytes.length >= 5 && bytes.toString("ascii", 0, 5) === "%PDF-") return { mime: "application/pdf", extension: "pdf" };
  if (bytes.length >= 12 && bytes.toString("ascii", 4, 8) === "ftyp") return { mime: "audio/mp4", extension: "m4a" };
  if (bytes.length >= 3 && bytes.toString("ascii", 0, 3) === "ID3") return { mime: "audio/mpeg", extension: "mp3" };
  if (bytes.length >= 12 && bytes.toString("ascii", 0, 4) === "OggS") return { mime: "audio/ogg", extension: "ogg" };
  if (bytes.length >= 12 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WAVE") return { mime: "audio/wav", extension: "wav" };
  return null;
}

function bucketAccepts(bucket: UploadPurpose, file: DetectedFile) {
  if (bucket === "photos" || bucket === "signatures") return file.mime.startsWith("image/");
  if (bucket === "voice-notes") return file.mime.startsWith("audio/");
  return file.mime === "application/pdf";
}

function canUploadBucket(role: string, bucket: UploadPurpose) {
  if (bucket === "reports") return ["team_lead", "service_admin", "platform_admin"].includes(role);
  if (bucket === "photos" || bucket === "voice-notes") return ["employee", "team_lead", "service_admin", "platform_admin"].includes(role);
  return ["employee", "team_lead", "service_admin", "customer", "property_manager", "platform_admin"].includes(role);
}

export async function POST(request: Request) {
  const auth = await requireApiSession();
  if (!auth.ok) return auth.response;

  try {
    const form = await request.formData();
    const file = form.get("file");
    const bucketValue = String(form.get("bucket") || "photos") as UploadPurpose;
    const shiftId = String(form.get("shiftId") || "").trim();
    const area = String(form.get("area") || "Objekt").trim().slice(0, 160);
    const taskId = String(form.get("taskId") || "").trim().slice(0, 120) || undefined;
    if (!(file instanceof File)) return NextResponse.json({ ok: false, message: "Keine Datei übergeben." }, { status: 400 });
    if (!allowedBuckets.has(bucketValue) || !canUploadBucket(auth.session.role, bucketValue)) return NextResponse.json({ ok: false, message: "Keine Berechtigung für diesen Uploadtyp." }, { status: 403 });
    if (!shiftId || !/^[a-zA-Z0-9_.:-]{1,120}$/.test(shiftId)) return NextResponse.json({ ok: false, message: "Ungültige Einsatz-ID." }, { status: 422 });
    if (file.size <= 0 || file.size > MAX_UPLOAD_MB * 1024 * 1024) return NextResponse.json({ ok: false, message: `Dateigröße muss zwischen 1 Byte und ${MAX_UPLOAD_MB} MB liegen.` }, { status: 413 });

    const state = await readPilotState(auth.session);
    const shift = state.shifts.find((item) => item.id === shiftId);
    if (!shift || !canAccessShift(auth.session, shift)) return NextResponse.json({ ok: false, message: "Einsatz nicht gefunden oder nicht zugänglich." }, { status: 404 });
    if (["abgeschlossen", "wartet_auf_freigabe"].includes(shift.status) && bucketValue !== "reports") return NextResponse.json({ ok: false, message: "Zu abgeschlossenen Einsätzen können keine Nachweise nachgetragen werden." }, { status: 409 });

    const bytes = Buffer.from(await file.arrayBuffer());
    const detected = detectFile(bytes);
    if (!detected || !bucketAccepts(bucketValue, detected)) return NextResponse.json({ ok: false, message: "Dateisignatur passt nicht zum gewählten Uploadtyp." }, { status: 415 });
    const pipeline = analyzeUpload(bytes, { mimeType: detected.mime, fileName: file.name, bucket: bucketValue });
    const objectPath = `${auth.session.organizationId}/${shiftId}/${crypto.randomUUID()}.${detected.extension}`;
    let url = `/api/storage/file?bucket=${encodeURIComponent(bucketValue)}&path=${encodeURIComponent(objectPath)}`;
    let mode: "supabase-storage" | "local-public" = "local-public";
    let storageFileId: string | undefined;
    let photo: Awaited<ReturnType<typeof createPilotPhoto>> | null = null;

    const userSupabase = auth.session.mode === "supabase" && Boolean(auth.session.accessToken) && Boolean(getSupabaseConfig()?.anonKey);
    if (userSupabase) {
      const accessToken = auth.session.accessToken!;
      await uploadToSupabaseStorageAsUser(bucketValue, objectPath, bytes, detected.mime, accessToken);
      url = `/api/storage/file?bucket=${encodeURIComponent(bucketValue)}&path=${encodeURIComponent(objectPath)}`;
      mode = "supabase-storage";
      const storageRows = await supabaseUserRest<Array<{ id: string }>>("/rest/v1/storage_files?select=id", accessToken, {
        method: "POST",
        headers: { prefer: "return=representation" },
        body: JSON.stringify({
          organization_id: auth.session.organizationId,
          bucket: bucketValue,
          path: objectPath,
          file_type: detected.mime,
          size_bytes: file.size,
          visibility: String(form.get("visibleToCustomer") || "true") === "true" ? "customer" : "internal",
          status: "active",
          metadata: { sha256: pipeline.sha256, derivativePlan: pipeline.derivativePlan, retentionDays: defaultRetentionDays(pipeline.privacy.retentionCategory), privacy: pipeline.privacy },
          created_by: auth.session.userId
        })
      });
      storageFileId = storageRows[0]?.id;
      if (bucketValue === "photos") {
        const rows = await supabaseUserRest<Array<{ id: string; organization_id: string }>>(`/rest/v1/shifts?external_id=eq.${encodeURIComponent(shiftId)}&select=id,organization_id&limit=1`, accessToken);
        if (!rows[0]) throw new Error("Einsatz konnte in Supabase nicht aufgelöst werden.");
        const externalId = `photo-${crypto.randomUUID()}`;
        await supabaseUserRest("/rest/v1/photos", accessToken, {
          method: "POST",
          body: JSON.stringify({ external_id: externalId, organization_id: rows[0].organization_id, shift_id: rows[0].id, type: String(form.get("type") || "after"), url, uploaded_by: auth.session.userId, visible_to_customer: String(form.get("visibleToCustomer") || "true") === "true", ai_description: `${area} · ${file.name || "Foto"}`, timestamp: new Date().toISOString() })
        });
        photo = { id: externalId, shiftId, taskId, area, type: String(form.get("type") || "after") as "general" | "before" | "after" | "defect", createdAt: new Date().toISOString(), visibleToCustomer: String(form.get("visibleToCustomer") || "true") === "true", note: `${area} · ${file.name || "Foto"}`, url, uploadMode: mode, sizeBytes: file.size };
      }
    } else {
      if (!canUseDemoFallback()) return NextResponse.json({ ok: false, message: "Eine aktive Supabase-Benutzersitzung ist für Produktionsuploads erforderlich." }, { status: 503 });
      const target = path.join(UPLOAD_ROOT, bucketValue, objectPath);
      await fs.mkdir(path.dirname(target), { recursive: true });
      await fs.writeFile(target, bytes, { flag: "wx" });
      if (bucketValue === "photos") {
        photo = await createPilotPhoto({ shiftId, taskId, area, type: String(form.get("type") || "after") as "general" | "before" | "after" | "defect", url, uploadMode: mode, sizeBytes: file.size, note: `${area} · ${file.name || "Foto"}` }, auth.session);
      }
    }

    await emitDomainEvent({
      type: bucketValue === "photos" ? "photo.uploaded" : bucketValue === "signatures" ? "signature.file_uploaded" : "file.uploaded",
      entityType: bucketValue,
      entityId: storageFileId || objectPath,
      payload: { shiftId, area, bucket: bucketValue, path: objectPath, mode, sha256: pipeline.sha256, sizeBytes: file.size, privacy: pipeline.privacy },
      session: auth.session
    });

    return NextResponse.json({
      ok: true,
      mode,
      url,
      bucket: bucketValue,
      path: objectPath,
      storageFileId,
      photo,
      fileName: file.name,
      mimeType: detected.mime,
      sizeBytes: file.size,
      sha256: pipeline.sha256,
      retentionDays: defaultRetentionDays(pipeline.privacy.retentionCategory),
      warnings: pipeline.warnings,
      shiftId,
      area,
      createdAt: new Date().toISOString()
    });
  } catch (error) {
    return NextResponse.json({ ok: false, message: error instanceof Error ? error.message : "Upload fehlgeschlagen." }, { status: 400 });
  }
}
