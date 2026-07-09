import { DashboardShell, adminNav } from "@/components/app-shell";
import { AdvancedChecklistBuilderPage } from "@/components/production-suite";
export default function Page() { return <DashboardShell title="Checklisten-Builder" subtitle="Aufgaben, Fotopflichten und Vorlagen bearbeiten." nav={adminNav} active="/admin/checklist-builder"><AdvancedChecklistBuilderPage /></DashboardShell>; }
