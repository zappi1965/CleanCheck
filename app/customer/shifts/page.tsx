import { DashboardShell, customerNav } from "@/components/app-shell";
import { ModulePage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Einsätze" subtitle="Abgeschlossene und geplante Einsätze mit Status und Nachweisen." nav={customerNav} active="/customer/shifts"><ModulePage title="Einsätze" description="Abgeschlossene und geplante Einsätze mit Status und Nachweisen." kind="customer" /></DashboardShell>; }
