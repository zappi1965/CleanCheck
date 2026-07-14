import { DashboardShell, adminNav } from "@/components/app-shell";
import { ModuleOverview } from "@/components/platform-suite";
export default function Page(){return <DashboardShell title="Modulverwaltung" subtitle="Branchenmodule, Navigation und Fachfunktionen pro Mandant steuern" nav={adminNav} active="/admin/modules"><ModuleOverview/></DashboardShell>}
