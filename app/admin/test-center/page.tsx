import { DashboardShell, adminNav } from "@/components/app-shell";
import { TestCenterPage } from "@/components/technical-hardening";
export default function Page() { return <DashboardShell title="Test-Center" subtitle="Production Audit, RLS-Testmatrix und Event-Logs" nav={adminNav} active="/admin/test-center"><TestCenterPage /></DashboardShell>; }
