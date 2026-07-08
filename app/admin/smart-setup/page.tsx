import { DashboardShell, adminNav } from "@/components/app-shell";
import { SmartSetupWizard } from "@/components/value-features";
export default function Page() { return <DashboardShell title="Smart Setup" subtitle="Objekt in Minuten einrichten" nav={adminNav} active="/admin/smart-setup"><SmartSetupWizard /></DashboardShell>; }
