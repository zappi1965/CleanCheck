import { DashboardShell, adminNav } from "@/components/app-shell";
import { DefectQuoteWorkflowPage } from "@/components/production-suite";
export default function Page() { return <DashboardShell title="Mangelangebote" subtitle="Mängel in Aufgaben, Kundenmaßnahmen und Zusatzangebote umwandeln." nav={adminNav} active="/admin/defect-offers"><DefectQuoteWorkflowPage /></DashboardShell>; }
