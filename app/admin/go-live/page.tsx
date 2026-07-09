import { DashboardShell, adminNav } from "@/components/app-shell";
import { GuidedGoLiveOnboardingPage } from "@/components/production-suite";
export default function Page() { return <DashboardShell title="Go-Live Onboarding" subtitle="Bis zum ersten einsatzbereiten Objekt." nav={adminNav} active="/admin/go-live"><GuidedGoLiveOnboardingPage /></DashboardShell>; }
