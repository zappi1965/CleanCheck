import { DashboardShell, adminNav } from "@/components/app-shell";
import { ModulePage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Import/Export" subtitle="CSV-Import, Spaltenmapping, Vorschau, Fehlerprüfung und Rollenexport." nav={adminNav} active="/admin/import-export"><ModulePage title="Import/Export" description="CSV-Import, Spaltenmapping, Vorschau, Fehlerprüfung und Rollenexport." /></DashboardShell>; }
