import { DashboardShell, adminNav } from "@/components/app-shell";
import { AdvancedQrCenterPage } from "@/components/production-suite";
export default function Page() { return <DashboardShell title="QR Pro" subtitle="Objekt- und Raum-QRs mit Scan-Historie." nav={adminNav} active="/admin/qr-pro"><AdvancedQrCenterPage /></DashboardShell>; }
