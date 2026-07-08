import { DashboardShell, adminNav } from "@/components/app-shell";
import { TemplatesPage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Vorlagen" subtitle="Objekt- und Checklistenbibliothek" nav={adminNav} active="/admin/templates"><TemplatesPage /></DashboardShell>; }
