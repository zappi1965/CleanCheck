import { DashboardShell, adminNav } from "@/components/app-shell";
import { ReportTemplatesAndMonthlyPage } from "@/components/production-suite";
export default function Page() { return <DashboardShell title="Berichtsvorlagen" subtitle="Templates, Branding und Monatsberichte." nav={adminNav} active="/admin/report-templates"><ReportTemplatesAndMonthlyPage /></DashboardShell>; }
