import { DashboardShell, adminNav } from "@/components/app-shell";
import { IntegrationHubPage } from "@/components/technical-hardening";
export default function Page() { return <DashboardShell title="Integrationen" subtitle="Webhooks und Provider-Anbindung" nav={adminNav} active="/admin/integrations"><IntegrationHubPage /></DashboardShell>; }
