import { DashboardShell, adminNav } from "@/components/app-shell";
import { AdminDashboard } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Admin-Dashboard" subtitle="Organisation, Objekte, Einsätze und Qualität" nav={adminNav} active="/admin"><AdminDashboard /></DashboardShell>; }
