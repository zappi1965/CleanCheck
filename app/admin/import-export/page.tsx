import { DashboardShell, adminNav } from "@/components/app-shell";
import { ImportExportOpsPage } from "@/components/ops-pages";
export default function Page() { return <DashboardShell title="Import/Export" subtitle="CSV-Import, Spaltenmapping, Vorschau, Fehlerprüfung und Rollenexport." nav={adminNav} active="/admin/import-export"><ImportExportOpsPage /></DashboardShell>; }
