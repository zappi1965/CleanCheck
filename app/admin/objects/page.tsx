import { DashboardShell, adminNav } from "@/components/app-shell";
import { AdminCrudByResource } from "@/components/admin-crud";
export default function Page() { return <DashboardShell title="Objekte" subtitle="Objekte, QR-Codes, Foto-Sichtbarkeit, GPS und Signaturpflicht." nav={adminNav} active="/admin/objects"><AdminCrudByResource resource="objects" /></DashboardShell>; }
