import { DashboardShell, adminNav } from "@/components/app-shell";
import { ModulePage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Einstellungen" subtitle="Branding, Datenschutz, GPS, Zeiterfassung, Foto-Sichtbarkeit und Freigaben." nav={adminNav} active="/admin/settings"><ModulePage title="Einstellungen" description="Branding, Datenschutz, GPS, Zeiterfassung, Foto-Sichtbarkeit und Freigaben." /></DashboardShell>; }
