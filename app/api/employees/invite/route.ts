import { NextResponse } from "next/server";
import { requestId } from "@/lib/api-response";
import { createAdminResource } from "@/lib/pilot-resources";
import { requireApiPermission } from "@/lib/api-security";
import { supabaseAdminInviteUser, supabaseRest } from "@/lib/supabase-rest";
import { consumeRateLimit, requestFingerprint } from "@/lib/rate-limit";

const allowedRoles = ["employee", "team_lead"] as const;
const allowedLanguages = ["de", "en", "pl", "ru", "uk"] as const;

export async function POST(request: Request) {
  const auth = await requireApiPermission("manage_employees");
  if (!auth.ok) return auth.response;
  const rate = consumeRateLimit(requestFingerprint(request, `invite:${auth.session.organizationId}`), 20, 60 * 60 * 1000);
  if (!rate.allowed) return NextResponse.json({ ok: false, code: "rate_limited", message: "Zu viele Einladungen. Bitte später erneut versuchen." }, { status: 429, headers: { "retry-after": String(rate.retryAfterSeconds) } });

  const id = requestId("invite");
  const input = await request.json().catch(() => ({})) as Record<string, unknown>;
  const email = String(input.email || "").trim().toLowerCase();
  const role = allowedRoles.includes(input.role as typeof allowedRoles[number]) ? input.role as typeof allowedRoles[number] : "employee";
  const language = allowedLanguages.includes(input.language as typeof allowedLanguages[number]) ? input.language as typeof allowedLanguages[number] : "de";
  const name = String(input.name || email.split("@")[0] || "Mitarbeiter").trim().slice(0, 100);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return NextResponse.json({ ok: false, code: "invalid_email", message: "E-Mail-Adresse fehlt oder ist ungültig.", requestId: id }, { status: 400 });
  if (role === "team_lead" && !["service_admin", "platform_admin"].includes(auth.session.role)) return NextResponse.json({ ok: false, code: "forbidden_role", message: "Nur Administratoren dürfen Teamleitungen einladen.", requestId: id }, { status: 403 });

  if (auth.session.mode === "supabase") {
    try {
      const appUrl = (process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin).replace(/\/$/, "");
      const { userId } = await supabaseAdminInviteUser(email, { full_name: name, organization_id: auth.session.organizationId, role, language }, `${appUrl}/login?invited=1`);
      await supabaseRest("/rest/v1/profiles", {
        method: "POST",
        headers: { prefer: "resolution=merge-duplicates,return=minimal" },
        body: JSON.stringify({ id: userId, external_id: userId, full_name: name, email, default_language: language })
      });
      await supabaseRest("/rest/v1/organization_members", {
        method: "POST",
        headers: { prefer: "resolution=merge-duplicates,return=minimal" },
        body: JSON.stringify({ organization_id: auth.session.organizationId, user_id: userId, role, active: true })
      });
      return NextResponse.json({ ok: true, requestId: id, item: { id: userId, organizationId: auth.session.organizationId, name, email, role, language, status: "eingeladen" }, message: "Einladung wurde versendet." }, { status: 201 });
    } catch (error) {
      console.error("employee invite failed", { requestId: id, error });
      return NextResponse.json({ ok: false, requestId: id, code: "invite_failed", message: "Einladung konnte nicht erstellt werden. Bitte Konfiguration und vorhandene Konten prüfen." }, { status: 502 });
    }
  }

  const item = await createAdminResource("employees", {
    id: `u-${crypto.randomUUID()}`,
    organizationId: auth.session.organizationId,
    name,
    email,
    role,
    language,
    assignedObjects: String(input.object || input.assignedObjects || "noch nicht zugewiesen").slice(0, 500),
    status: "eingeladen",
    inviteMode: "demo",
    invitedBy: auth.session.userId
  });
  return NextResponse.json({ ok: true, requestId: id, item, message: "Demo-Einladung wurde gespeichert." }, { status: 201 });
}
