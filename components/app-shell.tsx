"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { appConfig } from "@/lib/config";
import { Badge } from "./ui";
import { GlobalSearch } from "./global-search";
import { cleanCheckRelease } from "@/lib/release";

type NavItem = { href: string; label: string; icon?: string };

type NavGroup = { label: string; items: string[] };

const adminNavGroups: NavGroup[] = [
  { label: "Heute", items: ["/admin", "/admin/day", "/admin/attention", "/admin/search", "/admin/launch-room", "/admin/pilot", "/admin/feedback"] },
  { label: "Plattformkern", items: ["/admin/modules", "/admin/resources", "/admin/templates-universal", "/admin/actions-center", "/admin/workflows", "/admin/audit-trail"] },
  { label: "Einrichten", items: ["/admin/onboarding-wizard", "/admin/go-live", "/admin/smart-setup", "/admin/customers", "/admin/objects", "/admin/checklists", "/admin/checklist-builder", "/admin/employees", "/admin/employee-access", "/admin/qr-center", "/admin/qr-pro"] },
  { label: "Betrieb", items: ["/admin/schedules", "/admin/defects", "/admin/defect-offers", "/admin/reports", "/admin/report-templates", "/admin/materials", "/admin/escalations"] },
  { label: "Kunden & Vertrieb", items: ["/admin/leads", "/admin/white-label", "/admin/billing", "/admin/plan-limits", "/admin/branch-profiles", "/admin/recommendations"] },
  { label: "System & Compliance", items: ["/admin/live-mode", "/admin/readiness", "/admin/test-center", "/admin/ux-review", "/admin/release-notes", "/admin/continuous-improvement", "/admin/analytics", "/admin/technical-ops", "/admin/audit-log", "/admin/data-protection", "/admin/privacy-center", "/admin/security-matrix", "/admin/rules", "/admin/export-center", "/admin/integrations", "/admin/form-states", "/admin/storage", "/admin/settings"] }
];

function isItemActive(itemHref: string, pathname: string, fallback: string) {
  const current = pathname || fallback;
  if (itemHref === "/admin" || itemHref === "/customer" || itemHref === "/platform") return current === itemHref;
  return current === itemHref || current.startsWith(`${itemHref}/`);
}

