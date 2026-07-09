import { DashboardShell, adminNav } from "@/components/app-shell";
import { WorkflowAutomationPage } from "@/components/qol-workflows";
export default function Page() { return <DashboardShell title="Workflows" subtitle="Mängel, Maßnahmen, Angebote und E2E-Prozess" nav={adminNav} active="/admin/workflows"><WorkflowAutomationPage /></DashboardShell>; }
