import { DashboardShell, adminNav } from "@/components/app-shell";
import { DataProtectionPage } from "@/components/technical-hardening";
export default function Page() { return <DashboardShell title="Datenschutz" subtitle="Aufbewahrung, Löschanfragen und DSGVO-Vorbereitung" nav={adminNav} active="/admin/data-protection"><DataProtectionPage /></DashboardShell>; }
