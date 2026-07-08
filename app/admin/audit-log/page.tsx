import { DashboardShell, adminNav } from "@/components/app-shell";
import { AuditLogPage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Audit-Log" subtitle="Wer hat wann was geändert – filterbar und exportierbar." nav={adminNav} active="/admin/audit-log"><AuditLogPage /></DashboardShell>; }
