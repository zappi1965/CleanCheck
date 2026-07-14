import { NextResponse } from "next/server";
import { readPilotState } from "@/lib/pilot-store";
import { createReportHtmlFromState } from "@/lib/report-renderer";
import { canAccessReport, requireApiSession } from "@/lib/api-security";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiSession();
  if (!auth.ok) return auth.response;
  const { id } = await params;
  const state = await readPilotState(auth.session);
  const report = state.reports.find((item) => item.id === id || item.shiftId === id);
  if (!report || !canAccessReport(auth.session, report, state.shifts)) return NextResponse.json({ ok: false, message: "Bericht nicht gefunden oder nicht freigegeben." }, { status: 404 });
  const html = createReportHtmlFromState(state, report.id);
  if (!html) return NextResponse.json({ ok: false, message: "Berichtsdaten unvollständig." }, { status: 422 });
  return new NextResponse(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "private, no-store", "content-security-policy": "default-src 'none'; img-src 'self' data: https:; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'", "x-content-type-options": "nosniff" } });
}
