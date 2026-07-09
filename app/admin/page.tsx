import { DashboardShell, adminNav } from "@/components/app-shell";
import { AdminDayCommandCenter } from "@/components/qol-workflows";
export default function Page() { return <DashboardShell title="Admin-Dashboard" subtitle="Tagessteuerung, Risiken und Schnellaktionen" nav={adminNav} active="/admin"><AdminDayCommandCenter /></DashboardShell>; }
