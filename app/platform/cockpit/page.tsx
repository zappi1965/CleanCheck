import { DashboardShell, platformNav } from "@/components/app-shell";
import { PlatformCockpitPage } from "@/components/production-suite";
export default function Page() { return <DashboardShell title="Plattform-Cockpit" subtitle="Mandanten, Pläne, Speicher, Support und Umsatz." nav={platformNav} active="/platform/cockpit"><PlatformCockpitPage /></DashboardShell>; }
