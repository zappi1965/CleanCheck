import { DashboardShell, adminNav } from "@/components/app-shell";
import { ModulePage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Mängelmanagement" subtitle="Status, Priorität, Auftraggeberkommentare und Zusatzangebot-Vorbereitung." nav={adminNav} active="/admin/defects"><ModulePage title="Mängelmanagement" description="Status, Priorität, Auftraggeberkommentare und Zusatzangebot-Vorbereitung." /></DashboardShell>; }
