import { DashboardShell, platformNav } from "@/components/app-shell";
import { ModulePage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Pläne" subtitle="Starter, Pro, Premium, Limits und Featureflags." nav={platformNav} active="/platform/plans"><ModulePage title="Pläne" description="Starter, Pro, Premium, Limits und Featureflags." kind="platform" /></DashboardShell>; }