function NavLink({ item, pathname, fallback, onNavigate }: { item: NavItem; pathname: string; fallback: string; onNavigate?: () => void }) {
  const selected = isItemActive(item.href, pathname, fallback);
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={selected ? "page" : undefined}
      className={`group flex min-w-0 items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold transition ${selected ? "bg-sky-50 text-sky-800 shadow-sm ring-1 ring-sky-100" : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"}`}
    >
      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-base transition ${selected ? "bg-sky-500 text-white" : "bg-slate-100 text-slate-500 group-hover:bg-white group-hover:text-sky-700 group-hover:shadow-sm"}`}>{item.icon || "•"}</span>
      <span className="min-w-0 truncate">{item.label}</span>
      {selected && <span className="ml-auto h-2 w-2 shrink-0 rounded-full bg-sky-500" />}
    </Link>
  );
}

function GroupedNav({ nav, pathname, fallback, onNavigate, query = "" }: { nav: NavItem[]; pathname: string; fallback: string; onNavigate?: () => void; query?: string }) {
  const normalizedQuery = query.trim().toLowerCase();
  const filteredNav = normalizedQuery ? nav.filter((item) => `${item.label} ${item.href}`.toLowerCase().includes(normalizedQuery)) : nav;
  const byHref = new Map(filteredNav.map((item) => [item.href, item]));
  const used = new Set<string>();

  if (normalizedQuery) {
    return <div className="space-y-1">{filteredNav.map((item) => <NavLink key={item.href} item={item} pathname={pathname} fallback={fallback} onNavigate={onNavigate} />)}</div>;
  }

  return (
    <div className="space-y-3">
      {adminNavGroups.map((group, index) => {
        const items = group.items.map((href) => byHref.get(href)).filter(Boolean) as NavItem[];
        if (!items.length) return null;
        items.forEach((item) => used.add(item.href));
        return (
          <details key={group.label} open={index < 2 || items.some((item) => isItemActive(item.href, pathname, fallback))} className="group rounded-3xl bg-white/55 ring-1 ring-slate-200/70 open:bg-white">
            <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-xs font-black uppercase tracking-[0.15em] text-slate-400 marker:hidden">
              {group.label}<span className="text-base transition group-open:rotate-180">⌄</span>
            </summary>
            <div className="space-y-1 px-2 pb-2">{items.map((item) => <NavLink key={item.href} item={item} pathname={pathname} fallback={fallback} onNavigate={onNavigate} />)}</div>
          </details>
        );
      })}
      {filteredNav.filter((item) => !used.has(item.href)).length > 0 && (
        <details className="group rounded-3xl bg-white/55 ring-1 ring-slate-200/70">
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-xs font-black uppercase tracking-[0.15em] text-slate-400 marker:hidden">Weitere Bereiche<span className="text-base transition group-open:rotate-180">⌄</span></summary>
          <div className="space-y-1 px-2 pb-2">{filteredNav.filter((item) => !used.has(item.href)).map((item) => <NavLink key={item.href} item={item} pathname={pathname} fallback={fallback} onNavigate={onNavigate} />)}</div>
        </details>
      )}
    </div>
  );
}

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-3 rounded-2xl focus-visible:ring-offset-slate-50">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-teal-500 text-lg font-black text-white shadow-lg shadow-sky-500/20">CC</div>
      <div className="min-w-0">
        <p className="truncate font-black text-slate-950">{appConfig.productName}</p>
        <p className="truncate text-xs text-slate-500">Proof & Compliance Platform</p>
      </div>
    </Link>
  );
}

function QuickActionDeck() {
  const actions = [
    { href: "/admin/day", label: "Heute", icon: "◷" },
    { href: "/admin/attention", label: "Risiken", icon: "!" },
    { href: "/admin/onboarding-wizard", label: "Einrichten", icon: "+" },
    { href: "/admin/modules", label: "Module", icon: "◫" }
  ];
  return <div className="mt-4 flex gap-2 overflow-x-auto pb-1">{actions.map((action) => <Link key={action.href} href={action.href} className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-white px-3 py-2 text-xs font-black text-slate-700 ring-1 ring-slate-200 transition hover:bg-sky-50 hover:text-sky-700"><span>{action.icon}</span>{action.label}</Link>)}</div>;
}

function MobileDrawer({ open, onClose, nav, pathname, fallback }: { open: boolean; onClose: () => void; nav: NavItem[]; pathname: string; fallback: string }) {
  const [query, setQuery] = useState("");
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [open]);

  return (
    <div className={`fixed inset-0 z-50 xl:hidden ${open ? "pointer-events-auto" : "pointer-events-none"}`} aria-hidden={!open}>
      <button aria-label="Navigation schließen" onClick={onClose} className={`absolute inset-0 bg-slate-950/40 backdrop-blur-sm transition-opacity ${open ? "opacity-100" : "opacity-0"}`} />
      <aside className={`absolute inset-y-0 left-0 flex w-[min(92vw,25rem)] flex-col bg-slate-50 p-4 shadow-2xl transition-transform duration-300 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between gap-4 px-1 py-1">
          <Brand />
          <button onClick={onClose} aria-label="Menü schließen" className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-xl text-slate-600 ring-1 ring-slate-200">×</button>
        </div>
        <label className="relative mt-5 block">
          <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-slate-400">⌕</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-10 pr-10 text-sm font-semibold" placeholder="Navigation durchsuchen" />
          {query && <button onClick={() => setQuery("")} aria-label="Suche löschen" className="absolute inset-y-0 right-2 my-auto grid h-8 w-8 place-items-center rounded-xl text-slate-400 hover:bg-slate-100">×</button>}
        </label>
        <nav className="mt-4 min-h-0 flex-1 overflow-y-auto pb-6 pr-1">
          {nav === adminNav ? <GroupedNav nav={nav} pathname={pathname} fallback={fallback} onNavigate={onClose} query={query} /> : <div className="space-y-1">{nav.filter((item) => item.label.toLowerCase().includes(query.toLowerCase())).map((item) => <NavLink key={item.href} item={item} pathname={pathname} fallback={fallback} onNavigate={onClose} />)}</div>}
        </nav>
        <div className="rounded-3xl border border-teal-100 bg-teal-50 p-4">
          <div className="flex items-center justify-between gap-3"><Badge tone="success">Online</Badge><span className="text-xs font-bold text-teal-800">{cleanCheckRelease.buildLabel}</span></div>
          <p className="mt-2 text-xs leading-5 text-teal-900">Rollenbasierte Zugriffe, zeitgestempelte Nachweise und nachvollziehbarer Aktivitätsverlauf.</p>
        </div>
      </aside>
    </div>
  );
}

