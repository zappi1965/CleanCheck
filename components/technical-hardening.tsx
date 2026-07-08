"use client";

import { useEffect, useMemo, useState } from "react";
import { checklist } from "@/lib/demo-data";
import { useDemoState } from "@/lib/demo-state";
import { proofIssueTone, validateShiftCompletion } from "@/lib/proof-rules";
import { Badge, ButtonLink, Card, KpiCard, PageHeader, ProgressBar } from "./ui";

type Readiness = {
  score: number;
  failCount: number;
  warnCount: number;
  okForDemo: boolean;
  okForPilot: boolean;
  checks: Array<{ id: string; label: string; status: "pass" | "warn" | "fail"; detail: string; action?: string }>;
};

function readinessTone(status: "pass" | "warn" | "fail") {
  if (status === "pass") return "success";
  if (status === "warn") return "warning";
  return "danger";
}

export function ProductionReadinessPage() {
  const [readiness, setReadiness] = useState<Readiness | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch("/api/setup/production-readiness", { cache: "no-store" })
      .then((res) => res.json())
      .then(setReadiness)
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);
  return <>
    <PageHeader title="Produktionsreife" subtitle="Technische Checkliste für den Sprung von Demo-MVP zu echtem Supabase-Pilot." action={<ButtonLink href="/api/setup/production-readiness">JSON öffnen</ButtonLink>} />
    {loading && <Card>Checks werden geladen …</Card>}
    {readiness && <>
      <div className="grid gap-4 md:grid-cols-4"><KpiCard label="Readiness Score" value={`${readiness.score}%`} tone={readiness.okForPilot ? "success" : readiness.failCount ? "danger" : "warning"}/><KpiCard label="Fehler" value={`${readiness.failCount}`} tone={readiness.failCount ? "danger" : "success"}/><KpiCard label="Warnungen" value={`${readiness.warnCount}`} tone={readiness.warnCount ? "warning" : "success"}/><KpiCard label="Pilotfähig" value={readiness.okForPilot ? "ja" : "noch nicht"} tone={readiness.okForPilot ? "success" : "warning"}/></div>
      <Card className="mt-6"><h2 className="text-xl font-black">Checkliste</h2><div className="mt-4 space-y-3">{readiness.checks.map((check)=><div key={check.id} className="rounded-2xl border border-slate-200 p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><Badge tone={readinessTone(check.status)}>{check.status}</Badge><h3 className="mt-2 font-black">{check.label}</h3><p className="mt-1 text-sm text-slate-500">{check.detail}</p></div>{check.action && <p className="max-w-sm rounded-2xl bg-slate-50 p-3 text-sm font-semibold text-slate-600">{check.action}</p>}</div></div>)}</div></Card>
    </>}
  </>;
}

export function ProofRulesPage() {
  const { state } = useDemoState();
  const validation = validateShiftCompletion(state, "shift-today", { strictMode: false });
  const strictValidation = validateShiftCompletion(state, "shift-today", { strictMode: true });
  const taskRows = useMemo(() => checklist.tasks.map((task) => ({
    task,
    done: state.completedTaskIds.includes(task.id),
    photos: state.photos.filter((photo) => photo.taskId === task.id).length
  })), [state]);
  return <>
    <PageHeader title="Pflichtnachweis-Regeln" subtitle="Regelengine für Abschlussprüfung: Aufgaben, Pflichtfotos, Signatur, GPS, Offline-Sync und Mängel." action={<ButtonLink href="/employee/complete">Mitarbeiter-Abschluss testen</ButtonLink>} />
    <div className="grid gap-4 md:grid-cols-4"><KpiCard label="Soft Score" value={`${validation.score}%`} tone={validation.blockers.length ? "warning" : "success"}/><KpiCard label="Strict Abschluss" value={strictValidation.canComplete ? "frei" : "blockiert"} tone={strictValidation.canComplete ? "success" : "danger"}/><KpiCard label="Blocker" value={`${validation.blockers.length}`} tone={validation.blockers.length ? "danger" : "success"}/><KpiCard label="Warnungen" value={`${validation.warnings.length}`} tone={validation.warnings.length ? "warning" : "success"}/></div>
    <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_.9fr]"><Card><h2 className="text-xl font-black">Regelprüfung</h2><p className="mt-2 rounded-2xl bg-slate-50 p-4 text-sm font-semibold text-slate-600">{validation.summary}</p><div className="mt-4 space-y-3">{[...validation.blockers, ...validation.warnings, ...validation.infos].map((issue)=><a key={issue.id} href={issue.actionHref || "#"} className="block rounded-2xl border border-slate-200 p-4"><Badge tone={proofIssueTone(issue)}>{issue.severity}</Badge><h3 className="mt-2 font-black">{issue.title}</h3><p className="mt-1 text-sm text-slate-500">{issue.detail}</p></a>)}</div></Card><Card><h2 className="text-xl font-black">Aufgaben-Matrix</h2><div className="mt-4 space-y-2">{taskRows.map(({ task, done, photos })=><div key={task.id} className="rounded-2xl bg-slate-50 p-3 text-sm"><div className="flex items-center justify-between gap-2"><strong>{task.title}</strong><Badge tone={done ? "success" : task.required ? "warning" : "neutral"}>{done ? "erledigt" : "offen"}</Badge></div><p className="mt-1 text-slate-500">Fotomodus: {task.photoMode} · Mindestfotos: {task.minPhotos} · direkte Fotos: {photos}</p></div>)}</div></Card></div>
  </>;
}

