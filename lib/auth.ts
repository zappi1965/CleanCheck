import { Role, UserProfile } from "./types";

export const demoUsers: UserProfile[] = [
  { id: "u-platform", name: "Plattform Admin", email: "platform@cleancheck.demo", role: "platform_admin", organizationId: "org-platform", language: "de" },
  { id: "u-admin", name: "Nina Sauber", email: "admin@cleancheck.demo", role: "service_admin", organizationId: "org-saubernord", language: "de" },
  { id: "u-lead", name: "Thomas Objektleiter", email: "team@cleancheck.demo", role: "team_lead", organizationId: "org-saubernord", language: "de" },
  { id: "u-employee", name: "Anna Kowalska", email: "employee@cleancheck.demo", role: "employee", organizationId: "org-saubernord", language: "pl" },
  { id: "u-customer", name: "Mara Müller", email: "customer@cleancheck.demo", role: "customer", organizationId: "org-mueller", language: "de" },
  { id: "u-property", name: "Hausverwaltung Mustermann", email: "property@cleancheck.demo", role: "property_manager", organizationId: "org-property", language: "de" }
];

export const roleHome: Record<Role, string> = {
  platform_admin: "/platform",
  service_admin: "/admin",
  team_lead: "/admin",
  employee: "/employee",
  customer: "/customer",
  property_manager: "/customer"
};

export const permissionsByRole: Record<Role, string[]> = {
  platform_admin: ["*"],
  service_admin: ["manage_organization", "manage_customers", "manage_objects", "manage_employees", "plan_shifts", "approve_reports", "view_audit_log", "manage_billing"],
  team_lead: ["manage_objects", "plan_shifts", "close_defects", "approve_reports", "message_customers"],
  employee: ["view_own_shifts", "checkin", "checkout", "upload_photos", "report_defects", "add_voice_notes"],
  customer: ["view_own_objects", "view_reports", "comment_defects", "rate_shifts", "download_reports"],
  property_manager: ["view_multiple_objects", "view_reports", "manage_subcustomers", "comment_defects", "rate_shifts"]
};

export function getDemoUserByEmail(email: string) {
  return demoUsers.find((u) => u.email.toLowerCase() === email.toLowerCase());
}
