import { DashboardShell, customerNav } from "@/components/app-shell";
import { CustomerDashboard } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Kunden-Dashboard" subtitle="Übersicht Ihrer Objekte und Reinigungsleistung" nav={customerNav} active="/customer"><CustomerDashboard /></DashboardShell>; }
