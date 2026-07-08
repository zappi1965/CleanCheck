import Link from "next/link";
import { appConfig } from "@/lib/config";
import { Badge } from "./ui";

type NavItem = { href: string; label: string; icon?: string };

export function DashboardShell({ title, subtitle, nav, children, active = "" }: { title: string; subtitle: string; nav: NavItem[]; children: React.ReactNode; active?: string }) {
  return (
    <div className="min-h-screen app-gradient">
      <aside className="fixed left-0 top-0 z-20 hidden h-screen w-72 border-r border-slate-200 bg-white/90 p-5 backdrop-blur lg:block">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-teal-500 text-lg font-black text-white">CC</div>
          <div>
            <p className="font-black text-slate-950">{appConfig.productName}</p>
            <p className="text-xs text-slate-500">Objektservice OS</p>
          </div>
        </Link>
        <nav className="mt-8 space-y-1">
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${active === item.href ? "bg-sky-50 text-sky-700" : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"}`}>
              <span>{item.icon || "•"}</span>{item.label}
            </Link>
          ))}
        </nav>
        <div className="absolute bottom-5 left-5 right-5 rounded-3xl border border-teal-100 bg-teal-50 p-4">
          <Badge tone="success">DSGVO-bewusst</Badge>
          <p className="mt-3 text-sm font-semibold text-slate-800">Transparenz ohne Dauertracking.</p>
          <p className="mt-1 text-xs leading-5 text-slate-500">GPS nur Check-in/Check-out, Rollenrechte und Audit-Log vorbereitet.</p>
        </div>
      </aside>
      <main className="lg:pl-72">
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 px-4 py-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-slate-950">{title}</h1>
              <p className="text-sm text-slate-500">{subtitle}</p>
            </div>
            <div className="flex items-center gap-3">
              <Badge tone="info">Demo-Modus</Badge>
              <Link href="/login" className="rounded-2xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white">Rolle wechseln</Link>
            </div>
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
  { href: "/admin/customers", label: "Kunden", icon: "◇" },
  { href: "/admin/objects", label: "Objekte", icon: "⌂" },
  { href: "/admin/checklists", label: "Checklisten", icon: "☑" },
  { href: "/admin/schedules", label: "Einsatzplanung", icon: "◷" },
  { href: "/admin/employees", label: "Mitarbeiter", icon: "◌" },
  { href: "/admin/defects", label: "Mängel", icon: "!" },
  { href: "/admin/reports", label: "Berichte", icon: "▤" },
  { href: "/admin/leads", label: "Leads", icon: "✉" },
  { href: "/admin/storage", label: "Speicher", icon: "▣" },
  { href: "/admin/escalations", label: "Eskalationen", icon: "▲" },
  { href: "/admin/audit-log", label: "Audit-Log", icon: "⌁" },
  { href: "/admin/billing", label: "Billing", icon: "€" },
  { href: "/admin/settings", label: "Einstellungen", icon: "⚙" }
];

export const customerNav: NavItem[] = [
  { href: "/customer", label: "Übersicht", icon: "▦" },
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
