import { DashboardShell, adminNav } from "@/components/app-shell";
import { AdminCrudByResource } from "@/components/admin-crud";
export default function Page() { return <DashboardShell title="Mitarbeiter" subtitle="Mitarbeiter einladen, Rollen, Sprache und Objektzugriffe verwalten." nav={adminNav} active="/admin/employees"><AdminCrudByResource resource="employees" /></DashboardShell>; }
