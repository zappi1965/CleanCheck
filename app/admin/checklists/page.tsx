import { DashboardShell, adminNav } from "@/components/app-shell";
import { AdminCrudByResource } from "@/components/admin-crud";
export default function Page() { return <DashboardShell title="Checklisten" subtitle="Aufgaben, Frequenzen, Pflichtfotos und Vorher-/Nachher-Regeln." nav={adminNav} active="/admin/checklists"><AdminCrudByResource resource="checklists" /></DashboardShell>; }
