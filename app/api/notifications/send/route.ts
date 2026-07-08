import { NextResponse } from "next/server";
import { appendJsonItem, readJsonFile } from "@/lib/server-store";
import { sendEmail } from "@/lib/email";
import { hasSupabaseServer, supabaseRest } from "@/lib/supabase-rest";
import { requireApiSession } from "@/lib/api-security";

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
};

export async function GET() {
  const auth = await requireApiSession();
  if (!auth.ok && process.env.AUTH_GUARD === "strict") return auth.response;
  return NextResponse.json({ ok: true, items: await readJsonFile<NotificationLog[]>("notifications.json", []) });
}

export async function POST(request: Request) {
  const auth = await requireApiSession();
  if (!auth.ok && process.env.AUTH_GUARD === "strict") return auth.response;
  const body = await request.json().catch(() => ({}));
  const entry: NotificationLog = {
    id: `notif-${Date.now()}`,
    channel: body.channel || "in_app",
    event: String(body.event || "demo_event"),
    recipient: String(body.recipient || "admin@cleancheck.demo"),
    subject: String(body.subject || "CleanCheck Benachrichtigung"),
    message: String(body.message || "Benachrichtigung protokolliert."),
    status: "queued",
    createdAt: new Date().toISOString()
  };

  if (entry.channel === "email") {
    const result = await sendEmail({ to: entry.recipient, subject: entry.subject || "CleanCheck", text: entry.message, eventType: entry.event, organizationId: auth.ok ? auth.session.organizationId : undefined });
    entry.status = result.ok ? "sent" : "failed";
    entry.provider = result.provider;
  } else {
    entry.status = "demo_logged";
  }

  await appendJsonItem<NotificationLog>("notifications.json", entry, []);
  if (hasSupabaseServer()) {
    try {
      await supabaseRest("/rest/v1/notifications", { method: "POST", body: JSON.stringify({
        organization_id: auth.ok ? auth.session.organizationId : "00000000-0000-0000-0000-000000000001",
        channel: entry.channel,
        event_type: entry.event,
        recipient: entry.recipient,
        subject: entry.subject,
        message: entry.message,
        status: entry.status
      }) });
    } catch {
      // Local log remains source of truth for demo/dev.
    }
  }
  return NextResponse.json({ ok: true, notification: entry, note: entry.channel === "email" ? "E-Mail-Adapter verarbeitet." : "Provider für diesen Kanal ist als Adapter vorbereitet." });
}
