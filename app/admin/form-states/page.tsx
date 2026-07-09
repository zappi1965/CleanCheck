import { DashboardShell, adminNav } from "@/components/app-shell";
import { FormStatesPage } from "@/components/pilot-experience";
export default function Page() { return <DashboardShell title="Formularzustände" subtitle="Speichern, Validierung, Empty States und klare Rückmeldungen." nav={adminNav} active="/admin/form-states"><FormStatesPage /></DashboardShell>; }
