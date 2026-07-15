import { NextResponse } from "next/server";
import { readPilotState } from "@/lib/pilot-store";
import { appendJsonItem, readJsonFile } from "@/lib/server-store";
import { createReportSnapshot, type ReportSnapshot } from "@/lib/report-snapshots";
import { canAccessShift, requireApiRole } from "@/lib/api-security";
import { emitDomainEvent } from "@/lib/domain-events";

type StoredSnapshot = ReportSnapshot & { organizationId?: string; createdBy?: string };

export async function GET() {
  const auth = await requireApiRole(["service_admin", "team_lead", "customer", "property_manager", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const state = await readPilotState(auth.session);
  const all = await readJsonFile<StoredSnapshot[]>("report-snapshots.json", []);
  const snapshots = all.filter((snapshot) => {
    if (auth.session.role === "platform_admin") return true;
    const shift = state.shifts.find((item) => item.id === snapshot.shiftId);
    return Boolean(shift && canAccessShift(auth.session, shift) && (!snapshot.organizationId || snapshot.organizationId === auth.session.organizationId));
  });
  return NextResponse.json({ ok: true, snapshots: snapshots.slice(0, 200) });
}

export async function POST(request: Request) {
  const auth = await requireApiRole(["service_admin", "team_lead", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const body = await request.json().catch(() => ({}));
  const shiftId = typeof body.shiftId === "string" ? body.shiftId.trim().slice(0, 120) : "";
  if (!shiftId) return NextResponse.json({ ok: false, message: "Einsatz-ID fehlt." }, { status: 400 });
  const state = await readPilotState(auth.session);
  const shift = state.shifts.find((item) => item.id === shiftId);
  if (!shift || !canAccessShift(auth.session, shift)) return NextResponse.json({ ok: false, message: "Einsatz nicht gefunden oder nicht zugänglich." }, { status: 404 });
  if (!["abgeschlossen", "wartet_auf_freigabe"].includes(shift.status)) return NextResponse.json({ ok: false, message: "Snapshots werden erst nach einem dokumentierten Abschluss erzeugt." }, { status: 409 });
  const snapshot: StoredSnapshot = { ...createReportSnapshot(state, shiftId), organizationId: auth.session.organizationId, createdBy: auth.session.userId };
  await appendJsonItem("report-snapshots.json", snapshot, []);
  await emitDomainEvent({ type: "report.snapshot_created", entityType: "report_snapshot", entityId: snapshot.id, payload: { shiftId, reportId: snapshot.reportId }, session: auth.session });
  return NextResponse.json({ ok: true, snapshot }, { status: 201 });
}
