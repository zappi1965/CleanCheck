import { DashboardShell, adminNav } from "@/components/app-shell";
import { AdminCrudByResource } from "@/components/admin-crud";
export default function Page() { return <DashboardShell title="Kunden/Auftraggeber" subtitle="Auftraggeber, Objektzugriffe und Kundenstatus verwalten." nav={adminNav} active="/admin/customers"><AdminCrudByResource resource="customers" /></DashboardShell>; }
