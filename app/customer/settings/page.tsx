import { DashboardShell, customerNav } from "@/components/app-shell";
import { ModulePage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Einstellungen" subtitle="Foto- und Berichtssichtbarkeit, Benachrichtigungen und Nutzerrechte." nav={customerNav} active="/customer/settings"><ModulePage title="Einstellungen" description="Foto- und Berichtssichtbarkeit, Benachrichtigungen und Nutzerrechte." kind="customer" /></DashboardShell>; }
