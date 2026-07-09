import Link from "next/link";
import { appConfig } from "@/lib/config";
import { Badge } from "./ui";
import { GlobalSearch } from "./global-search";
import { cleanCheckRelease } from "@/lib/release";

type NavItem = { href: string; label: string; icon?: string };

const adminNavGroups = [
  { label: "Heute", items: ["/admin", "/admin/launch-room", "/admin/day", "/admin/search", "/admin/pilot", "/admin/feedback"] },
  { label: "Einrichten", items: ["/admin/onboarding-wizard", "/admin/go-live", "/admin/smart-setup", "/admin/customers", "/admin/objects", "/admin/checklists", "/admin/checklist-builder", "/admin/employees", "/admin/employee-access", "/admin/qr-center", "/admin/qr-pro"] },
  { label: "Betrieb", items: ["/admin/attention", "/admin/schedules", "/admin/defects", "/admin/defect-offers", "/admin/reports", "/admin/report-templates", "/admin/materials", "/admin/workflows", "/admin/escalations"] },
  { label: "Kunden & Vertrieb", items: ["/admin/leads", "/admin/white-label", "/admin/billing", "/admin/plan-limits", "/admin/branch-profiles", "/admin/recommendations"] },
  { label: "System & Compliance", items: ["/admin/live-mode", "/admin/readiness", "/admin/test-center", "/admin/ux-review", "/admin/release-notes", "/admin/continuous-improvement", "/admin/technical-ops", "/admin/audit-log", "/admin/audit-trail", "/admin/data-protection", "/admin/privacy-center", "/admin/security-matrix", "/admin/rules", "/admin/export-center", "/admin/integrations", "/admin/form-states", "/admin/storage", "/admin/settings"] }
];

function NavLink({ item, active }: { item: NavItem; active: string }) {
  return (
    <Link key={item.href} href={item.href} className={`flex min-w-0 items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${active === item.href ? "bg-sky-50 text-sky-700 shadow-sm" : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"}`}>
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-slate-100 text-base">{item.icon || "•"}</span>
      <span className="min-w-0 truncate">{item.label}</span>
    </Link>
  );
}

function GroupedNav({ nav, active }: { nav: NavItem[]; active: string }) {
  const byHref = new Map(nav.map((item) => [item.href, item]));
  const used = new Set<string>();
  return (
    <div className="space-y-3">
      {adminNavGroups.map((group, index) => {
        const items = group.items.map((href) => byHref.get(href)).filter(Boolean) as NavItem[];
        items.forEach((item) => used.add(item.href));
        return (
          <details key={group.label} open={index < 2 || items.some((item) => item.href === active)} className="rounded-3xl bg-white/45 ring-1 ring-slate-200/70">
            <summary className="cursor-pointer list-none px-4 py-3 text-xs font-black uppercase tracking-[0.16em] text-slate-400 marker:hidden">{group.label}</summary>
            <div className="space-y-1 px-2 pb-2">{items.map((item) => <NavLink key={item.href} item={item} active={active} />)}</div>
          </details>
        );
      })}
      {nav.filter((item) => !used.has(item.href)).length > 0 && <details className="rounded-3xl bg-white/45 ring-1 ring-slate-200/70"><summary className="cursor-pointer list-none px-4 py-3 text-xs font-black uppercase tracking-[0.16em] text-slate-400">Weitere Module</summary><div className="space-y-1 px-2 pb-2">{nav.filter((item) => !used.has(item.href)).map((item) => <NavLink key={item.href} item={item} active={active} />)}</div></details>}
    </div>
  );
}

function QuickActionDeck() {
  const actions = [
    { href: "/admin/launch-room", label: "Launch Room" },
    { href: "/admin/day", label: "Heute" },
    { href: "/admin/onboarding-wizard", label: "Einrichten" },
    { href: "/admin/feedback", label: "Feedback" }
  ];
  return <div className="mt-4 flex flex-wrap gap-2">{actions.map((action) => <Link key={action.href} href={action.href} className="rounded-2xl bg-white px-3 py-2 text-xs font-black text-slate-700 ring-1 ring-slate-200 transition hover:bg-sky-50 hover:text-sky-700">{action.label}</Link>)}</div>;
}

