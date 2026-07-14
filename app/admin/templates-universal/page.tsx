import { DashboardShell, adminNav } from "@/components/app-shell";
import { UniversalTemplateBuilder } from "@/components/platform-suite";
export default function Page(){return <DashboardShell title="Prüfvorlagen-Builder" subtitle="Universelle Felder, Bedingungen, Grenzwerte und automatische Maßnahmen" nav={adminNav} active="/admin/templates-universal"><UniversalTemplateBuilder/></DashboardShell>}
