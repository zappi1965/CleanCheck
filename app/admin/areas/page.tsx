import { DashboardShell, adminNav } from "@/components/app-shell";
import { ModulePage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Räume/Bereiche" subtitle="Beliebig viele Bereiche frei benennen, sortieren und deaktivieren." nav={adminNav} active="/admin/areas"><ModulePage title="Räume/Bereiche" description="Beliebig viele Bereiche frei benennen, sortieren und deaktivieren." /></DashboardShell>; }
