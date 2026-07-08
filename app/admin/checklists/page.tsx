import { DashboardShell, adminNav } from "@/components/app-shell";
import { ModulePage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Checklisten" subtitle="Aufgaben, Frequenzen, Pflichtfotos und Vorher-/Nachher-Regeln." nav={adminNav} active="/admin/checklists"><ModulePage title="Checklisten" description="Aufgaben, Frequenzen, Pflichtfotos und Vorher-/Nachher-Regeln." /></DashboardShell>; }
