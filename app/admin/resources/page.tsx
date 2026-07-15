import { DashboardShell, adminNav } from "@/components/app-shell";
import { ResourceRegistry } from "@/components/platform-suite";
export default function Page(){return <DashboardShell title="Ressourcenregister" subtitle="Standorte, Gebäude, Räume, Anlagen, Geräte, Fahrzeuge, Projekte und Messpunkte" nav={adminNav} active="/admin/resources"><ResourceRegistry/></DashboardShell>}
