import type { Role } from "./types";
import { permissionsByRole } from "./auth";

export function can(role: Role, permission: string) {
  const permissions = permissionsByRole[role] || [];
  return permissions.includes("*") || permissions.includes(permission);
}

export function canSeeCustomerRating(role: Role) {
  return role !== "employee";
}

export function canSeeObject(role: Role, userOrganizationId: string, entityOrganizationId: string) {
  if (role === "platform_admin") return true;
  return userOrganizationId === entityOrganizationId;
}

export const roleVisibilityRules = {
  employee: "Nur eigene Einsätze, keine Kundenbewertungen, keine internen Auftraggeberkritiken.",
  customer: "Nur eigene Objekte, freigegebene Fotos, Berichte, Mängel und interne Bewertungen.",
  service_admin: "Eigene Organisation, Kunden, Objekte, Mitarbeiter, Berichte, Mängel und Audit-Log.",
  platform_admin: "Alle Mandanten und Support-/Billing-Ansichten."
} as const;