export function DashboardShell({ title, subtitle, nav, children, active = "" }: { title: string; subtitle: string; nav: NavItem[]; children: React.ReactNode; active?: string }) {
  return (
    <div className="min-h-screen app-gradient">
      <aside className="fixed left-0 top-0 z-20 hidden h-screen w-72 flex-col border-r border-slate-200/80 bg-white/90 p-5 backdrop-blur xl:flex">
        <div className="shrink-0">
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
        </div>
        <nav className="mt-5 min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
          {nav === adminNav ? <GroupedNav nav={nav} active={active} /> : nav.map((item) => <NavLink key={item.href} item={item} active={active} />)}
        </nav>
        <div className="mt-5 shrink-0 rounded-3xl border border-teal-100 bg-teal-50 p-4">
          <Badge tone="success">DSGVO-bewusst</Badge>
          <p className="mt-3 text-sm font-semibold text-slate-800">Transparenz ohne Dauertracking.</p>
          <p className="mt-1 text-xs leading-5 text-slate-500">GPS nur Check-in/Check-out, Rollenrechte, Report-Snapshots und Audit-Log vorbereitet.</p>
          <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.16em] text-teal-700">{cleanCheckRelease.buildLabel}</p>
        </div>
      </aside>
      <main className="xl:pl-72">
        <header className="sticky top-0 z-10 border-b border-slate-200/80 bg-white/80 px-4 py-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-600">CleanCheck</p>
              <h1 className="mt-1 text-2xl font-black text-slate-950">{title}</h1>
              <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
              {nav === adminNav && <QuickActionDeck />}
            </div>
            <div className="flex min-w-0 flex-col gap-3 lg:w-[34rem]">
              <GlobalSearch compact />
              <div className="flex flex-wrap items-center justify-end gap-3">
                <Badge tone="info">Pilot-Modus</Badge>
                <Badge tone="success">{cleanCheckRelease.stage}</Badge>
                <Link href="/admin/feedback" className="rounded-2xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 ring-1 ring-slate-200">Feedback</Link>
                <Link href="/login" className="rounded-2xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-slate-950/10">Rolle wechseln</Link>
              </div>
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
  { href: "/admin/day", label: "Tagesleitstand", icon: "◷" },
  { href: "/admin/launch-room", label: "Launch Room", icon: "▶" },
  { href: "/admin/search", label: "Globale Suche", icon: "⌕" },
  { href: "/admin/onboarding", label: "Onboarding", icon: "◎" },
  { href: "/admin/onboarding-wizard", label: "Einrichtungs-Wizard", icon: "➜" },
  { href: "/admin/pilot", label: "Pilotmodus", icon: "◍" },
  { href: "/admin/go-live", label: "Go-Live Assistent", icon: "▶" },
  { href: "/admin/live-mode", label: "Live-Modus", icon: "●" },
  { href: "/admin/smart-setup", label: "Smart Setup", icon: "✦" },
  { href: "/admin/attention", label: "Aufmerksamkeit", icon: "◉" },
  { href: "/admin/customers", label: "Kunden", icon: "◇" },
  { href: "/admin/objects", label: "Objekte", icon: "⌂" },
  { href: "/admin/checklists", label: "Checklisten", icon: "☑" },
  { href: "/admin/checklist-builder", label: "Checklist-Builder", icon: "▣" },
  { href: "/admin/schedules", label: "Einsatzplanung", icon: "◷" },
  { href: "/admin/employees", label: "Mitarbeiter", icon: "◌" },
  { href: "/admin/employee-access", label: "Zugriffe", icon: "◔" },
  { href: "/admin/defects", label: "Mängel", icon: "!" },
  { href: "/admin/defect-offers", label: "Mangel → Angebot", icon: "€" },
  { href: "/admin/reports", label: "Berichte", icon: "▤" },
  { href: "/admin/report-templates", label: "Report-Templates", icon: "▥" },
  { href: "/admin/leads", label: "Leads", icon: "✉" },
  { href: "/admin/storage", label: "Speicher", icon: "▣" },
  { href: "/admin/materials", label: "Material", icon: "▨" },
  { href: "/admin/qr-center", label: "QR-Druckcenter", icon: "▥" },
  { href: "/admin/qr-pro", label: "QR Pro", icon: "▦" },
  { href: "/admin/recommendations", label: "Empfehlungen", icon: "↗" },
  { href: "/admin/branch-profiles", label: "Branchenprofile", icon: "⌘" },
  { href: "/admin/escalations", label: "Eskalationen", icon: "▲" },
  { href: "/admin/workflows", label: "Workflows", icon: "⇄" },
  { href: "/admin/technical-ops", label: "Technik & Betrieb", icon: "◈" },
  { href: "/admin/audit-log", label: "Audit-Log", icon: "⌁" },
  { href: "/admin/audit-trail", label: "Audit-Trail", icon: "⌬" },
  { href: "/admin/billing", label: "Billing", icon: "€" },
  { href: "/admin/readiness", label: "Produktionsreife", icon: "✓" },
  { href: "/admin/test-center", label: "Test-Center", icon: "▧" },
  { href: "/admin/data-protection", label: "Datenschutz", icon: "◍" },
  { href: "/admin/privacy-center", label: "DSGVO-Center", icon: "◌" },
  { href: "/admin/plan-limits", label: "Pläne & Limits", icon: "⇥" },
  { href: "/admin/security-matrix", label: "Sicherheit", icon: "🔒" },
  { href: "/admin/rules", label: "Nachweisregeln", icon: "☑" },
  { href: "/admin/export-center", label: "Export-Center", icon: "⇩" },
  { href: "/admin/integrations", label: "Integrationen", icon: "⛓" },
  { href: "/admin/white-label", label: "White-Label", icon: "◆" },
  { href: "/admin/form-states", label: "Formularzustände", icon: "▤" },
  { href: "/admin/ux-review", label: "UX-Review", icon: "◌" },
  { href: "/admin/release-notes", label: "Release Notes", icon: "ⓘ" },
  { href: "/admin/continuous-improvement", label: "Verbesserungsschleife", icon: "∞" },
  { href: "/admin/settings", label: "Einstellungen", icon: "⚙" }
];

