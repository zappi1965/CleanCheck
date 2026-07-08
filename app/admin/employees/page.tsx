import { DashboardShell, adminNav } from "@/components/app-shell";
import { ModulePage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Mitarbeiter" subtitle="Rollen, Sprachen, Zuweisungen und Berechtigungen." nav={adminNav} active="/admin/employees"><ModulePage title="Mitarbeiter" description="Rollen, Sprachen, Zuweisungen und Berechtigungen." /></DashboardShell>; }
