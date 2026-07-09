import { DashboardShell, adminNav } from "@/components/app-shell";
import { VisibleAuditTrailPage } from "@/components/production-suite";
export default function Page() { return <DashboardShell title="Audit-Trail" subtitle="Filterbarer Nachweis über alle kritischen Aktionen." nav={adminNav} active="/admin/audit-trail"><VisibleAuditTrailPage /></DashboardShell>; }
