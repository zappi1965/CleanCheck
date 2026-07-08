import { DashboardShell, adminNav } from "@/components/app-shell";
import { ModulePage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Audit-Log" subtitle="Wer hat wann was geändert – filterbar und exportierbar." nav={adminNav} active="/admin/audit-log"><ModulePage title="Audit-Log" description="Wer hat wann was geändert – filterbar und exportierbar." /></DashboardShell>; }
