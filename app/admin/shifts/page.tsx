import { DashboardShell, adminNav } from "@/components/app-shell";
import { ModulePage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Einsätze" subtitle="Check-in/out, Fortschritt, Pausen, GPS-Hinweise und Status." nav={adminNav} active="/admin/shifts"><ModulePage title="Einsätze" description="Check-in/out, Fortschritt, Pausen, GPS-Hinweise und Status." /></DashboardShell>; }
