import { DashboardShell, adminNav } from "@/components/app-shell";
import { DefectWorkflowPage } from "@/components/value-features";
export default function Page() { return <DashboardShell title="Mängelmanagement" subtitle="Mängel zu Maßnahmen und Zusatzleistungen machen" nav={adminNav} active="/admin/defects"><DefectWorkflowPage /></DashboardShell>; }
