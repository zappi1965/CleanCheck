import { NextResponse } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase-rest";
import { consumeRateLimit, requestFingerprint } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const rate = consumeRateLimit(requestFingerprint(request, "password-reset"), 5, 60 * 60 * 1000);
  if (!rate.allowed) return NextResponse.json({ ok: false, message: "Zu viele Anfragen. Bitte später erneut versuchen." }, { status: 429, headers: { "retry-after": String(rate.retryAfterSeconds) } });
  const { email } = await request.json().catch(() => ({}));
  const normalized = typeof email === "string" ? email.trim().toLowerCase().slice(0, 254) : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) return NextResponse.json({ ok: true, message: "Sofern ein Konto existiert, wurde eine E-Mail versendet." });
  const cfg = getSupabaseConfig();
  if (cfg?.anonKey) {
    const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    await fetch(`${cfg.url}/auth/v1/recover`, {
      method: "POST",
      headers: { apikey: cfg.anonKey, authorization: `Bearer ${cfg.anonKey}`, "content-type": "application/json" },
      body: JSON.stringify({ email: normalized, redirect_to: `${base.replace(/\/$/, "")}/login` })
    }).catch(() => undefined);
  }
  return NextResponse.json({ ok: true, message: "Sofern ein Konto existiert, wurde eine E-Mail versendet." });
}
