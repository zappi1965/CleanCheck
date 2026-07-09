import { DashboardShell, adminNav } from "@/components/app-shell";
import { WhiteLabelSettingsPage } from "@/components/production-suite";
export default function Page() { return <DashboardShell title="White-Label" subtitle="Branding für Portal, Berichte und E-Mails." nav={adminNav} active="/admin/white-label"><WhiteLabelSettingsPage /></DashboardShell>; }
