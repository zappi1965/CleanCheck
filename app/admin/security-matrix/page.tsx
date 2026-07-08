import { DashboardShell, adminNav } from "@/components/app-shell";
import { Badge, Card, PageHeader } from "@/components/ui";
import { permissionsByRole } from "@/lib/auth";
import type { Role } from "@/lib/types";

const roleLabels: Record<Role, string> = {
  platform_admin: "Plattform-Admin",
  service_admin: "Dienstleister-Admin",
  team_lead: "Objektleiter",
  employee: "Mitarbeiter",
  customer: "Auftraggeber",
  property_manager: "Hausverwaltung"
};

export default function SecurityMatrixPage() {
  const roles = Object.keys(permissionsByRole) as Role[];
  return <DashboardShell title="Sicherheit" subtitle="Rollen, Rechte und RLS-Abnahme" nav={adminNav} active="/admin/security-matrix"><PageHeader eyebrow="Sicherheit" title="Rollen- und Rechte-Matrix" subtitle="Produktionsreife Übersicht, welche Rolle welche Aktionen ausführen darf. API-Routen nutzen dieselben Berechtigungen für harte Guards." />
    <div className="grid gap-4 lg:grid-cols-2">{roles.map((role) => <Card key={role}>
      <div className="mb-3 flex items-center justify-between"><h3 className="font-semibold text-slate-900">{roleLabels[role]}</h3><Badge tone={role === "platform_admin" ? "danger" : role === "employee" ? "info" : "success"}>{role}</Badge></div>
      <div className="flex flex-wrap gap-2">{permissionsByRole[role].map((permission) => <Badge key={permission}>{permission}</Badge>)}</div>
    </Card>)}</div>
    <Card className="mt-4"><h3 className="font-semibold text-slate-900">RLS-Abnahme</h3><p className="mt-2 text-sm text-slate-600">Nutze <code>/api/setup/rls-test</code> nach Supabase-Setup als technische Checkliste. Die finale Abnahme muss mit echten Nutzer-Tokens je Rolle erfolgen.</p></Card>
  </DashboardShell>;
}
