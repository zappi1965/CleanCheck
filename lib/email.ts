import { appendJsonItem } from "./server-store";
import { hasSupabaseServer, supabaseRest } from "./supabase-rest";

export type EmailPayload = {
  to: string;
  subject: string;
  html?: string;
  text?: string;
  eventType?: string;
  organizationId?: string;
};

export type EmailResult = {
  ok: boolean;
  provider: "resend" | "demo-log";
  id: string;
  message?: string;
};

export async function sendEmail(payload: EmailPayload): Promise<EmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "CleanCheck <noreply@cleancheck.local>";
  const id = `email-${Date.now()}`;
  let result: EmailResult;

  if (apiKey) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
      body: JSON.stringify({ from, to: payload.to, subject: payload.subject, html: payload.html, text: payload.text })
    });
    if (!response.ok) {
      result = { ok: false, provider: "resend", id, message: await response.text().catch(() => "Resend Fehler") };
    } else {
      const body = await response.json().catch(() => ({}));
      result = { ok: true, provider: "resend", id: String(body.id || id) };
    }
  } else {
    result = { ok: true, provider: "demo-log", id, message: "Kein RESEND_API_KEY gesetzt; E-Mail wurde nur protokolliert." };
  }

  const log = { id: result.id, ...payload, provider: result.provider, ok: result.ok, message: result.message, createdAt: new Date().toISOString() };
  if (hasSupabaseServer()) {
    try {
      await supabaseRest("/rest/v1/email_delivery_logs", { method: "POST", body: JSON.stringify({
        external_id: result.id,
        organization_id: payload.organizationId || "00000000-0000-0000-0000-000000000001",
        recipient: payload.to,
        subject: payload.subject,
        event_type: payload.eventType || "manual",
        provider: result.provider,
        status: result.ok ? "sent" : "failed",
        error_message: result.message || null
      }) });
    } catch {
      await appendJsonItem("email-delivery-log.json", log, []);
    }
  } else {
    await appendJsonItem("email-delivery-log.json", log, []);
  }
  return result;
}
