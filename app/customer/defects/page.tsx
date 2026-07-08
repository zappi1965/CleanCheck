import { DashboardShell, customerNav } from "@/components/app-shell";
import { DefectWorkflowPage } from "@/components/value-features";
export default function Page() { return <DashboardShell title="Mängel" subtitle="Bestätigen, Rückfragen stellen und Zusatzleistungen anfragen" nav={customerNav} active="/customer/defects"><DefectWorkflowPage customer /></DashboardShell>; }
