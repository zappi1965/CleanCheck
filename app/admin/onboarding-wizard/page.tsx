import { DashboardShell, adminNav } from "@/components/app-shell";
import { OnboardingWizardPage } from "@/components/pilot-experience";
export default function Page() { return <DashboardShell title="Einrichtungs-Wizard" subtitle="Geführt zum ersten einsatzbereiten Objekt." nav={adminNav} active="/admin/onboarding-wizard"><OnboardingWizardPage /></DashboardShell>; }
