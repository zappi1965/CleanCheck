import { DashboardShell, adminNav } from "@/components/app-shell";
import { EmployeeAccessManagementPage } from "@/components/production-suite";
export default function Page() { return <DashboardShell title="Mitarbeiterzugriffe" subtitle="Einladungen, Rollen, Sprachen und Objektzugriffe." nav={adminNav} active="/admin/employee-access"><EmployeeAccessManagementPage /></DashboardShell>; }
