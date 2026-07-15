import { DashboardShell, adminNav } from "@/components/app-shell";
import { ActionCenter } from "@/components/platform-suite";
export default function Page(){return <DashboardShell title="Maßnahmenmanagement" subtitle="Modulübergreifende Korrekturmaßnahmen, Nachweise, Fristen und Nachkontrollen" nav={adminNav} active="/admin/actions-center"><ActionCenter/></DashboardShell>}
