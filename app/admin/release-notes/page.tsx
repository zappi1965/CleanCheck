import { DashboardShell, adminNav } from "@/components/app-shell";
import { ReleaseNotesPage } from "@/components/final-polish";
export default function Page() { return <DashboardShell title="Release Notes" subtitle="Version, Changelog und Go-Live-Hinweise" nav={adminNav} active="/admin/release-notes"><ReleaseNotesPage /></DashboardShell>; }
