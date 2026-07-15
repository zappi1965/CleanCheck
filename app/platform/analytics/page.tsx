import { DashboardShell, platformNav } from "@/components/app-shell";
import { AnalyticsDashboard } from "@/components/analytics-dashboard";

export default function Page() {
  return <DashboardShell title="Plattform-Analytics" subtitle="Nutzungsverhalten über Pilotmandanten hinweg auswerten" nav={platformNav} active="/platform/analytics"><AnalyticsDashboard platform /></DashboardShell>;
}
