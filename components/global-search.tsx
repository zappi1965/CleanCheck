"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { customers, serviceObjects, seedLeads } from "@/lib/demo-data";
import { useDemoState } from "@/lib/demo-state";
import { Badge } from "./ui";

type SearchItem = {
  id: string;
  type: string;
  title: string;
  detail: string;
  href: string;
  tone?: "info" | "success" | "warning" | "danger" | "neutral";
};

function normalize(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function buildSearchIndex(state: ReturnType<typeof useDemoState>["state"]): SearchItem[] {
  const objectItems: SearchItem[] = serviceObjects.map((object) => ({
    id: `object-${object.id}`,
    type: "Objekt",
    title: object.name,
    detail: `${object.address} · ${object.type} · Score ${object.qualityScore}%`,
    href: `/admin/objects/${encodeURIComponent(object.id)}`,
    tone: object.qualityScore >= 90 ? "success" : "warning"
  }));

  const customerItems: SearchItem[] = customers.map((customer) => ({
    id: `customer-${customer.id}`,
    type: "Kunde",
    title: customer.name,
    detail: `${customer.contact} · ${customer.email} · ${customer.status}`,
    href: "/admin/customers",
    tone: customer.status === "aktiv" ? "success" : "warning"
  }));

  const defectItems: SearchItem[] = state.defects.map((defect) => ({
    id: `defect-${defect.id}`,
    type: "Mangel",
    title: defect.title,
    detail: `${defect.priority} · ${defect.status} · ${defect.description}`,
    href: "/admin/defects",
    tone: defect.priority === "Hoch" ? "danger" : defect.priority === "Mittel" ? "warning" : "neutral"
  }));

  const reportItems: SearchItem[] = state.reports.map((report) => ({
    id: `report-${report.id}`,
    type: "Bericht",
    title: report.id,
    detail: `${report.status} · Einsatz ${report.shiftId} · ${report.summary}`,
    href: `/api/reports/${encodeURIComponent(report.id)}/html`,
    tone: report.status.includes("Freigabe") ? "warning" : "success"
  }));

  const leadItems: SearchItem[] = seedLeads.map((lead) => ({
    id: `lead-${lead.id}`,
    type: "Lead",
    title: lead.company,
    detail: `${lead.industry} · ${lead.status} · ${lead.source ?? "Direkt"}`,
    href: "/admin/leads",
    tone: "info"
  }));

  const moduleItems: SearchItem[] = [
    ["Launch Room", "Gefuehrte Startzentrale fuer Pilot, Betrieb und Kundendemonstration", "/admin/launch-room", "success"],
    ["UX-Review", "Optik, Abstaende, Klickbarkeit und Ablaufklarheit pruefen", "/admin/ux-review", "info"],
    ["Release Notes", "Version, Changelog und Go-Live-Hinweise", "/admin/release-notes", "neutral"],
    ["Verbesserungsschleife", "Bekannte Restthemen und naechster sinnvoller Schritt", "/admin/continuous-improvement", "warning"],
    ["Tagesleitstand", "Heute offene Einsätze, Eskalationen und Schnellaktionen", "/admin/day", "warning"],
    ["Smart Setup", "Objekt, Checkliste und Testeinsatz erzeugen", "/admin/smart-setup", "info"],
    ["QR-Druckcenter", "QR-Schilder und Objektlinks drucken", "/admin/qr-center", "info"],
    ["Workflow Center", "Mangel → Aktion → Angebot und E2E-Prozess", "/admin/workflows", "success"],
    ["Technik & Betrieb", "Healthcheck, Idempotency, Jobs, Security, Observability", "/admin/technical-ops", "neutral"],
    ["Datenschutz-Center", "Retention, Export, Löschung, Subunternehmer", "/admin/privacy-center", "success"],
    ["Pläne & Limits", "Starter/Growth/Premium Grenzen vorbereiten", "/admin/plan-limits", "neutral"]
  ].map(([title, detail, href, tone]) => ({ id: `module-${href}`, type: "Modul", title, detail, href, tone: tone as SearchItem["tone"] }));

  return [...moduleItems, ...objectItems, ...customerItems, ...defectItems, ...reportItems, ...leadItems];
}

export function searchItems(index: SearchItem[], query: string, limit = 8) {
  const q = normalize(query.trim());
  if (!q) return index.slice(0, limit);
  return index
    .map((item) => {
      const haystack = normalize(`${item.type} ${item.title} ${item.detail}`);
      const score = haystack.includes(q) ? (normalize(item.title).includes(q) ? 4 : 2) : 0;
      return { item, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title))
    .slice(0, limit)
    .map((entry) => entry.item);
}

export function GlobalSearch({ compact = false }: { compact?: boolean }) {
  const { state } = useDemoState();
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const index = useMemo(() => buildSearchIndex(state), [state]);
  const results = useMemo(() => searchItems(index, query, compact ? 4 : 7), [index, query, compact]);

  return (
    <div className="relative min-w-0 flex-1 lg:max-w-xl">
      <label className="sr-only" htmlFor="global-search">Globale Suche</label>
      <input
        id="global-search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setTimeout(() => setFocused(false), 140)}
        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 pr-11 text-sm font-semibold text-slate-800 shadow-sm placeholder:text-slate-400"
        placeholder="Objekt, Kunde, Bericht, Mangel suchen …"
      />
      <Link href={`/admin/search?q=${encodeURIComponent(query)}`} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl bg-slate-950 px-3 py-2 text-xs font-bold text-white">
        Suchen
      </Link>
      {focused && (
        <div className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-50 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
          <div className="border-b border-slate-100 px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-400">Schnellzugriff</div>
          <div className="max-h-96 overflow-y-auto p-2">
            {results.length ? results.map((item) => (
              <Link key={item.id} href={item.href} className="block rounded-2xl p-3 transition hover:bg-slate-50">
                <div className="flex min-w-0 items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2"><Badge tone={item.tone || "neutral"}>{item.type}</Badge><p className="font-black text-slate-950">{item.title}</p></div>
                    <p className="mt-1 text-xs leading-5 text-slate-500">{item.detail}</p>
                  </div>
                  <span className="shrink-0 text-slate-300">→</span>
                </div>
              </Link>
            )) : <p className="p-4 text-sm font-semibold text-slate-500">Keine Treffer. Über die vollständige Suche können neue Begriffe geprüft werden.</p>}
          </div>
        </div>
      )}
    </div>
  );
}
