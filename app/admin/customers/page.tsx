import { DashboardShell, adminNav } from "@/components/app-shell";
import { ModulePage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Kunden/Auftraggeber" subtitle="Kunden verwalten, Zugriffe steuern und Auftraggeber einladen." nav={adminNav} active="/admin/customers"><ModulePage title="Kunden/Auftraggeber" description="Kunden verwalten, Zugriffe steuern und Auftraggeber einladen." /></DashboardShell>; }
