import { NextResponse } from "next/server";
import { checkOutPilotShift, readPilotState } from "@/lib/pilot-store";
import { validateShiftCompletion } from "@/lib/proof-rules";
import { createReportSnapshot } from "@/lib/report-snapshots";
import { appendJsonItem } from "@/lib/server-store";
import { CompletionInputSchema, parseOrThrow, safeJsonError } from "@/lib/validators";
import { canAccessShift, hasPermission, requireApiRole } from "@/lib/api-security";
import { sendEmail } from "@/lib/email";
import { emitDomainEvent } from "@/lib/domain-events";

export async function POST(request: Request) {
  const auth = await requireApiRole(["employee", "team_lead", "service_admin"]);
  if (!auth.ok) return auth.response;
  try {
    const body = parseOrThrow(CompletionInputSchema, await request.json().catch(() => ({})));
    const shiftId = body.shiftId || "shift-today";
    const state = await readPilotState(auth.session);
    const shift = state.shifts.find((item) => item.id === shiftId);
    if (!shift) return NextResponse.json({ ok: false, message: "Einsatz nicht gefunden." }, { status: 404 });
    if (!canAccessShift(auth.session, shift)) return NextResponse.json({ ok: false, message: "Kein Zugriff auf diesen Einsatz." }, { status: 403 });
    if (["abgeschlossen", "wartet_auf_freigabe"].includes(shift.status)) return NextResponse.json({ ok: false, message: "Dieser Einsatz wurde bereits abgeschlossen." }, { status: 409 });
    if (!shift.actualStart || !["gestartet", "pausiert"].includes(shift.status)) return NextResponse.json({ ok: false, message: "Der Einsatz muss vor dem Abschluss gestartet werden." }, { status: 409 });

    const validation = validateShiftCompletion(state, shiftId, { strictMode: true });
    const canForce = hasPermission(auth.session.role, "approve_reports");
    if (!validation.canComplete && !(body.force && canForce)) {
      return NextResponse.json({ ok: false, message: "Einsatz kann noch nicht abgeschlossen werden: Pflichtnachweise fehlen.", validation }, { status: 409 });
    }

    const nextState = await checkOutPilotShift(shiftId, auth.session);
    const snapshot = createReportSnapshot(nextState, shiftId);
    await appendJsonItem("report-snapshots.json", { ...snapshot, organizationId: auth.session.organizationId, createdBy: auth.session.userId }, []);
    await emitDomainEvent({ type: "shift.completed", entityType: "shift", entityId: shiftId, payload: { snapshotId: snapshot.id, forced: body.force && canForce }, session: auth.session });
    await sendEmail({
      to: process.env.REPORT_NOTIFY_EMAIL || "pilot-notification@cleancheck.invalid",
      subject: "CleanCheck Bericht wartet auf Freigabe",
      text: "Ein Einsatz wurde abgeschlossen und der Bericht wartet auf Freigabe.",
      eventType: "shift_completed",
      organizationId: auth.session.organizationId
    });
    return NextResponse.json({ ok: true, state: nextState, validation, snapshot, forced: Boolean(body.force && canForce) });
  } catch (error) {
    return NextResponse.json({ ok: false, message: safeJsonError(error) }, { status: 400 });
  }
}
