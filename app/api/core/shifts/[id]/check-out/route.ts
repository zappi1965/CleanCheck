import { NextResponse } from "next/server";
import { checkOutPilotShift, readPilotState } from "@/lib/pilot-store";
import { validateShiftCompletion } from "@/lib/proof-rules";
import { createReportSnapshot } from "@/lib/report-snapshots";
import { appendJsonItem } from "@/lib/server-store";
import { canAccessShift, hasPermission, requireApiRole } from "@/lib/api-security";
import { emitDomainEvent } from "@/lib/domain-events";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiRole(["employee", "team_lead", "service_admin"]);
  if (!auth.ok) return auth.response;
  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const state = await readPilotState(auth.session);
  const shift = state.shifts.find((item) => item.id === id);
  if (!shift) return NextResponse.json({ ok: false, message: "Einsatz nicht gefunden." }, { status: 404 });
  if (!canAccessShift(auth.session, shift)) return NextResponse.json({ ok: false, message: "Kein Zugriff auf diesen Einsatz." }, { status: 403 });
  if (!shift.actualStart || !["gestartet", "pausiert"].includes(shift.status)) {
    return NextResponse.json({ ok: false, message: ["abgeschlossen", "wartet_auf_freigabe"].includes(shift.status) ? "Dieser Einsatz wurde bereits abgeschlossen." : "Der Einsatz muss vor dem Abschluss gestartet werden." }, { status: 409 });
  }

  const validation = validateShiftCompletion(state, id, { strictMode: true });
  const canForce = hasPermission(auth.session.role, "approve_reports");
  if (!validation.canComplete && !(body.force === true && canForce)) {
    return NextResponse.json({ ok: false, message: "Check-out blockiert: Pflichtnachweise fehlen.", validation }, { status: 409 });
  }
  const nextState = await checkOutPilotShift(id, auth.session);
  const snapshot = createReportSnapshot(nextState, id);
  await appendJsonItem("report-snapshots.json", { ...snapshot, organizationId: auth.session.organizationId, createdBy: auth.session.userId }, []);
  await emitDomainEvent({ type: "shift.checked_out", entityType: "shift", entityId: id, payload: { validation, snapshotId: snapshot.id, forced: body.force === true && canForce }, session: auth.session });
  await emitDomainEvent({ type: "report.snapshot_created", entityType: "report_snapshot", entityId: snapshot.id, payload: { shiftId: id, reportId: snapshot.reportId }, session: auth.session });
  return NextResponse.json({ ok: true, state: nextState, validation, snapshot });
}
