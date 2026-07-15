import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { appendJsonItem, readJsonFile } from "@/lib/server-store";
import { canAccessReport, requireApiSession } from "@/lib/api-security";
import { readPilotState } from "@/lib/pilot-store";

export type ReportDownloadLog = { id: string; organizationId: string; reportId: string; userId: string; role: string; ipHash?: string; userAgent?: string; createdAt: string };

export async function GET() {
  const auth = await requireApiSession();
  if (!auth.ok) return auth.response;
  if (!["service_admin", "team_lead", "platform_admin"].includes(auth.session.role)) return NextResponse.json({ ok: false, message: "Keine Berechtigung für Downloadprotokolle." }, { status: 403 });
  const all = await readJsonFile<ReportDownloadLog[]>("report-download-logs", []);
  const items = auth.session.role === "platform_admin" ? all : all.filter((item) => item.organizationId === auth.session.organizationId);
  return NextResponse.json({ ok: true, items: items.slice(0, 200) });
}

export async function POST(request: Request) {
  const auth = await requireApiSession();
  if (!auth.ok) return auth.response;
  const body = await request.json().catch(() => ({}));
  const reportId = typeof body.reportId === "string" ? body.reportId.trim().slice(0, 120) : "";
  const state = await readPilotState(auth.session);
  const report = state.reports.find((item) => item.id === reportId);
  if (!report || !canAccessReport(auth.session, report, state.shifts)) return NextResponse.json({ ok: false, message: "Bericht nicht gefunden oder nicht zugänglich." }, { status: 404 });
  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim();
  const item: ReportDownloadLog = {
    id: `download-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`,
    organizationId: auth.session.organizationId,
    reportId,
    userId: auth.session.userId,
    role: auth.session.role,
    userAgent: (request.headers.get("user-agent") || "").slice(0, 240) || undefined,
    ipHash: ip ? createHash("sha256").update(`${process.env.SESSION_SECRET || "demo"}:${ip}`).digest("hex") : undefined,
    createdAt: new Date().toISOString()
  };
  await appendJsonItem("report-download-logs", item);
  return NextResponse.json({ ok: true, item: { ...item, ipHash: undefined } });
}
