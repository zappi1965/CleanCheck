import { DashboardShell, platformNav } from "@/components/app-shell";
import { ModulePage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Systemeinstellungen" subtitle="Produktname, Featureflags, Provider und Branding." nav={platformNav} active="/platform/settings"><ModulePage title="Systemeinstellungen" description="Produktname, Featureflags, Provider und Branding." kind="platform" /></DashboardShell>; }
