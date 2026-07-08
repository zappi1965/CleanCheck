import { DashboardShell, adminNav } from "@/components/app-shell";
import { AiSettingsPage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="KI" subtitle="Assistenzfunktionen" nav={adminNav} active="/admin/ai"><AiSettingsPage /></DashboardShell>; }
