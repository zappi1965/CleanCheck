import { DashboardShell, customerNav } from "@/components/app-shell";
import { ModulePage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Mängel" subtitle="Mängel bestätigen, kommentieren, Rückfragen stellen und Zusatzleistungen anfragen." nav={customerNav} active="/customer/defects"><ModulePage title="Mängel" description="Mängel bestätigen, kommentieren, Rückfragen stellen und Zusatzleistungen anfragen." kind="customer" /></DashboardShell>; }
