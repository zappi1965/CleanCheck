import { DashboardShell, adminNav } from "@/components/app-shell";
import { MessagesOpsPage } from "@/components/ops-pages";
export default function Page() { return <DashboardShell title="Nachrichten/Support" subtitle="Objekt-, Einsatz-, Mangel- und interne Kommunikation." nav={adminNav} active="/admin/messages"><MessagesOpsPage /></DashboardShell>; }
