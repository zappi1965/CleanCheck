import { DashboardShell, adminNav } from "@/components/app-shell";
import { ProofRulesPage } from "@/components/technical-hardening";
export default function Page() { return <DashboardShell title="Nachweisregeln" subtitle="Pflichtnachweise und Abschlussprüfung" nav={adminNav} active="/admin/rules"><ProofRulesPage /></DashboardShell>; }
