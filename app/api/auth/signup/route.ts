import { NextResponse } from "next/server";
import { getSupabaseConfig, supabaseRest } from "@/lib/supabase-rest";
import { consumeRateLimit, requestFingerprint } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (process.env.ALLOW_PUBLIC_SIGNUP !== "true") return NextResponse.json({ ok: false, message: "Die öffentliche Registrierung ist für den Pilot deaktiviert. Einladungen erfolgen durch einen Administrator." }, { status: 403 });
  const rate = consumeRateLimit(requestFingerprint(request, "signup"), 3, 60 * 60 * 1000);
  if (!rate.allowed) return NextResponse.json({ ok: false, message: "Zu viele Registrierungsversuche." }, { status: 429, headers: { "retry-after": String(rate.retryAfterSeconds) } });
  const body = await request.json().catch(() => ({}));
  const email = String(body.email || "").trim().toLowerCase().slice(0, 254);
  const password = String(body.password || "");
  const fullName = String(body.name || body.fullName || "").trim().slice(0, 160);
  const organizationName = String(body.organizationName || body.company || "").trim().slice(0, 180);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 12 || password.length > 128 || fullName.length < 2 || organizationName.length < 2) {
    return NextResponse.json({ ok: false, message: "Gültige E-Mail, Name, Organisation und ein Passwort mit mindestens 12 Zeichen sind erforderlich." }, { status: 422 });
  }
  const cfg = getSupabaseConfig();
  if (!cfg?.serviceRoleKey) return NextResponse.json({ ok: false, message: "Registrierung ist derzeit nicht verfügbar." }, { status: 503 });

  const created = await fetch(`${cfg.url}/auth/v1/admin/users`, {
    method: "POST",
    headers: { apikey: cfg.serviceRoleKey, authorization: `Bearer ${cfg.serviceRoleKey}`, "content-type": "application/json" },
    body: JSON.stringify({ email, password, email_confirm: false, user_metadata: { full_name: fullName } })
  });
  if (!created.ok) return NextResponse.json({ ok: false, message: "Registrierung konnte nicht abgeschlossen werden." }, { status: 400 });
  const user = await created.json() as { id: string; email: string };
  try {
    const orgRows = await supabaseRest<Array<{ id: string }>>("/rest/v1/organizations?select=id", { method: "POST", headers: { prefer: "return=representation" }, body: JSON.stringify({ name: organizationName, type: "cleaning_company", subscription_plan: "Starter", subscription_status: "trial" }) });
    const orgId = orgRows[0]?.id;
    if (!orgId) throw new Error("organization missing");
    await supabaseRest("/rest/v1/profiles", { method: "POST", body: JSON.stringify({ id: user.id, full_name: fullName, email }) });
    await supabaseRest("/rest/v1/organization_members", { method: "POST", body: JSON.stringify({ organization_id: orgId, user_id: user.id, role: "service_admin", active: true }) });
    return NextResponse.json({ ok: true, message: "Registrierung angelegt. Bitte E-Mail-Adresse bestätigen." }, { status: 201 });
  } catch {
    await fetch(`${cfg.url}/auth/v1/admin/users/${encodeURIComponent(user.id)}`, { method: "DELETE", headers: { apikey: cfg.serviceRoleKey, authorization: `Bearer ${cfg.serviceRoleKey}` } }).catch(() => undefined);
    return NextResponse.json({ ok: false, message: "Registrierung konnte nicht vollständig abgeschlossen werden." }, { status: 500 });
  }
}
