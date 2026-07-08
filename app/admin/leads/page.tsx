import { DashboardShell, adminNav } from "@/components/app-shell";
import { LeadsAdmin } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Leads" subtitle="CRM-Light aus der Landingpage" nav={adminNav} active="/admin/leads"><LeadsAdmin /></DashboardShell>; }
