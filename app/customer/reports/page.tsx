import { DashboardShell, customerNav } from "@/components/app-shell";
import { ReportsPage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Berichte" subtitle="PDF-Berichte und Monatsübersichten" nav={customerNav} active="/customer/reports"><ReportsPage customer /></DashboardShell>; }
