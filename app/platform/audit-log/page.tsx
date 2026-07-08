import { DashboardShell, platformNav } from "@/components/app-shell";
import { ModulePage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Plattform Audit-Log" subtitle="Systemweite Nachvollziehbarkeit und CSV-Export." nav={platformNav} active="/platform/audit-log"><ModulePage title="Plattform Audit-Log" description="Systemweite Nachvollziehbarkeit und CSV-Export." kind="platform" /></DashboardShell>; }
