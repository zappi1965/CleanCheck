import { DashboardShell, adminNav } from "@/components/app-shell";
import { ContinuousImprovementPage } from "@/components/final-polish";
export default function Page() { return <DashboardShell title="Verbesserungsschleife" subtitle="Bekannte Restthemen und naechster sinnvoller Schritt" nav={adminNav} active="/admin/continuous-improvement"><ContinuousImprovementPage /></DashboardShell>; }