export const customerNav: NavItem[] = [
  { href: "/customer", label: "Übersicht", icon: "▦" },
  { href: "/customer/actions", label: "Offene Aktionen", icon: "◉" },
  { href: "/customer/monthly", label: "Monatsübersicht", icon: "▤" },
  { href: "/customer/objects", label: "Objekte", icon: "⌂" },
  { href: "/customer/shifts", label: "Einsätze", icon: "◷" },
  { href: "/customer/defects", label: "Mängel", icon: "!" },
  { href: "/customer/reports", label: "Berichte", icon: "▤" },
  { href: "/customer/messages", label: "Nachrichten", icon: "✉" },
  { href: "/customer/feedback", label: "Feedback", icon: "☞" },
  { href: "/customer/settings", label: "Einstellungen", icon: "⚙" }
];

export const platformNav: NavItem[] = [
  { href: "/platform", label: "Übersicht", icon: "▦" },
  { href: "/platform/cockpit", label: "Cockpit", icon: "◈" },
  { href: "/platform/organizations", label: "Mandanten", icon: "◇" },
  { href: "/platform/users", label: "Nutzer", icon: "◌" },
  { href: "/platform/plans", label: "Pläne", icon: "€" },
  { href: "/platform/support", label: "Support", icon: "✉" },
  { href: "/platform/leads", label: "Leads", icon: "↗" },
  { href: "/platform/audit-log", label: "Audit-Log", icon: "⌁" },
  { href: "/platform/settings", label: "System", icon: "⚙" }
];
