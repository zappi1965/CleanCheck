import { NextResponse } from "next/server";
import { checkOutPilotShift, readPilotState } from "@/lib/pilot-store";
import { validateShiftCompletion } from "@/lib/proof-rules";
import { createReportSnapshot } from "@/lib/report-snapshots";
import { appendJsonItem } from "@/lib/server-store";
import { requireApiRole, hasPermission } from "@/lib/api-security";
import { emitDomainEvent } from "@/lib/domain-events";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiRole(["employee", "team_lead", "service_admin"]);
  if (!auth.ok && process.env.AUTH_GUARD === "strict") return auth.response;
  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const state = await readPilotState();
  const validation = validateShiftCompletion(state, id);
  const canForce = auth.ok && hasPermission(auth.session.role, "approve_reports");
  if (!validation.canComplete && !(body.force && canForce)) {
    return NextResponse.json({ ok: false, message: "Check-out blockiert: Pflichtnachweise fehlen.", validation }, { status: 409 });
  }
  const nextState = await checkOutPilotShift(id);
  const snapshot = createReportSnapshot(nextState, id);
  await appendJsonItem("report-snapshots.json", snapshot, []);
  await emitDomainEvent({ type: "shift.checked_out", entityType: "shift", entityId: id, payload: { validation, snapshotId: snapshot.id }, session: auth.ok ? auth.session : undefined });
  await emitDomainEvent({ type: "report.snapshot_created", entityType: "report_snapshot", entityId: snapshot.id, payload: { shiftId: id, reportId: snapshot.reportId }, session: auth.ok ? auth.session : undefined });
  return NextResponse.json({ ok: true, state: nextState, validation, snapshot });
}
