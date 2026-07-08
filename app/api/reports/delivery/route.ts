import { NextResponse } from "next/server";
import { appendJsonItem, readJsonFile } from "@/lib/server-store";
import { requireApiRole } from "@/lib/api-security";
import { emitDomainEvent } from "@/lib/domain-events";

export type ReportDeliveryLog = {
  id: string;
  reportId: string;
  channel: "email" | "portal" | "download_link";
  recipient: string;
  status: "queued" | "sent" | "failed";
  message?: string;
  createdAt: string;
};

export async function GET() {
  const auth = await requireApiRole(["service_admin", "platform_admin", "team_lead", "customer"]);
  if (!auth.ok && process.env.AUTH_GUARD === "strict") return auth.response;
  const items = await readJsonFile<ReportDeliveryLog[]>("report-delivery-logs", []);
  return NextResponse.json({ ok: true, items });
}

export async function POST(request: Request) {
  const auth = await requireApiRole(["service_admin", "platform_admin", "team_lead"]);
  if (!auth.ok && process.env.AUTH_GUARD === "strict") return auth.response;
  try {
    const body = await request.json();
    const item: ReportDeliveryLog = {
      id: `delivery-${Date.now()}`,
      reportId: String(body.reportId || "report-shift-today"),
      channel: body.channel || "portal",
      recipient: String(body.recipient || "kunde@example.invalid"),
      status: body.status || "queued",
      message: String(body.message || "Bericht steht im Kundenportal bereit."),
      createdAt: new Date().toISOString()
    };
    await appendJsonItem<ReportDeliveryLog>("report-delivery-logs", item);
    await emitDomainEvent({ type: "report.delivered", entityType: "report", entityId: item.reportId, payload: item, session: auth.ok ? auth.session : undefined });
    return NextResponse.json({ ok: true, item });
  } catch (error) {
    return NextResponse.json({ ok: false, message: error instanceof Error ? error.message : "Report-Zustellung konnte nicht protokolliert werden." }, { status: 400 });
  }
}
