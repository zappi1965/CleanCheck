import { DashboardShell, adminNav } from "@/components/app-shell";
import { ModulePage } from "@/components/dashboard-widgets";
export default function Page() { return <DashboardShell title="Objekte" subtitle="Objekte, QR-Codes, Foto-Sichtbarkeit, GPS und Signaturpflicht." nav={adminNav} active="/admin/objects"><ModulePage title="Objekte" description="Objekte, QR-Codes, Foto-Sichtbarkeit, GPS und Signaturpflicht." /></DashboardShell>; }
