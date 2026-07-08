import { DashboardShell, platformNav } from "@/components/app-shell";
import { ModulePage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Nutzer" subtitle="Plattformweite Nutzer, Rollen und Supportzugriffe." nav={platformNav} active="/platform/users"><ModulePage title="Nutzer" description="Plattformweite Nutzer, Rollen und Supportzugriffe." kind="platform" /></DashboardShell>; }
