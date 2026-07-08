import { DashboardShell, adminNav } from "@/components/app-shell";
import { ExportCenterPage } from "@/components/technical-hardening";
export default function Page() { return <DashboardShell title="Export-Center" subtitle="CSV und Datenexporte" nav={adminNav} active="/admin/export-center"><ExportCenterPage /></DashboardShell>; }
