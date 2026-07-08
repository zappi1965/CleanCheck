import { DashboardShell, customerNav } from "@/components/app-shell";
import { ModulePage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Objektakte" subtitle="Einzelobjekt mit Einsätzen, Räumen, Fotos, Mängeln und Berichten." nav={customerNav} active="/customer/objects"><ModulePage title="Objektakte" description="Einzelobjekt mit Einsätzen, Räumen, Fotos, Mängeln und Berichten." kind="customer" /></DashboardShell>; }