export function ExportCenterPage() {
  const exports = ["customers", "objects", "employees", "schedules", "checklists", "shifts", "defects", "reports", "audit-log"];
  return <>
    <PageHeader title="Export-Center" subtitle="CSV-Exporte rollenbasiert vorbereiten: Objektlisten, Einsätze, Mängel, Berichte und Audit-Log." />
    <div className="grid gap-4 md:grid-cols-3">{exports.map((resource)=><Card key={resource}><Badge tone="info">CSV</Badge><h2 className="mt-3 text-xl font-black">{resource}</h2><p className="mt-2 text-sm text-slate-500">Serverseitiger Export über API mit Demo-/Pilotdaten.</p><a href={`/api/export/${resource}`} className="mt-4 block rounded-2xl bg-sky-500 px-5 py-3 text-center text-sm font-bold text-white">CSV herunterladen</a></Card>)}</div>
  </>;
}

export function IntegrationHubPage() {
  const [status, setStatus] = useState("");
  async function sendTestEvent(type: string) {
    const res = await fetch("/api/webhooks/events", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ type, source: "admin-test", payload: { objectId: "obj-buero", shiftId: "shift-today" } }) });
    const payload = await res.json();
    setStatus(`Webhook-Event gespeichert: ${payload.event?.type || type}`);
  }
  return <>
    <PageHeader title="Integrationen & Webhooks" subtitle="Technische Andockpunkte für E-Mail-Provider, WhatsApp/SMS, Buchhaltung, externe CRMs und spätere API-Kunden." action={<ButtonLink href="/api/webhooks/events">Event-Log</ButtonLink>} />
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{[
      ["report.released", "Bericht freigegeben"],
      ["defect.created", "Mangel erstellt"],
      ["shift.completed", "Einsatz abgeschlossen"],
      ["lead.created", "Lead eingegangen"],
      ["sync.failed", "Sync fehlgeschlagen"],
      ["customer.action", "Kundenaktion offen"]
    ].map(([type, label])=><Card key={type}><Badge tone="neutral">Event</Badge><h2 className="mt-3 font-black">{label}</h2><p className="mt-2 text-sm text-slate-500">Typ: {type}</p><button onClick={()=>sendTestEvent(type)} className="mt-4 w-full rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700">Testevent senden</button></Card>)}</div>
    {status && <p className="mt-6 rounded-2xl bg-teal-50 p-4 text-sm font-bold text-teal-800">{status}</p>}
  </>;
}

type ProductionAudit = {
  score: number;
  checklist: Array<{ id: string; label: string; ok: boolean }>;
  rlsSummary: { scenarios: number; allow: number; deny: number; requiredLiveChecks: string[] };
  retention: { photoRetentionDays: number; voiceNoteRetentionDays: number; signatureRetentionDays: number; reportRetentionDays: number; deleteRequiresExport: boolean };
};

type RetentionPayload = {
  policy: { photoRetentionDays: number; voiceNoteRetentionDays: number; signatureRetentionDays: number; reportRetentionDays: number; deleteRequiresExport: boolean };
  erasureRequests: Array<{ id: string; requesterEmail: string; subjectType: string; subjectId: string; status: string; createdAt: string }>;
};

