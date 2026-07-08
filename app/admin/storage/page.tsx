import { DashboardShell, adminNav } from "@/components/app-shell";
import { StoragePage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Speicher" subtitle="Datei- und Aufbewahrungsverwaltung" nav={adminNav} active="/admin/storage"><StoragePage /></DashboardShell>; }
