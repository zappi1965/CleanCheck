import { DashboardShell, customerNav } from "@/components/app-shell";
import { ModulePage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Nachrichten" subtitle="Objekt-, Einsatz- und Mangelbezogene Kommunikation statt WhatsApp-Chaos." nav={customerNav} active="/customer/messages"><ModulePage title="Nachrichten" description="Objekt-, Einsatz- und Mangelbezogene Kommunikation statt WhatsApp-Chaos." kind="customer" /></DashboardShell>; }
