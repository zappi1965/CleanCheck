import { NextResponse } from "next/server";
import { appendJsonItem, readJsonFile } from "@/lib/server-store";
import { canAccessReport, requireApiRole } from "@/lib/api-security";
import { emitDomainEvent } from "@/lib/domain-events";
import { readPilotState } from "@/lib/pilot-store";

export type ReportDeliveryLog = {
  id: string;
  organizationId: string;
  reportId: string;
  channel: "email" | "portal" | "download_link";
  recipient: string;
  status: "queued" | "sent" | "failed";
  message?: string;
  createdBy: string;
  createdAt: string;
};

export async function GET() {
  const auth = await requireApiRole(["service_admin", "platform_admin", "team_lead"]);
  if (!auth.ok) return auth.response;
  const all = await readJsonFile<ReportDeliveryLog[]>("report-delivery-logs", []);
  const items = auth.session.role === "platform_admin" ? all : all.filter((item) => item.organizationId === auth.session.organizationId);
  return NextResponse.json({ ok: true, items: items.slice(0, 200) });
}

export async function POST(request: Request) {
  const auth = await requireApiRole(["service_admin", "platform_admin", "team_lead"]);
  if (!auth.ok) return auth.response;
  try {
    const body = await request.json().catch(() => ({}));
    const reportId = typeof body.reportId === "string" ? body.reportId.trim().slice(0, 120) : "";
    const state = await readPilotState(auth.session);
    const report = state.reports.find((item) => item.id === reportId);
    if (!report || !canAccessReport(auth.session, report, state.shifts)) return NextResponse.json({ ok: false, message: "Bericht nicht gefunden oder nicht zugänglich." }, { status: 404 });
    const channel = ["email", "portal", "download_link"].includes(String(body.channel)) ? body.channel as ReportDeliveryLog["channel"] : "portal";
    const recipient = typeof body.recipient === "string" ? body.recipient.trim().slice(0, 254) : "";
    if (channel === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) return NextResponse.json({ ok: false, message: "Ungültiger E-Mail-Empfänger." }, { status: 422 });
    const item: ReportDeliveryLog = {
      id: `delivery-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`,
      organizationId: auth.session.organizationId,
      reportId,
      channel,
      recipient: channel === "portal" ? "Kundenportal" : recipient,
      status: "queued",
      message: typeof body.message === "string" ? body.message.trim().slice(0, 1000) : "Bericht steht im Kundenportal bereit.",
      createdBy: auth.session.userId,
      createdAt: new Date().toISOString()
    };
    await appendJsonItem("report-delivery-logs", item);
    await emitDomainEvent({ type: "report.delivered", entityType: "report", entityId: item.reportId, payload: { channel: item.channel, status: item.status }, session: auth.session });
    return NextResponse.json({ ok: true, item }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ ok: false, message: error instanceof Error ? error.message : "Report-Zustellung konnte nicht protokolliert werden." }, { status: 400 });
  }
}
