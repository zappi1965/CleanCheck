import { DashboardShell, platformNav } from "@/components/app-shell";
import { ModulePage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Support" subtitle="Support-Tickets, Nachrichten und Mandantenzugriff." nav={platformNav} active="/platform/support"><ModulePage title="Support" description="Support-Tickets, Nachrichten und Mandantenzugriff." kind="platform" /></DashboardShell>; }
