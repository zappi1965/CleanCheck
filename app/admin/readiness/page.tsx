import { DashboardShell, adminNav } from "@/components/app-shell";
import { ProductionReadinessPage } from "@/components/technical-hardening";
export default function Page() { return <DashboardShell title="Produktionsreife" subtitle="Go-live Checks" nav={adminNav} active="/admin/readiness"><ProductionReadinessPage /></DashboardShell>; }
