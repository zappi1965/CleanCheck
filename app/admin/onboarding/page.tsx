import { DashboardShell, adminNav } from "@/components/app-shell";
import { GuidedGoLiveOnboardingPage } from "@/components/production-suite";
export default function Page() { return <DashboardShell title="Onboarding" subtitle="Geführt bis zum ersten einsatzbereiten Objekt." nav={adminNav} active="/admin/onboarding"><GuidedGoLiveOnboardingPage /></DashboardShell>; }
