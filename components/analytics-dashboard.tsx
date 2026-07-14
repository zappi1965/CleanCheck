"use client";

import { useEffect, useMemo, useState } from "react";
import { Badge, ButtonLink, Card, EmptyState, KpiCard, PageHeader, ProgressBar } from "./ui";
import type { AnalyticsSummary, HeatmapPoint } from "@/lib/analytics";

type SummaryResponse = { ok: true; summary: AnalyticsSummary; sampleSize: number };
type HeatmapResponse = { ok: true; points: HeatmapPoint[] };

const routes = ["/", "/admin/day", "/admin/pilot", "/admin/objects", "/employee", "/customer/monthly"];

function formatStep(step: string) {
  return step.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function HeatmapPreview({ points }: { points: HeatmapPoint[] }) {
  const max = Math.max(1, ...points.map((point) => point.clicks));
  return (
    <div className="relative h-[26rem] overflow-hidden rounded-[2rem] border border-slate-200 bg-gradient-to-br from-slate-950 via-slate-900 to-sky-950 shadow-inner">
      <div className="absolute left-6 top-6 rounded-2xl bg-white/10 px-3 py-2 text-xs font-black uppercase tracking-[0.18em] text-white/70">Aggregierte Klick-Heatmap</div>
      <div className="absolute inset-x-8 top-20 h-14 rounded-2xl bg-white/10" />
      <div className="absolute left-8 top-40 h-48 w-48 rounded-3xl bg-white/10" />
      <div className="absolute right-8 top-40 h-48 w-64 rounded-3xl bg-white/10" />
      <div className="absolute bottom-8 left-8 right-8 h-20 rounded-3xl bg-white/10" />
      {points.slice(0, 30).map((point, index) => {
        const left = Math.min(92, Math.max(6, (point.x % 1200) / 12));
        const top = Math.min(88, Math.max(12, (point.y % 800) / 8));
        const size = 18 + (point.clicks / max) * 46;
        return <span key={`${point.route}-${point.x}-${point.y}-${index}`} className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-300/35 ring-2 ring-cyan-100/50 blur-[0.2px]" style={{ left: `${left}%`, top: `${top}%`, width: size, height: size }} title={`${point.clicks} Klicks auf ${point.route}`} />;
      })}
      <div className="absolute bottom-5 right-5 rounded-2xl bg-white/90 px-4 py-3 text-xs font-semibold text-slate-700 shadow-lg">Keine Session-Replays · keine Formularinhalte · nur aggregiert</div>
    </div>
  );
}

export function AnalyticsDashboard({ platform = false }: { platform?: boolean }) {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [sampleSize, setSampleSize] = useState(0);
  const [heatmapRoute, setHeatmapRoute] = useState("/admin/day");
  const [points, setPoints] = useState<HeatmapPoint[]>([]);
  const [status, setStatus] = useState("Lade Produktanalyse …");

  useEffect(() => {
    fetch("/api/analytics/summary", { cache: "no-store" })
      .then((response) => response.json() as Promise<SummaryResponse>)
      .then((payload) => {
        setSummary(payload.summary);
        setSampleSize(payload.sampleSize);
        setStatus("Analyse geladen");
      })
      .catch(() => setStatus("Analyse konnte nicht geladen werden."));
  }, []);

  useEffect(() => {
    fetch(`/api/analytics/heatmap?route=${encodeURIComponent(heatmapRoute)}`, { cache: "no-store" })
      .then((response) => response.json() as Promise<HeatmapResponse>)
      .then((payload) => setPoints(payload.points))
      .catch(() => setPoints([]));
  }, [heatmapRoute]);

  const topPage = useMemo(() => summary?.pageViews[0], [summary]);
  const topButton = useMemo(() => summary?.buttonClicks[0], [summary]);

  if (!summary) {
    return <EmptyState title="Produktanalyse wird vorbereitet" text={status} action={<ButtonLink href="/admin/privacy-center" variant="secondary">Datenschutz-Center öffnen</ButtonLink>} />;
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={platform ? "Plattformanalyse" : "Produktanalyse"}
        title="Analytics & Heatmap"
        subtitle="DSGVO-schonende First-Party-Analyse für Seitenzeit, Klicks, Scrolltiefe, Workflow-Funnel und ungenutzte Funktionen."
        action={<Badge tone="success">{sampleSize} Events · First Party</Badge>}
      />

      <div className="grid gap-4 md:grid-cols-4">
        <KpiCard label="Top-Seite" value={topPage?.route || "—"} detail={`${topPage?.views || 0} Aufrufe · Ø ${topPage?.avgDurationSeconds || 0}s`} />
        <KpiCard label="Top-Button" value={topButton?.label || "—"} detail={`${topButton?.clicks || 0} Klicks`} tone="success" />
        <KpiCard label="Heatmap-Routen" value={String(summary.heatmapRoutes.length)} detail="mit aggregierten Klickpunkten" tone="info" />
        <KpiCard label="Datenschutz" value="Datenarm" detail="kein Replay, keine Inhalte" tone="success" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <Card>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-black text-slate-950">Heatmap</h2>
              <p className="mt-1 text-sm text-slate-500">Klickpunkte werden gerundet und nur aggregiert angezeigt.</p>
            </div>
            <select value={heatmapRoute} onChange={(event) => setHeatmapRoute(event.target.value)} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700">
              {routes.map((route) => <option key={route} value={route}>{route}</option>)}
            </select>
          </div>
          <HeatmapPreview points={points} />
        </Card>

        <Card>
          <h2 className="text-xl font-black text-slate-950">Workflow-Funnel</h2>
          <p className="mt-1 text-sm text-slate-500">Zeigt, wo Pilotkunden in der Einrichtung oder Nutzung hängen bleiben.</p>
          <div className="mt-5 space-y-4">
            {summary.workflowFunnel.map((step) => (
              <div key={step.step} className="rounded-3xl bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-black text-slate-800">{formatStep(step.step)}</p>
                  <Badge tone={step.conversionFromPrevious >= 70 ? "success" : step.conversionFromPrevious >= 35 ? "warning" : "danger"}>{step.conversionFromPrevious}%</Badge>
                </div>
                <p className="mt-1 text-xs text-slate-500">{step.events} Ereignisse</p>
                <div className="mt-3"><ProgressBar value={step.conversionFromPrevious} /></div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="text-xl font-black text-slate-950">Meistbesuchte Seiten</h2>
          <div className="mt-4 divide-y divide-slate-100">
            {summary.pageViews.slice(0, 8).map((page) => (
              <div key={page.route} className="flex min-w-0 items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-black text-slate-800">{page.route}</p>
                  <p className="text-xs text-slate-500">Ø {page.avgDurationSeconds}s · Scroll {page.avgScrollDepth}%</p>
                </div>
                <Badge tone="info">{page.views} Aufrufe</Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="text-xl font-black text-slate-950">Button-Ranking</h2>
          <div className="mt-4 divide-y divide-slate-100">
            {summary.buttonClicks.slice(0, 8).map((button) => (
              <div key={`${button.route}-${button.label}`} className="flex min-w-0 items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-black text-slate-800">{button.label}</p>
                  <p className="truncate text-xs text-slate-500">{button.route}</p>
                </div>
                <Badge tone="success">{button.clicks} Klicks</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <h2 className="text-xl font-black text-slate-950">Datenschutz-Leitplanken</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {summary.privacyNotes.map((note) => <div key={note} className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold leading-6 text-emerald-900 ring-1 ring-emerald-100">{note}</div>)}
        </div>
      </Card>
    </div>
  );
}
