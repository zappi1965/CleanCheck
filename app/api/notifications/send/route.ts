import { NextResponse } from "next/server";
import { appendJsonItem, readJsonFile } from "@/lib/server-store";
import { sendEmail } from "@/lib/email";
import { getSupabaseConfig, supabaseUserRest } from "@/lib/supabase-rest";
import { requireApiRole } from "@/lib/api-security";

export type NotificationLog = {
  id: string;
  channel: "email" | "push" | "whatsapp" | "sms" | "in_app";
  event: string;
  recipient: string;
  subject?: string;
  message: string;
  status: "queued" | "sent" | "failed" | "demo_logged";
  provider?: string;
  createdAt: string;
  organizationId: string;
};

export async function GET() {
  const auth = await requireApiRole(["service_admin", "team_lead", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const items = await readJsonFile<NotificationLog[]>("notifications.json", []);
  return NextResponse.json({ ok: true, items: items.filter((item) => auth.session.role === "platform_admin" || item.organizationId === auth.session.organizationId) });
}

export async function POST(request: Request) {
  const auth = await requireApiRole(["service_admin", "team_lead", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const body = await request.json().catch(() => ({}));
  const entry: NotificationLog = {
    id: `notif-${Date.now()}`,
    channel: body.channel || "in_app",
    event: String(body.event || "demo_event"),
    recipient: String(body.recipient || "admin@cleancheck.demo"),
    subject: String(body.subject || "CleanCheck Benachrichtigung"),
    message: String(body.message || "Benachrichtigung protokolliert."),
    status: "queued",
    createdAt: new Date().toISOString(),
    organizationId: auth.session.organizationId
  };

  if (entry.channel === "email") {
    const result = await sendEmail({ to: entry.recipient, subject: entry.subject || "CleanCheck", text: entry.message, eventType: entry.event, organizationId: auth.ok ? auth.session.organizationId : undefined });
    entry.status = result.ok ? "sent" : "failed";
    entry.provider = result.provider;
  } else {
    entry.status = "demo_logged";
  }

  await appendJsonItem<NotificationLog>("notifications.json", entry, []);
  if (auth.session.mode === "supabase" && auth.session.accessToken && getSupabaseConfig()?.anonKey) {
    try {
      await supabaseUserRest("/rest/v1/notifications", auth.session.accessToken, { method: "POST", body: JSON.stringify({
        organization_id: auth.session.organizationId,
        user_id: auth.session.userId,
        channel: entry.channel,
        event_type: entry.event,
        title: entry.subject,
        body: entry.message,
        status: entry.status
      }) });
    } catch {
      // The local tenant-scoped log remains available when the adapter is not provisioned.
    }
  }
  return NextResponse.json({ ok: true, notification: entry, note: entry.channel === "email" ? "E-Mail-Adapter verarbeitet." : "Provider für diesen Kanal ist als Adapter vorbereitet." });
}
