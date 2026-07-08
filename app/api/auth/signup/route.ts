import { NextResponse } from "next/server";
import { getSupabaseConfig, supabaseRest } from "@/lib/supabase-rest";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  const fullName = String(body.name || body.fullName || "").trim();
  const organizationName = String(body.organizationName || body.company || "Neue Organisation").trim();
  if (!email || !password || !fullName) return NextResponse.json({ ok: false, message: "Name, E-Mail und Passwort sind erforderlich." }, { status: 400 });
  const cfg = getSupabaseConfig();
  if (!cfg?.serviceRoleKey) {
    return NextResponse.json({ ok: false, message: "Supabase Service Role Key fehlt. Registrierung ist nur im echten Supabase-Pilot aktiv." }, { status: 501 });
  }

  const created = await fetch(`${cfg.url}/auth/v1/admin/users`, {
    method: "POST",
    headers: {
      apikey: cfg.serviceRoleKey,
      authorization: `Bearer ${cfg.serviceRoleKey}`,
      "content-type": "application/json"
    },
    body: JSON.stringify({ email, password, email_confirm: false, user_metadata: { full_name: fullName } })
  });
  if (!created.ok) {
    const text = await created.text().catch(() => "");
    return NextResponse.json({ ok: false, message: `Supabase Auth: ${text}` }, { status: 400 });
  }
  const user = await created.json() as { id: string; email: string };
  const orgRows = await supabaseRest<Array<{ id: string }>>("/rest/v1/organizations?select=id", {
    method: "POST",
    headers: { prefer: "return=representation" },
    body: JSON.stringify({ name: organizationName, type: "cleaning_company", subscription_plan: "Starter", subscription_status: "trial" })
  });
  const orgId = orgRows[0]?.id;
  await supabaseRest("/rest/v1/profiles", { method: "POST", body: JSON.stringify({ id: user.id, full_name: fullName, email }) });
  await supabaseRest("/rest/v1/organization_members", { method: "POST", body: JSON.stringify({ organization_id: orgId, user_id: user.id, role: "service_admin", active: true }) });
  return NextResponse.json({ ok: true, userId: user.id, organizationId: orgId, message: "Organisation und Service-Admin wurden angelegt. Bitte E-Mail-Verifizierung/Passwort-Login testen." });
}
