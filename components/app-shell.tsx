import Link from "next/link";
import { appConfig } from "@/lib/config";
import { Badge } from "./ui";

type NavItem = { href: string; label: string; icon?: string };

export function DashboardShell({ title, subtitle, nav, children, active = "" }: { title: string; subtitle: string; nav: NavItem[]; children: React.ReactNode; active?: string }) {
  return (
    <div className="min-h-screen app-gradient">
      <aside className="fixed left-0 top-0 z-20 hidden h-screen w-72 border-r border-slate-200/80 bg-white/90 p-5 backdrop-blur xl:block">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-teal-500 text-lg font-black text-white shadow-lg shadow-sky-500/20">CC</div>
          <div>
            <p className="font-black text-slate-950">{appConfig.productName}</p>
            <p className="text-xs text-slate-500">Objektservice OS</p>
          </div>
        </Link>
        <div className="mt-6 rounded-3xl bg-slate-50 p-4 ring-1 ring-slate-200/80">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-900">Produktiv bereit</p>
              <p className="text-xs text-slate-500">Rollen, Nachweise, Berichte</p>
            </div>
            <Badge tone="success">Pilot</Badge>
          </div>
        </div>
        <nav className="mt-6 space-y-1 overflow-y-auto pb-28">
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${active === item.href ? "bg-sky-50 text-sky-700 shadow-sm" : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"}`}>
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-slate-100 text-base">{item.icon || "•"}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="absolute bottom-5 left-5 right-5 rounded-3xl border border-teal-100 bg-teal-50 p-4">
          <Badge tone="success">DSGVO-bewusst</Badge>
          <p className="mt-3 text-sm font-semibold text-slate-800">Transparenz ohne Dauertracking.</p>
          <p className="mt-1 text-xs leading-5 text-slate-500">GPS nur Check-in/Check-out, Rollenrechte, Report-Snapshots und Audit-Log vorbereitet.</p>
        </div>
      </aside>
      <main className="xl:pl-72">
        <header className="sticky top-0 z-10 border-b border-slate-200/80 bg-white/80 px-4 py-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-600">CleanCheck</p>
              <h1 className="mt-1 text-2xl font-black text-slate-950">{title}</h1>
              <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Badge tone="info">Demo-Modus</Badge>
              <Badge tone="neutral">UI Polish</Badge>
              <Link href="/login" className="rounded-2xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-slate-950/10">Rolle wechseln</Link>
            </div>
          </div>
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1 xl:hidden">
            {nav.slice(0, 10).map((item) => (
              <Link key={item.href} href={item.href} className={`whitespace-nowrap rounded-2xl px-4 py-2 text-sm font-semibold ${active === item.href ? "bg-sky-500 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}>
                {item.label}
              </Link>
            ))}
          </div>
        </header>
        <div className="px-4 py-8 sm:px-6 lg:px-8">{children}</div>
      </main>
    </div>
  );
}

export const adminNav: NavItem[] = [
  { href: "/admin", label: "Übersicht", icon: "▦" },
  { href: "/admin/onboarding", label: "Onboarding", icon: "◎" },
  { href: "/admin/smart-setup", label: "Smart Setup", icon: "✦" },
  { href: "/admin/attention", label: "Aufmerksamkeit", icon: "◉" },
  { href: "/admin/customers", label: "Kunden", icon: "◇" },
  { href: "/admin/objects", label: "Objekte", icon: "⌂" },
  { href: "/admin/checklists", label: "Checklisten", icon: "☑" },
  { href: "/admin/schedules", label: "Einsatzplanung", icon: "◷" },
  { href: "/admin/employees", label: "Mitarbeiter", icon: "◌" },
  { href: "/admin/defects", label: "Mängel", icon: "!" },
  { href: "/admin/reports", label: "Berichte", icon: "▤" },
  { href: "/admin/leads", label: "Leads", icon: "✉" },
  { href: "/admin/storage", label: "Speicher", icon: "▣" },
  { href: "/admin/qr-center", label: "QR-Druckcenter", icon: "▥" },
  { href: "/admin/recommendations", label: "Empfehlungen", icon: "↗" },
  { href: "/admin/branch-profiles", label: "Branchenprofile", icon: "⌘" },
  { href: "/admin/escalations", label: "Eskalationen", icon: "▲" },
  { href: "/admin/audit-log", label: "Audit-Log", icon: "⌁" },
  { href: "/admin/billing", label: "Billing", icon: "€" },
  { href: "/admin/readiness", label: "Produktionsreife", icon: "✓" },
  { href: "/admin/test-center", label: "Test-Center", icon: "▧" },
  { href: "/admin/data-protection", label: "Datenschutz", icon: "◍" },
  { href: "/admin/security-matrix", label: "Sicherheit", icon: "🔒" },
  { href: "/admin/rules", label: "Nachweisregeln", icon: "☑" },
  { href: "/admin/export-center", label: "Export-Center", icon: "⇩" },
  { href: "/admin/integrations", label: "Integrationen", icon: "⛓" },
  { href: "/admin/settings", label: "Einstellungen", icon: "⚙" }
];

export const customerNav: NavItem[] = [
  { href: "/customer", label: "Übersicht", icon: "▦" },
  { href: "/customer/actions", label: "Offene Aktionen", icon: "◉" },
  { href: "/customer/objects", label: "Objekte", icon: "⌂" },
  { href: "/customer/shifts", label: "Einsätze", icon: "◷" },
  { href: "/customer/defects", label: "Mängel", icon: "!" },
  { href: "/customer/reports", label: "Berichte", icon: "▤" },
  { href: "/customer/messages", label: "Nachrichten", icon: "✉" },
  { href: "/customer/settings", label: "Einstellungen", icon: "⚙" }
];

export const platformNav: NavItem[] = [
  { href: "/platform", label: "Übersicht", icon: "▦" },
  { href: "/platform/organizations", label: "Mandanten", icon: "◇" },
  { href: "/platform/users", label: "Nutzer", icon: "◌" },
  { href: "/platform/plans", label: "Pläne", icon: "€" },
  { href: "/platform/support", label: "Support", icon: "✉" },
  { href: "/platform/leads", label: "Leads", icon: "↗" },
  { href: "/platform/audit-log", label: "Audit-Log", icon: "⌁" },
  { href: "/platform/settings", label: "System", icon: "⚙" }
];
