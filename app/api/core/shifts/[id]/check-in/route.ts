import { NextResponse } from "next/server";
import { checkInPilotShift, readPilotState } from "@/lib/pilot-store";
import { CheckInInputSchema, parseOrThrow, safeJsonError } from "@/lib/validators";
import { canAccessShift, requireApiRole } from "@/lib/api-security";
import { emitDomainEvent } from "@/lib/domain-events";
import { serviceObjects } from "@/lib/demo-data";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiRole(["employee", "team_lead", "service_admin"]);
  if (!auth.ok) return auth.response;
  try {
    const { id } = await params;
    const input = parseOrThrow(CheckInInputSchema, await request.json().catch(() => ({})));
    const state = await readPilotState(auth.session);
    const shift = state.shifts.find((item) => item.id === id);
    if (!shift) return NextResponse.json({ ok: false, message: "Einsatz nicht gefunden." }, { status: 404 });
    if (!canAccessShift(auth.session, shift)) return NextResponse.json({ ok: false, message: "Kein Zugriff auf diesen Einsatz." }, { status: 403 });
    if (["abgeschlossen", "wartet_auf_freigabe"].includes(shift.status)) {
      return NextResponse.json({ ok: false, message: "Dieser Einsatz ist bereits abgeschlossen." }, { status: 409 });
    }
    if (shift.status === "gestartet" && shift.actualStart) {
      return NextResponse.json({ ok: true, item: shift, idempotent: true });
    }

    const object = serviceObjects.find((item) => item.id === shift.objectId);
    if (!object) return NextResponse.json({ ok: false, message: "Objekt nicht gefunden." }, { status: 404 });
    if (input.qrToken && input.qrToken !== object.qrCodeToken) {
      return NextResponse.json({ ok: false, message: "QR-Code gehört nicht zu diesem Objekt." }, { status: 403 });
    }
    if (!input.qrToken && (!input.withoutQrReason || input.withoutQrReason.trim().length < 3)) {
      return NextResponse.json({ ok: false, message: "Bei manueller Objektauswahl ist ein kurzer Grund erforderlich." }, { status: 422 });
    }

    const item = await checkInPilotShift(id, input, auth.session);
    await emitDomainEvent({ type: "shift.checked_in", entityType: "shift", entityId: id, payload: { locationStatus: input.locationStatus, withoutQr: Boolean(input.withoutQrReason), item }, session: auth.session });
    return NextResponse.json({ ok: true, item });
  } catch (error) {
    return NextResponse.json({ ok: false, message: safeJsonError(error) }, { status: 400 });
  }
}
