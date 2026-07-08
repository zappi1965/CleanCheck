import { DashboardShell, adminNav } from "@/components/app-shell";
import { AttentionDashboardPage } from "@/components/value-features";
export default function Page() { return <DashboardShell title="Eskalationen" subtitle="Überfällige Einsätze, Pflichtfoto fehlt, offene Mängel und SLA-Logik" nav={adminNav} active="/admin/escalations"><AttentionDashboardPage /></DashboardShell>; }
