import { DashboardShell, adminNav } from "@/components/app-shell";
import { OnboardingPage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Onboarding" subtitle="Schrittweise Einrichtung" nav={adminNav} active="/admin/onboarding"><OnboardingPage /></DashboardShell>; }
