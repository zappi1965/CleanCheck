import { DashboardShell, adminNav } from "@/components/app-shell";
import { ModulePage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Billing" subtitle="Plan, Limits, Trial, Speicher, KI-Nutzung und Rechnungsbereich als Platzhalter." nav={adminNav} active="/admin/billing"><ModulePage title="Billing" description="Plan, Limits, Trial, Speicher, KI-Nutzung und Rechnungsbereich als Platzhalter." /></DashboardShell>; }
