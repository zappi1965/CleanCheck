import { DashboardShell, platformNav } from "@/components/app-shell";
import { PlatformDashboard } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Plattform" subtitle="Betreiber-Admin für Mandanten und System" nav={platformNav} active="/platform"><PlatformDashboard /></DashboardShell>; }
