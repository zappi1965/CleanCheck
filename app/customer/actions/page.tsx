import { DashboardShell, customerNav } from "@/components/app-shell";
import { CustomerActionsPage } from "@/components/value-features";
export default function Page() { return <DashboardShell title="Offene Aktionen" subtitle="Berichte, Mängel und Rückfragen" nav={customerNav} active="/customer/actions"><CustomerActionsPage /></DashboardShell>; }
