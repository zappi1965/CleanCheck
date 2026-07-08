import { DashboardShell, adminNav } from "@/components/app-shell";
import { NotificationsOpsPage } from "@/components/ops-pages";
export default function Page() { return <DashboardShell title="Benachrichtigungen" subtitle="E-Mail, Push, WhatsApp, SMS und In-App als Provider-Struktur." nav={adminNav} active="/admin/notifications"><NotificationsOpsPage /></DashboardShell>; }
