import { NextResponse } from "next/server";
import { demoUsers, getDemoUserByEmail, roleHome } from "@/lib/auth";
import { encodeSession, makeSession, SESSION_COOKIE } from "@/lib/session";
import { supabaseAuthPassword, supabaseRest } from "@/lib/supabase-rest";
import type { Role, UserProfile } from "@/lib/types";
import { canUseDemoFallback } from "@/lib/runtime-mode";
import { consumeRateLimit, requestFingerprint } from "@/lib/rate-limit";

async function responseWithSession(profile: UserProfile, mode: "demo" | "supabase", accessToken?: string) {
  const session = makeSession(profile, mode, accessToken);
  const response = NextResponse.json({ ok: true, mode, user: profile, redirectTo: roleHome[profile.role] });
  response.cookies.set(SESSION_COOKIE, await encodeSession(session), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8
  });
  return response;
}

export async function POST(request: Request) {
  const rate = consumeRateLimit(requestFingerprint(request, "login"), 12, 15 * 60 * 1000);
  if (!rate.allowed) return NextResponse.json({ ok: false, message: "Zu viele Anmeldeversuche. Bitte später erneut versuchen." }, { status: 429, headers: { "retry-after": String(rate.retryAfterSeconds) } });
  const body = await request.json().catch(() => ({}));
  const email = String(body.email || "").trim().toLowerCase().slice(0, 254);
  const password = String(body.password || "");
  const requestedMode = ["auto", "demo", "supabase"].includes(String(body.mode)) ? String(body.mode) : "auto";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length > 256) return NextResponse.json({ ok: false, message: "Ungültige Zugangsdaten." }, { status: 401 });

  const demoUser = getDemoUserByEmail(email) || demoUsers.find((item) => item.email === email);
  const demoAllowed = canUseDemoFallback();
  if ((requestedMode === "demo" || email.endsWith(".demo")) && demoUser && password === "demo1234") {
    if (!demoAllowed) return NextResponse.json({ ok: false, message: "Demo-Login ist im Produktivmodus deaktiviert." }, { status: 403 });
    return await responseWithSession(demoUser, "demo");
  }

  if (requestedMode !== "demo") {
    try {
      const auth = await supabaseAuthPassword(email, password);
      const profiles = await supabaseRest<Array<{ id: string; full_name?: string; email: string; default_language?: UserProfile["language"] }>>(`/rest/v1/profiles?id=eq.${auth.user.id}&select=id,full_name,email,default_language`, {
        headers: { authorization: `Bearer ${auth.access_token}` }
      }, false);
      const memberships = await supabaseRest<Array<{ organization_id: string; role: Role }>>(`/rest/v1/organization_members?user_id=eq.${auth.user.id}&active=eq.true&select=organization_id,role`, {
        headers: { authorization: `Bearer ${auth.access_token}` }
      }, false);
      const membership = memberships[0];
      if (!membership) throw new Error("Kein aktives Organisationsprofil gefunden.");
      const profile: UserProfile = {
        id: auth.user.id,
        name: profiles[0]?.full_name || auth.user.email || email,
        email: auth.user.email || email,
        role: membership.role,
        organizationId: membership.organization_id,
        language: profiles[0]?.default_language || "de"
      };
      return await responseWithSession(profile, "supabase", auth.access_token);
    } catch {
      if (!demoUser) {
        return NextResponse.json({ ok: false, message: "Ungültige Zugangsdaten oder kein aktiver Organisationszugang." }, { status: 401 });
      }
    }
  }

  if (demoUser && password === "demo1234") {
    if (!demoAllowed) return NextResponse.json({ ok: false, message: "Demo-Fallback ist deaktiviert. Bitte echten Supabase-Login verwenden." }, { status: 403 });
    return await responseWithSession(demoUser, "demo");
  }
  return NextResponse.json({ ok: false, message: canUseDemoFallback() ? "Ungültige Zugangsdaten. Für die Demo gelten die auf der Loginseite angegebenen Testdaten." : "Ungültige Zugangsdaten." }, { status: 401 });
}
