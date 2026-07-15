import { promises as fs } from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/api-security";
import { downloadFromSupabaseStorageAsService, supabaseUserRest } from "@/lib/supabase-rest";
import { readPilotState } from "@/lib/pilot-store";

const allowedBuckets = new Set(["photos", "voice-notes", "signatures", "reports"]);
const PRIVATE_UPLOAD_ROOT = path.join(process.cwd(), ".demo-db", "uploads");

function validPath(value: string) {
  return value.length <= 500 && !value.includes("\\") && !value.includes("..") && value.split("/").every((part) => /^[a-zA-Z0-9_.:-]+$/.test(part));
}

export async function GET(request: Request) {
  const auth = await requireApiSession();
  if (!auth.ok) return auth.response;
  const url = new URL(request.url);
  const bucket = url.searchParams.get("bucket") || "";
  const objectPath = url.searchParams.get("path") || "";
  if (!allowedBuckets.has(bucket) || !validPath(objectPath)) return NextResponse.json({ ok: false, message: "Ungültiger Dateiverweis." }, { status: 400 });
  const organizationId = objectPath.split("/")[0];
  if (auth.session.role !== "platform_admin" && organizationId !== auth.session.organizationId) return NextResponse.json({ ok: false, message: "Datei nicht gefunden." }, { status: 404 });

  try {
    if (auth.session.mode === "supabase") {
      if (!auth.session.accessToken) return NextResponse.json({ ok: false, message: "Sitzung abgelaufen." }, { status: 401 });
      const rows = await supabaseUserRest<Array<{ file_type: string; visibility: string; status: string }>>(`/rest/v1/storage_files?organization_id=eq.${encodeURIComponent(organizationId)}&bucket=eq.${encodeURIComponent(bucket)}&path=eq.${encodeURIComponent(objectPath)}&status=eq.active&select=file_type,visibility,status&limit=1`, auth.session.accessToken);
      const metadata = rows[0];
      if (!metadata) return NextResponse.json({ ok: false, message: "Datei nicht gefunden." }, { status: 404 });
      if (["customer", "property_manager"].includes(auth.session.role) && !["customer", "public"].includes(metadata.visibility)) return NextResponse.json({ ok: false, message: "Datei nicht freigegeben." }, { status: 403 });
      const file = await downloadFromSupabaseStorageAsService(bucket, objectPath);
      return new NextResponse(file.bytes, { headers: { "content-type": metadata.file_type || file.contentType, "cache-control": "private, no-store", "content-disposition": "inline", "x-content-type-options": "nosniff" } });
    }

    if (["customer", "property_manager"].includes(auth.session.role)) {
      const state = await readPilotState(auth.session);
      const expectedUrl = `/api/storage/file?bucket=${encodeURIComponent(bucket)}&path=${encodeURIComponent(objectPath)}`;
      const visible = state.photos.some((photo) => photo.url === expectedUrl && photo.visibleToCustomer);
      if (!visible) return NextResponse.json({ ok: false, message: "Datei nicht freigegeben." }, { status: 403 });
    }
    const absolute = path.join(PRIVATE_UPLOAD_ROOT, bucket, objectPath);
    const relative = path.relative(PRIVATE_UPLOAD_ROOT, absolute);
    if (relative.startsWith("..") || path.isAbsolute(relative)) return NextResponse.json({ ok: false, message: "Datei nicht gefunden." }, { status: 404 });
    const bytes = await fs.readFile(absolute);
    const extension = path.extname(absolute).toLowerCase();
    const contentType = extension === ".png" ? "image/png" : extension === ".jpg" || extension === ".jpeg" ? "image/jpeg" : extension === ".webp" ? "image/webp" : extension === ".pdf" ? "application/pdf" : extension === ".mp3" ? "audio/mpeg" : extension === ".m4a" ? "audio/mp4" : extension === ".ogg" ? "audio/ogg" : extension === ".wav" ? "audio/wav" : "application/octet-stream";
    return new NextResponse(bytes, { headers: { "content-type": contentType, "cache-control": "private, no-store", "content-disposition": "inline", "x-content-type-options": "nosniff" } });
  } catch {
    return NextResponse.json({ ok: false, message: "Datei nicht gefunden." }, { status: 404 });
  }
}
