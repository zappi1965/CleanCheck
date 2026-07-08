import { DashboardShell, customerNav } from "@/components/app-shell";
import { ModulePage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Einsatzdetails" subtitle="Checkliste, Fotos, Aktivitäten, Bewertung und Bericht." nav={customerNav} active="/customer/shifts"><ModulePage title="Einsatzdetails" description="Checkliste, Fotos, Aktivitäten, Bewertung und Bericht." kind="customer" /></DashboardShell>; }
