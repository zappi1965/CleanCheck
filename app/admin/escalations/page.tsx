import { DashboardShell, adminNav } from "@/components/app-shell";
import { ModulePage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Eskalationen" subtitle="Überfällige Einsätze, Pflichtfoto fehlt, offene Mängel und SLA-Logik." nav={adminNav} active="/admin/escalations"><ModulePage title="Eskalationen" description="Überfällige Einsätze, Pflichtfoto fehlt, offene Mängel und SLA-Logik." /></DashboardShell>; }
