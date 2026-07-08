import { DashboardShell, adminNav } from "@/components/app-shell";
import { ModulePage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Nachrichten/Support" subtitle="Objekt-, Einsatz-, Mangel- und interne Kommunikation." nav={adminNav} active="/admin/messages"><ModulePage title="Nachrichten/Support" description="Objekt-, Einsatz-, Mangel- und interne Kommunikation." /></DashboardShell>; }
