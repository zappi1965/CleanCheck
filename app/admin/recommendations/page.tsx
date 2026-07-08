import { DashboardShell, adminNav } from "@/components/app-shell";
import { RecommendationsPage } from "@/components/value-features";
export default function Page() { return <DashboardShell title="Empfehlungen" subtitle="Nächste beste Aktionen" nav={adminNav} active="/admin/recommendations"><RecommendationsPage /></DashboardShell>; }
