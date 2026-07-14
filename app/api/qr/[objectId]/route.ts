import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { serviceObjects } from "@/lib/demo-data";
import { canAccessObjectId, requireApiPermission } from "@/lib/api-security";
import { getSupabaseConfig, supabaseUserRest } from "@/lib/supabase-rest";

export async function GET(request: Request, { params }: { params: Promise<{ objectId: string }> }) {
  const auth = await requireApiPermission("manage_objects");
  if (!auth.ok) return auth.response;
  const { objectId } = await params;
  if (!/^[a-zA-Z0-9_.:-]{1,120}$/.test(objectId)) return NextResponse.json({ ok: false, message: "Ungültige Objekt-ID." }, { status: 422 });
  if (!canAccessObjectId(auth.session, objectId)) return NextResponse.json({ ok: false, message: "Objekt nicht gefunden oder nicht zugänglich." }, { status: 404 });

  let object: { id: string; name: string; address: string; qrCodeToken: string } | null = serviceObjects.find((item) => item.id === objectId) || null;
  if (auth.session.mode === "supabase" && auth.session.accessToken && getSupabaseConfig()?.anonKey) {
    const rows = await supabaseUserRest<Array<{ external_id?: string; name: string; address: string; qr_code_token: string }>>(`/rest/v1/objects?or=(external_id.eq.${encodeURIComponent(objectId)},id.eq.${encodeURIComponent(objectId)})&select=external_id,name,address,qr_code_token&limit=1`, auth.session.accessToken);
    if (rows[0]) object = { id: rows[0].external_id || objectId, name: rows[0].name, address: rows[0].address, qrCodeToken: rows[0].qr_code_token };
  }
  if (!object) return NextResponse.json({ ok: false, message: "Objekt nicht gefunden." }, { status: 404 });

  const origin = new URL(request.url).origin;
  const target = `${origin}/employee/scan?token=${encodeURIComponent(object.qrCodeToken)}`;
  const png = await QRCode.toBuffer(target, { width: 512, margin: 2, errorCorrectionLevel: "H" });
  return new NextResponse(new Uint8Array(png), { headers: { "content-type": "image/png", "cache-control": "private, no-store", "content-security-policy": "default-src 'none'", "x-content-type-options": "nosniff", "x-cleancheck-object": encodeURIComponent(object.name) } });
}
