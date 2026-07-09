import { DashboardShell, adminNav } from "@/components/app-shell";
import { LaunchRoomPage } from "@/components/final-polish";
export default function Page() { return <DashboardShell title="Launch Room" subtitle="Gefuehrte Startzentrale fuer Pilot und Tagesbetrieb" nav={adminNav} active="/admin/launch-room"><LaunchRoomPage /></DashboardShell>; }
