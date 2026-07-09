import { DashboardShell, adminNav } from "@/components/app-shell";
import { LiveModeHardeningPage } from "@/components/production-suite";
export default function Page() { return <DashboardShell title="Live-Modus" subtitle="Demo-/Pilot-/Live-Gates und produktive Sicherheitslogik." nav={adminNav} active="/admin/live-mode"><LiveModeHardeningPage /></DashboardShell>; }
