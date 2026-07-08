import { NextResponse } from "next/server";
import { getServerSession, type CleanCheckSession } from "./session";
import type { Role } from "./types";
import { permissionsByRole } from "./auth";

export type ApiAuthResult = { ok: true; session: CleanCheckSession } | { ok: false; response: NextResponse };

export function apiError(message: string, status = 400, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ ok: false, message, ...extra }, { status });
}

export async function requireApiSession(): Promise<ApiAuthResult> {
  const session = await getServerSession();
  if (!session) return { ok: false, response: apiError("Nicht angemeldet.", 401) };
  return { ok: true, session };
}

export async function requireApiRole(roles: Role[]): Promise<ApiAuthResult> {
  const auth = await requireApiSession();
  if (!auth.ok) return auth;
  if (!roles.includes(auth.session.role)) return { ok: false, response: apiError("Keine Berechtigung für diese Aktion.", 403, { requiredRoles: roles }) };
  return auth;
}

export function hasPermission(role: Role, permission: string) {
  const permissions = permissionsByRole[role] || [];
  return permissions.includes("*") || permissions.includes(permission);
}

export async function requireApiPermission(permission: string): Promise<ApiAuthResult> {
  const auth = await requireApiSession();
  if (!auth.ok) return auth;
  if (!hasPermission(auth.session.role, permission)) return { ok: false, response: apiError("Fehlende Berechtigung.", 403, { permission }) };
  return auth;
}

export function organizationScopedFilter(session: CleanCheckSession) {
  if (session.role === "platform_admin") return {};
  return { organizationId: session.organizationId };
}

export function redactSession(session: CleanCheckSession) {
  const { accessToken: _accessToken, ...safe } = session;
  return safe;
}