function MobileBottomNav({ nav, pathname, fallback, onMore }: { nav: NavItem[]; pathname: string; fallback: string; onMore: () => void }) {
  const preferred = nav === adminNav
    ? ["/admin", "/admin/day", "/admin/attention", "/admin/actions-center"]
    : nav.slice(0, 4).map((item) => item.href);
  const items = preferred.map((href) => nav.find((item) => item.href === href)).filter(Boolean) as NavItem[];
  return (
    <nav aria-label="Mobile Hauptnavigation" className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/80 bg-white/95 px-2 pt-2 shadow-[0_-10px_30px_rgba(15,23,42,.08)] backdrop-blur-xl xl:hidden" style={{ paddingBottom: "max(.5rem, env(safe-area-inset-bottom))" }}>
      <div className="mx-auto grid max-w-xl grid-cols-5 gap-1">
        {items.map((item) => {
          const selected = isItemActive(item.href, pathname, fallback);
          return <Link key={item.href} href={item.href} aria-current={selected ? "page" : undefined} className={`flex min-h-14 flex-col items-center justify-center rounded-2xl px-1 text-[10px] font-bold transition ${selected ? "bg-sky-50 text-sky-700" : "text-slate-500"}`}><span className="text-lg leading-none">{item.icon || "•"}</span><span className="mt-1 max-w-full truncate">{item.label}</span></Link>;
        })}
        <button onClick={onMore} className="flex min-h-14 flex-col items-center justify-center rounded-2xl px-1 text-[10px] font-bold text-slate-500"><span className="text-lg leading-none">•••</span><span className="mt-1">Mehr</span></button>
      </div>
    </nav>
  );
}

type ToastItem = { id: string; tone: "success" | "warning" | "danger" | "info"; message: string };

function ToastHost() {
  const [items, setItems] = useState<ToastItem[]>([]);
  useEffect(() => {
    function show(event: Event) {
      const detail = (event as CustomEvent<{ tone?: ToastItem["tone"]; message?: string }>).detail || {};
      if (!detail.message) return;
      const item: ToastItem = { id: crypto.randomUUID(), tone: detail.tone || "info", message: detail.message.slice(0, 500) };
      setItems((current) => [...current.slice(-2), item]);
      window.setTimeout(() => setItems((current) => current.filter((entry) => entry.id !== item.id)), 5000);
    }
    window.addEventListener("cleancheck-toast", show as EventListener);
    return () => window.removeEventListener("cleancheck-toast", show as EventListener);
  }, []);
  const tones = { success: "border-emerald-200 bg-emerald-50 text-emerald-950", warning: "border-amber-200 bg-amber-50 text-amber-950", danger: "border-rose-200 bg-rose-50 text-rose-950", info: "border-sky-200 bg-sky-50 text-sky-950" };
  return <div aria-live="polite" aria-atomic="false" className="pointer-events-none fixed inset-x-4 top-4 z-[120] flex flex-col items-end gap-2 sm:left-auto sm:w-[26rem]">{items.map((item) => <div key={item.id} className={`pointer-events-auto flex w-full items-start gap-3 rounded-2xl border p-4 text-sm font-semibold shadow-xl ${tones[item.tone]}`}><span className="mt-0.5">{item.tone === "success" ? "✓" : item.tone === "danger" ? "!" : "i"}</span><span className="min-w-0 flex-1 leading-6">{item.message}</span><button type="button" onClick={() => setItems((current) => current.filter((entry) => entry.id !== item.id))} aria-label="Hinweis schließen" className="grid h-8 w-8 shrink-0 place-items-center rounded-xl hover:bg-white/60">×</button></div>)}</div>;
}

function ConnectivityBadge() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update); };
  }, []);
  return <Badge tone={online ? "success" : "warning"}>{online ? "Online" : "Offline"}</Badge>;
}

