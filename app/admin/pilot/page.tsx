import { DashboardShell, adminNav } from "@/components/app-shell";
import { PilotModePage } from "@/components/pilot-experience";
export default function Page() { return <DashboardShell title="Pilotmodus" subtitle="Pilotfortschritt, Review und Entscheidungskriterien." nav={adminNav} active="/admin/pilot"><PilotModePage /></DashboardShell>; }
