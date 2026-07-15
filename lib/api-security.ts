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
  return {
    userId: session.userId,
    email: session.email,
    name: session.name,
    role: session.role,
    organizationId: session.organizationId,
    mode: session.mode,
    createdAt: session.createdAt,
    expiresAt: session.expiresAt
  };
}

import { serviceObjects, shifts as seedShifts } from "./demo-data";
import type { Defect, Shift } from "./types";
import type { DemoReport } from "./demo-state-shared";

function demoCustomerIdForOrganization(organizationId: string) {
  const mappings: Record<string, string> = {
    "org-mueller": "c-mueller",
    "org-property": "c-parkblick"
  };
  return mappings[organizationId];
}

export function canAccessObjectId(session: CleanCheckSession, objectId: string) {
  if (session.role === "platform_admin") return true;
  const object = serviceObjects.find((item) => item.id === objectId);
  if (!object) return false;
  if (["service_admin", "team_lead", "employee"].includes(session.role)) return object.organizationId === session.organizationId;
  if (session.role === "customer") return object.customerId === demoCustomerIdForOrganization(session.organizationId);
  if (session.role === "property_manager") return object.organizationId === session.organizationId || object.customerId === demoCustomerIdForOrganization(session.organizationId);
  return false;
}

export function canAccessShift(session: CleanCheckSession, shift: Shift) {
  if (!canAccessObjectId(session, shift.objectId)) return false;
  if (session.role === "employee") return shift.assignedEmployeeId === session.userId;
  return true;
}

export function findAccessibleSeedShift(session: CleanCheckSession, shiftId: string) {
  const shift = seedShifts.find((item) => item.id === shiftId);
  return shift && canAccessShift(session, shift) ? shift : null;
}

export function canAccessDefect(session: CleanCheckSession, defect: Defect) {
  if (!canAccessObjectId(session, defect.objectId)) return false;
  if (["customer", "property_manager"].includes(session.role)) return defect.visibleToCustomer;
  if (session.role === "employee") return defect.reportedBy === session.userId || seedShifts.some((shift) => shift.id === defect.shiftId && shift.assignedEmployeeId === session.userId);
  return true;
}

export function canAccessReport(session: CleanCheckSession, report: DemoReport, allShifts: Shift[]) {
  const shift = allShifts.find((item) => item.id === report.shiftId);
  if (!shift || !canAccessShift(session, shift)) return false;
  if (["customer", "property_manager"].includes(session.role)) return report.status === "freigegeben" || report.status === "gesendet";
  return true;
}

export function scopeDemoState(session: CleanCheckSession, state: import("./demo-state-shared").DemoState) {
  const shifts = state.shifts.filter((item) => canAccessShift(session, item));
  const shiftIds = new Set(shifts.map((item) => item.id));
  const privileged = ["service_admin", "team_lead", "platform_admin"].includes(session.role);
  return {
    ...state,
    shifts,
    photos: state.photos.filter((item) => shiftIds.has(item.shiftId) && (!(["customer", "property_manager"].includes(session.role)) || item.visibleToCustomer)),
    defects: state.defects.filter((item) => canAccessDefect(session, item)),
    reports: state.reports.filter((item) => canAccessReport(session, item, state.shifts)),
    signatures: state.signatures.filter((item) => shiftIds.has(item.shiftId)),
    ratings: privileged ? state.ratings.filter((item) => shiftIds.has(item.shiftId)) : [],
    auditLogs: privileged ? state.auditLogs : [],
    activities: privileged ? state.activities : [],
    offlineQueue: []
  };
}