export function DashboardShell({ title, subtitle, nav, children, active = "" }: { title: string; subtitle: string; nav: NavItem[]; children: React.ReactNode; active?: string }) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const currentItem = useMemo(() => nav.find((item) => isItemActive(item.href, pathname, active)), [nav, pathname, active]);

  useEffect(() => setDrawerOpen(false), [pathname]);

  return (
    <div className="min-h-screen app-gradient">
      <ToastHost />
      <a href="#main-content" className="sr-only z-[100] rounded-xl bg-slate-950 px-4 py-3 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Zum Inhalt springen</a>
      <aside className="fixed left-0 top-0 z-20 hidden h-screen w-72 flex-col border-r border-slate-200/80 bg-white/88 p-5 backdrop-blur-xl xl:flex">
        <div className="shrink-0">
          <Brand />
          <div className="mt-6 rounded-3xl bg-gradient-to-br from-slate-950 to-slate-800 p-4 text-white shadow-lg shadow-slate-950/10">
            <div className="flex items-center justify-between gap-3"><Badge tone="success">Pilot bereit</Badge><span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_14px_rgba(52,211,153,.8)]" /></div>
            <p className="mt-3 text-sm font-bold">Sauberer Kernprozess</p>
            <p className="mt-1 text-xs leading-5 text-slate-300">Prüfen → Mangel → Maßnahme → Nachkontrolle → Bericht</p>
          </div>
        </div>
        <nav className="mt-5 min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
          {nav === adminNav ? <GroupedNav nav={nav} pathname={pathname} fallback={active} /> : <div className="space-y-1">{nav.map((item) => <NavLink key={item.href} item={item} pathname={pathname} fallback={active} />)}</div>}
        </nav>
        <div className="mt-5 shrink-0 rounded-3xl border border-teal-100 bg-teal-50 p-4">
          <div className="flex items-center justify-between gap-2"><Badge tone="success">Datensparsam</Badge><span className="text-[11px] font-black uppercase tracking-[.12em] text-teal-700">{cleanCheckRelease.stage}</span></div>
          <p className="mt-3 text-sm font-semibold text-slate-800">Transparenz ohne Dauertracking.</p>
          <p className="mt-1 text-xs leading-5 text-slate-500">GPS nur ereignisbezogen, Rollenrechte und unveränderbare Berichtssnapshots vorbereitet.</p>
        </div>
      </aside>

      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} nav={nav} pathname={pathname} fallback={active} />

      <main className="pb-24 xl:pb-0 xl:pl-72">
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/88 px-4 py-3 backdrop-blur-xl sm:px-6 lg:px-8 lg:py-4">
          <div className="flex items-center gap-3 xl:hidden">
            <button onClick={() => setDrawerOpen(true)} aria-label="Navigation öffnen" className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-xl text-slate-700 ring-1 ring-slate-200 shadow-sm">☰</button>
            <div className="min-w-0 flex-1"><p className="truncate text-xs font-bold uppercase tracking-[.14em] text-sky-600">{currentItem?.label || "CleanCheck"}</p><p className="truncate text-lg font-black text-slate-950">{title}</p></div>
            <Link href="/admin/search" aria-label="Suche öffnen" className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-xl text-slate-600 ring-1 ring-slate-200">⌕</Link>
          </div>

          <div className="hidden gap-5 xl:flex xl:items-start xl:justify-between">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-600">CleanCheck Platform</p>
              <h1 className="mt-1 text-2xl font-black text-slate-950">{title}</h1>
              <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
              {nav === adminNav && <QuickActionDeck />}
            </div>
            <div className="flex w-[36rem] min-w-0 flex-col gap-3">
              <GlobalSearch compact />
              <div className="flex flex-wrap items-center justify-end gap-2">
                <ConnectivityBadge />
                <Badge tone="info">{cleanCheckRelease.stage}</Badge>
                <Link href="/admin/feedback" className="rounded-2xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 ring-1 ring-slate-200 hover:bg-slate-50">Feedback</Link>
                <Link href="/login" className="rounded-2xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-slate-950/10 hover:bg-slate-800">Rolle wechseln</Link>
              </div>
            </div>
          </div>
          <div className="mt-3 xl:hidden"><p className="line-clamp-2 text-sm leading-5 text-slate-500">{subtitle}</p>{nav === adminNav && <QuickActionDeck />}</div>
        </header>
        <div id="main-content" className="mx-auto w-full max-w-[1700px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8">{children}</div>
      </main>
      <MobileBottomNav nav={nav} pathname={pathname} fallback={active} onMore={() => setDrawerOpen(true)} />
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
  { href: "/admin/modules", label: "Modulverwaltung", icon: "◫" },
  { href: "/admin/resources", label: "Ressourcenregister", icon: "⌘" },
  { href: "/admin/templates-universal", label: "Prüfvorlagen-Builder", icon: "▣" },
  { href: "/admin/actions-center", label: "Maßnahmenmanagement", icon: "⇄" },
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
  { href: "/admin/analytics", label: "Analytics & Heatmap", icon: "◍" },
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
  { href: "/platform/analytics", label: "Analytics", icon: "◍" },
  { href: "/platform/leads", label: "Leads", icon: "↗" },
  { href: "/platform/audit-log", label: "Audit-Log", icon: "⌁" },
  { href: "/platform/settings", label: "System", icon: "⚙" }
];
