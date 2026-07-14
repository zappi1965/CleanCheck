import { DashboardShell, adminNav } from "@/components/app-shell";
import { AnalyticsDashboard } from "@/components/analytics-dashboard";

export default function Page() {
  return <DashboardShell title="Analytics & Heatmap" subtitle="First-Party-Produktanalyse ohne Session-Replay" nav={adminNav} active="/admin/analytics"><AnalyticsDashboard /></DashboardShell>;
}
