import { DashboardShell, adminNav } from "@/components/app-shell";
import { TechnicalOpsCenter } from "@/components/qol-workflows";
export default function Page() { return <DashboardShell title="Technik & Betrieb" subtitle="Healthchecks, Jobs, Sicherheit und Observability" nav={adminNav} active="/admin/technical-ops"><TechnicalOpsCenter /></DashboardShell>; }
