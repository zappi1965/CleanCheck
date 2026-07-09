import { DashboardShell, adminNav } from "@/components/app-shell";
import { PlanLimitPage } from "@/components/qol-workflows";
export default function Page() { return <DashboardShell title="Pläne & Limits" subtitle="Preismodell und Mandantenlimits vorbereiten" nav={adminNav} active="/admin/plan-limits"><PlanLimitPage /></DashboardShell>; }
