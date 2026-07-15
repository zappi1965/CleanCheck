import { NextResponse } from "next/server";
import { readPilotReports, readPilotShifts, updatePilotReport } from "@/lib/pilot-store";
import { canAccessReport, requireApiPermission, requireApiSession } from "@/lib/api-security";

export async function GET() {
  const auth = await requireApiSession();
  if (!auth.ok) return auth.response;
  const [reports, shifts] = await Promise.all([readPilotReports(auth.session), readPilotShifts(auth.session)]);
  return NextResponse.json(reports.filter((report) => canAccessReport(auth.session, report, shifts)));
}

export async function PATCH(request: Request) {
  const auth = await requireApiPermission("approve_reports");
  if (!auth.ok) return auth.response;
  const body = await request.json().catch(() => ({})) as { id?: unknown; patch?: Record<string, unknown> };
  const id = String(body.id || "");
  if (!id) return NextResponse.json({ ok: false, message: "Bericht-ID fehlt." }, { status: 400 });
  const [reports, shifts] = await Promise.all([readPilotReports(auth.session), readPilotShifts(auth.session)]);
  const report = reports.find((item) => item.id === id);
  if (!report) return NextResponse.json({ ok: false, message: "Bericht nicht gefunden." }, { status: 404 });
  if (!canAccessReport(auth.session, report, shifts)) return NextResponse.json({ ok: false, message: "Kein Zugriff auf diesen Bericht." }, { status: 403 });
  const patch = body.patch || {};
  const statuses = ["Entwurf", "wartet auf Freigabe", "freigegeben", "gesendet"] as const;
  const safePatch = {
    ...(statuses.includes(patch.status as typeof statuses[number]) ? { status: patch.status as typeof statuses[number] } : {}),
    ...(typeof patch.summary === "string" ? { summary: patch.summary.slice(0, 5000) } : {}),
    ...(patch.status === "freigegeben" ? { approvedAt: new Date().toISOString() } : {})
  };
  const updated = await updatePilotReport(id, safePatch, auth.session);
  return NextResponse.json(updated);
}
