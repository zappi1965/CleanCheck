import { DashboardShell, adminNav } from "@/components/app-shell";
import { BillingPlansPage } from "@/components/production-suite";
export default function Page() { return <DashboardShell title="Billing" subtitle="Pläne, Limits, Trial und Upgrade-Pfade." nav={adminNav} active="/admin/billing"><BillingPlansPage /></DashboardShell>; }
