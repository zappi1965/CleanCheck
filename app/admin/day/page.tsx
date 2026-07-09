import { DashboardShell, adminNav } from "@/components/app-shell";
import { AdminDayCommandCenter } from "@/components/qol-workflows";
export default function Page() { return <DashboardShell title="Tagesleitstand" subtitle="Heute offene Arbeit, Risiken und Schnellaktionen" nav={adminNav} active="/admin/day"><AdminDayCommandCenter /></DashboardShell>; }
