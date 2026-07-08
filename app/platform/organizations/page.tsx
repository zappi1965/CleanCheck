import { DashboardShell, platformNav } from "@/components/app-shell";
import { ModulePage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Mandanten/Organisationen" subtitle="Alle Mandanten, Pläne, Limits, Supportzugriff und Status." nav={platformNav} active="/platform/organizations"><ModulePage title="Mandanten/Organisationen" description="Alle Mandanten, Pläne, Limits, Supportzugriff und Status." kind="platform" /></DashboardShell>; }
