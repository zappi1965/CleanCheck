import { DashboardShell, adminNav } from "@/components/app-shell";
import { QrPrintCenterPage } from "@/components/value-features";
export default function Page() { return <DashboardShell title="QR-Druckcenter" subtitle="QR-Schilder und Objektcodes" nav={adminNav} active="/admin/qr-center"><QrPrintCenterPage /></DashboardShell>; }
