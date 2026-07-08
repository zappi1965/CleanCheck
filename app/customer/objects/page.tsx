import { DashboardShell, customerNav } from "@/components/app-shell";
import { ModulePage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Objekte" subtitle="Eigene Objekte, Sichtbarkeit, Qualitätsverlauf und Objektakte." nav={customerNav} active="/customer/objects"><ModulePage title="Objekte" description="Eigene Objekte, Sichtbarkeit, Qualitätsverlauf und Objektakte." kind="customer" /></DashboardShell>; }
