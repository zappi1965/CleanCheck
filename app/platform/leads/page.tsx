import { DashboardShell, platformNav } from "@/components/app-shell";
import { ModulePage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Plattform-Leads" subtitle="Alle Leads aus Landingpage und CRM-Light." nav={platformNav} active="/platform/leads"><ModulePage title="Plattform-Leads" description="Alle Leads aus Landingpage und CRM-Light." kind="platform" /></DashboardShell>; }
