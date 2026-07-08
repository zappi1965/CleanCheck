import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { serviceObjects } from "@/lib/demo-data";
import { hasSupabaseServer, supabaseRest } from "@/lib/supabase-rest";

async function resolveObject(objectId: string) {
  if (hasSupabaseServer()) {
    try {
      const rows = await supabaseRest<Array<{ external_id?: string; name: string; address: string; qr_code_token: string }>>(`/rest/v1/objects?or=(external_id.eq.${encodeURIComponent(objectId)},id.eq.${encodeURIComponent(objectId)})&select=external_id,name,address,qr_code_token&limit=1`);
      if (rows[0]) return { id: rows[0].external_id || objectId, name: rows[0].name, address: rows[0].address, qrCodeToken: rows[0].qr_code_token };
    } catch (error) {
      console.warn("QR object lookup failed, using demo object", error);
    }
  }
  const object = serviceObjects.find((item) => item.id === objectId || item.qrCodeToken === objectId) || serviceObjects[0];
  return object;
}

export async function GET(request: Request, { params }: { params: Promise<{ objectId: string }> }) {
  const { objectId } = await params;
  const object = await resolveObject(objectId);
  const origin = new URL(request.url).origin;
  const token = object.qrCodeToken;
  const target = `${origin}/employee/scan?token=${encodeURIComponent(token)}`;
  const png = await QRCode.toBuffer(target, { width: 512, margin: 2, errorCorrectionLevel: "M" });
  return new NextResponse(new Uint8Array(png), { headers: { "content-type": "image/png", "cache-control": "no-store", "x-cleancheck-object": object.name } });
}