export function DataProtectionPage() {
  const [data, setData] = useState<RetentionPayload | null>(null);
  const [status, setStatus] = useState("Bereit");
  async function load() {
    const res = await fetch("/api/data-protection/retention", { cache: "no-store" });
    const payload = await res.json();
    setData(payload);
  }
  useEffect(() => { load().catch(() => setStatus("Datenschutzdaten konnten nicht geladen werden.")); }, []);
  async function createDemoRequest() {
    setStatus("Löschanfrage wird erstellt …");
    await fetch("/api/data-protection/retention", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ requesterEmail: "datenschutz@kunde.demo", subjectType: "file", subjectId: "photo-demo", note: "Demo-Löschanfrage mit Exportprüfung" }) });
    await load();
    setStatus("Löschanfrage protokolliert.");
  }
  return <>
    <PageHeader title="Datenschutz & Aufbewahrung" subtitle="Codeseitige DSGVO-Grundlagen: Speicherfristen, Löschanfragen, Export-vor-Löschung und Nachweiswarnungen." action={<button onClick={createDemoRequest} className="rounded-2xl bg-sky-500 px-5 py-3 text-sm font-bold text-white">Demo-Löschanfrage</button>} />
    <div className="grid gap-4 md:grid-cols-4"><KpiCard label="Fotos" value={`${data?.policy.photoRetentionDays || 365} Tage`} tone="info"/><KpiCard label="Sprachnotizen" value={`${data?.policy.voiceNoteRetentionDays || 30} Tage`} tone="warning"/><KpiCard label="Signaturen" value={`${data?.policy.signatureRetentionDays || 1095} Tage`} tone="success"/><KpiCard label="Berichte" value={`${data?.policy.reportRetentionDays || 2190} Tage`} tone="neutral"/></div>
    <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_.9fr]"><Card><h2 className="text-xl font-black">Lösch- und Exportlogik</h2><div className="mt-4 space-y-3">{["Vor Löschung wichtiger Nachweise wird ein Export empfohlen/erzwungen.", "Fotos, Sprachnotizen, Signaturen und Berichte haben getrennte Fristen.", "Löschanfragen werden statusbasiert protokolliert.", "Audit-/Event-Log dokumentiert Datenschutzaktionen."].map((item)=><p key={item} className="rounded-2xl bg-slate-50 p-3 text-sm font-semibold text-slate-600">✓ {item}</p>)}</div><p className="mt-4 rounded-2xl bg-amber-50 p-4 text-sm font-bold text-amber-900">Hinweis: Juristische Prüfung von Datenschutzerklärung, AVV, TOMs und Löschkonzept bleibt vor Launch erforderlich.</p></Card><Card><div className="flex items-center justify-between"><h2 className="text-xl font-black">Löschanfragen</h2><Badge tone="info">{status}</Badge></div><div className="mt-4 space-y-3">{data?.erasureRequests?.length ? data.erasureRequests.map((item)=><div key={item.id} className="rounded-2xl border border-slate-200 p-4 text-sm"><div className="flex items-center justify-between gap-3"><strong>{item.subjectType}: {item.subjectId}</strong><Badge tone="warning">{item.status}</Badge></div><p className="mt-1 text-slate-500">{item.requesterEmail} · {new Date(item.createdAt).toLocaleString("de-DE")}</p></div>) : <p className="text-sm text-slate-500">Noch keine Löschanfragen.</p>}</div></Card></div>
  </>;
}

export function TestCenterPage() {
  const [audit, setAudit] = useState<ProductionAudit | null>(null);
  const [events, setEvents] = useState<Array<{ id: string; type: string; status: string; createdAt: string }>>([]);
  useEffect(() => {
    fetch("/api/setup/production-audit", { cache: "no-store" }).then((r)=>r.json()).then(setAudit).catch(()=>undefined);
    fetch("/api/events/emit", { cache: "no-store" }).then((r)=>r.json()).then((payload)=>setEvents(payload.items || [])).catch(()=>undefined);
  }, []);
  return <>
    <PageHeader title="Test- & Produktionsabnahme" subtitle="Zentrale Sicht auf Production Audit, RLS-Testmatrix, Domain Events und verbleibende Live-Abnahmen." action={<ButtonLink href="/api/setup/production-audit">Audit JSON</ButtonLink>} />
    <div className="grid gap-4 md:grid-cols-4"><KpiCard label="Audit Score" value={`${audit?.score ?? 0}%`} tone={(audit?.score ?? 0) >= 90 ? "success" : "warning"}/><KpiCard label="RLS-Szenarien" value={`${audit?.rlsSummary.scenarios ?? 0}`} tone="info"/><KpiCard label="Deny-Tests" value={`${audit?.rlsSummary.deny ?? 0}`} tone="danger"/><KpiCard label="Events" value={`${events.length}`} tone="neutral"/></div>
    <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_.9fr]"><Card><h2 className="text-xl font-black">Produktions-Checklist</h2><div className="mt-4 space-y-3">{audit?.checklist.map((item)=><div key={item.id} className="rounded-2xl border border-slate-200 p-4"><Badge tone={item.ok ? "success" : "warning"}>{item.ok ? "ok" : "prüfen"}</Badge><h3 className="mt-2 font-black">{item.label}</h3></div>)}</div></Card><Card><h2 className="text-xl font-black">Domain Events</h2><div className="mt-4 space-y-3">{events.slice(0,8).map((event)=><div key={event.id} className="rounded-2xl bg-slate-50 p-3 text-sm"><strong>{event.type}</strong><p className="text-slate-500">{event.status} · {new Date(event.createdAt).toLocaleString("de-DE")}</p></div>)}</div></Card></div>
  </>;
}
