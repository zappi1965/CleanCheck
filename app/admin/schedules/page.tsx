import { DashboardShell, adminNav } from "@/components/app-shell";
import { AdminCrudByResource } from "@/components/admin-crud";
export default function Page() { return <DashboardShell title="Einsatzplanung" subtitle="Einsätze erstellen, Wiederholungen, Mitarbeiter und Benachrichtigungen." nav={adminNav} active="/admin/schedules"><AdminCrudByResource resource="schedules" /></DashboardShell>; }
