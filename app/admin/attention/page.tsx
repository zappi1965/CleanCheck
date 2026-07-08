import { DashboardShell, adminNav } from "@/components/app-shell";
import { AttentionDashboardPage } from "@/components/value-features";
export default function Page() { return <DashboardShell title="Aufmerksamkeit" subtitle="Ausnahmen statt Datenfriedhof" nav={adminNav} active="/admin/attention"><AttentionDashboardPage /></DashboardShell>; }
