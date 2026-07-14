import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { appendJsonItem } from "@/lib/server-store";
import { canAccessShift, requireApiSession } from "@/lib/api-security";
import { readPilotState } from "@/lib/pilot-store";
import { serviceObjects } from "@/lib/demo-data";

export type QrScanEvent = {
  id: string;
  organizationId: string;
  tokenHash: string;
  objectId?: string;
  shiftId?: string;
  result: "accepted" | "denied" | "invalid";
  message?: string;
  scannedBy: string;
  createdAt: string;
};

export async function POST(request: Request) {
  const auth = await requireApiSession();
  if (!auth.ok) return auth.response;
  const body = await request.json().catch(() => ({}));
  const token = typeof body.token === "string" ? body.token.trim().slice(0, 240) : "";
  const shiftId = typeof body.shiftId === "string" ? body.shiftId.trim().slice(0, 120) : "";
  const state = await readPilotState(auth.session);
  const shift = state.shifts.find((item) => item.id === shiftId);
  const object = serviceObjects.find((item) => item.qrCodeToken === token);
  const accessible = Boolean(shift && object && shift.objectId === object.id && canAccessShift(auth.session, shift));
  const result: QrScanEvent["result"] = !token || !object ? "invalid" : accessible ? "accepted" : "denied";
  const event: QrScanEvent = {
    id: `qrscan-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`,
    organizationId: auth.session.organizationId,
    tokenHash: createHash("sha256").update(token).digest("hex"),
    objectId: object?.id,
    shiftId: shift?.id,
    result,
    message: result === "accepted" ? "Objekt und Einsatz bestätigt." : result === "invalid" ? "QR-Code ungültig." : "QR-Code gehört nicht zum zugänglichen Einsatz.",
    scannedBy: auth.session.userId,
    createdAt: new Date().toISOString()
  };
  await appendJsonItem("qr-scan-events.json", event, []);
  return NextResponse.json({ ok: result === "accepted", event: { ...event, tokenHash: undefined } }, { status: result === "accepted" ? 200 : result === "invalid" ? 422 : 403 });
}
