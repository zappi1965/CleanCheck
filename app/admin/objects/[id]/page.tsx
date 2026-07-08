import { DashboardShell, adminNav } from "@/components/app-shell";
import { ModulePage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Objektdetails" subtitle="Räume, Checklisten, Einsätze, Mängel und Objektakte." nav={adminNav} active="/admin/objects"><ModulePage title="Objektdetails" description="Räume, Checklisten, Einsätze, Mängel und Objektakte." /></DashboardShell>; }
