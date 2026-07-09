import { DashboardShell, adminNav } from "@/components/app-shell";
import { WhiteLabelSettingsPage } from "@/components/production-suite";
export default function Page() { return <DashboardShell title="Einstellungen" subtitle="Branding, Portalname, Reportdesign und E-Mail-Absender." nav={adminNav} active="/admin/settings"><WhiteLabelSettingsPage /></DashboardShell>; }
