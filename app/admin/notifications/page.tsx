import { DashboardShell, adminNav } from "@/components/app-shell";
import { ModulePage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Benachrichtigungen" subtitle="E-Mail, Push, WhatsApp, SMS und In-App als Provider-Struktur." nav={adminNav} active="/admin/notifications"><ModulePage title="Benachrichtigungen" description="E-Mail, Push, WhatsApp, SMS und In-App als Provider-Struktur." /></DashboardShell>; }
