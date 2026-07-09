import { DashboardShell, customerNav } from "@/components/app-shell";
import { CustomerMonthlySummaryPage } from "@/components/qol-workflows";
export default function Page() { return <DashboardShell title="Monatsübersicht" subtitle="Leistung, Mängel und Qualitätsverlauf" nav={customerNav} active="/customer/monthly"><CustomerMonthlySummaryPage /></DashboardShell>; }
