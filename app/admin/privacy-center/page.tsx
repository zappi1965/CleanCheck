import { DashboardShell, adminNav } from "@/components/app-shell";
import { PrivacyCenterPage } from "@/components/qol-workflows";
export default function Page() { return <DashboardShell title="DSGVO-Center" subtitle="Export, Löschung, Retention und Subunternehmer" nav={adminNav} active="/admin/privacy-center"><PrivacyCenterPage /></DashboardShell>; }
