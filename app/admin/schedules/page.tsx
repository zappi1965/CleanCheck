import { DashboardShell, adminNav } from "@/components/app-shell";
import { ModulePage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Einsatzplanung" subtitle="Einsätze erstellen, Wiederholungen, Mitarbeiter und Benachrichtigungen." nav={adminNav} active="/admin/schedules"><ModulePage title="Einsatzplanung" description="Einsätze erstellen, Wiederholungen, Mitarbeiter und Benachrichtigungen." /></DashboardShell>; }
