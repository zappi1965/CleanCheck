import { DashboardShell, adminNav } from "@/components/app-shell";
import { ReportsPage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Berichte" subtitle="PDF-Berichte und Freigabeprozess" nav={adminNav} active="/admin/reports"><ReportsPage /></DashboardShell>; }
