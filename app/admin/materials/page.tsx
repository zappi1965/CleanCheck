import { DashboardShell, adminNav } from "@/components/app-shell";
import { MaterialManagementPage } from "@/components/production-suite";
export default function Page() { return <DashboardShell title="Material" subtitle="Bestände, Verbrauch und Nachbestellung." nav={adminNav} active="/admin/materials"><MaterialManagementPage /></DashboardShell>; }
