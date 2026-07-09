"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { areas, checklist, customers, organizations, serviceObjects } from "@/lib/demo-data";
import { useDemoState } from "@/lib/demo-state";
import { Badge, ButtonLink, Card, KpiCard, PageHeader, ProgressBar, EmptyState } from "./ui";
import { GlobalSearch, buildSearchIndex, searchItems } from "./global-search";

function formatTime(iso?: string) {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("de-DE", { hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
}

function objectFor(id: string) {
  return serviceObjects.find((object) => object.id === id) || serviceObjects[0];
}

function areaFor(id: string) {
  return areas.find((area) => area.id === id)?.name || "Bereich";
}

function statusTone(status: string): "info" | "success" | "warning" | "danger" | "neutral" {
  if (["abgeschlossen", "freigegeben", "erledigt", "aktiv"].some((word) => status.toLowerCase().includes(word))) return "success";
  if (["hoch", "kritisch", "überfällig", "fehlgeschlagen"].some((word) => status.toLowerCase().includes(word))) return "danger";
  if (["offen", "neu", "wartet", "freigabe", "mittel"].some((word) => status.toLowerCase().includes(word))) return "warning";
  if (["gestartet", "sync", "pilot"].some((word) => status.toLowerCase().includes(word))) return "info";
  return "neutral";
}

function usePinnedObjects() {
  const [pins, setPins] = useState<string[]>(() => {
    if (typeof window === "undefined") return ["obj-buero", "obj-praxis"];
    try { return JSON.parse(window.localStorage.getItem("cleancheck:pinned-objects") || "[\"obj-buero\",\"obj-praxis\"]"); } catch { return ["obj-buero", "obj-praxis"]; }
  });
  function toggle(id: string) {
    setPins((current) => {
      const next = current.includes(id) ? current.filter((item) => item !== id) : [id, ...current].slice(0, 6);
      try { window.localStorage.setItem("cleancheck:pinned-objects", JSON.stringify(next)); } catch { undefined; }
      return next;
    });
  }
  return { pins, toggle };
}

export function AdminDayCommandCenter() {
  const { state } = useDemoState();
  const { pins, toggle } = usePinnedObjects();
  const [ruleStatus, setRuleStatus] = useState("Eskalationsregeln sind aktiv, aber noch nicht live versendet.");
  const openDefects = state.defects.filter((defect) => defect.status !== "Erledigt");
  const overdue = state.shifts.filter((shift) => shift.status !== "abgeschlossen" && shift.progress < 100 && shift.scheduledStart.slice(11, 16) < "09:00");
  const waitingReports = state.reports.filter((report) => report.status.includes("Freigabe"));
  const evidenceMissing = Math.max(0, checklist.tasks.filter((task) => task.minPhotos > 0).length - state.photos.length);

  const attention = [
    { title: "Überfällige Einsätze prüfen", detail: `${overdue.length} Einsatz${overdue.length === 1 ? "" : "e"} brauchen Aufmerksamkeit.`, href: "/admin/schedules", tone: overdue.length ? "danger" : "success" },
    { title: "Berichte freigeben", detail: `${waitingReports.length} Bericht${waitingReports.length === 1 ? "" : "e"} warten auf interne Freigabe.`, href: "/admin/reports", tone: waitingReports.length ? "warning" : "success" },
    { title: "Pflichtnachweise vervollständigen", detail: evidenceMissing ? `${evidenceMissing} Nachweis${evidenceMissing === 1 ? "" : "e"} fehlen.` : "Alle Demo-Nachweise vollständig.", href: "/employee/photos", tone: evidenceMissing ? "warning" : "success" },
    { title: "Kundenmaßnahmen beantworten", detail: `${openDefects.filter((defect) => defect.visibleToCustomer).length} sichtbare Mängel/Maßnahmen.`, href: "/admin/defects", tone: openDefects.length ? "warning" : "success" }
  ] as const;

  return (
    <>
      <PageHeader
        eyebrow="Tagessteuerung"
        title="Was muss heute passieren?"
        subtitle="Ein Leitstand für Einsätze, Nachweise, Kundenaktionen und operative Risiken — nicht nur eine Statistikseite."
        action={<div className="flex flex-wrap gap-2"><ButtonLink href="/admin/smart-setup" variant="secondary">+ Objekt vorbereiten</ButtonLink><ButtonLink href="/admin/schedules">+ Einsatz planen</ButtonLink></div>}
      />

      <Card className="mb-6 border-slate-950 bg-slate-950 p-6 text-white">
        <div className="grid gap-5 lg:grid-cols-[1.05fr_.95fr] lg:items-center">
          <div>
            <Badge tone="neutral">Priorität heute</Badge>
            <h2 className="mt-4 text-3xl font-black tracking-tight">Erst Risiken lösen, dann Verwaltung.</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300">Der Adminbereich trennt operative Sofortaufgaben von Stammdaten. Objektleiter sehen zuerst Überfälligkeit, fehlende Nachweise, Kundenrückfragen und Berichtsfreigaben.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Link href="/admin/attention" className="rounded-2xl bg-white px-4 py-3 text-sm font-black text-slate-950">Aufmerksamkeit prüfen →</Link>
            <Link href="/admin/workflows" className="rounded-2xl bg-white/10 px-4 py-3 text-sm font-black text-white ring-1 ring-white/20">Workflows öffnen →</Link>
            <Link href="/admin/reports" className="rounded-2xl bg-white/10 px-4 py-3 text-sm font-black text-white ring-1 ring-white/20">Berichte freigeben →</Link>
            <Link href="/admin/go-live" className="rounded-2xl bg-teal-400 px-4 py-3 text-sm font-black text-slate-950">Go-Live Schritt →</Link>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
        <KpiCard label="Heute geplant" value={`${state.shifts.length}`} detail="Demo-Einsätze" tone="info" />
        <KpiCard label="Gestartet" value={`${state.shifts.filter((s) => s.status === "gestartet").length}`} detail="läuft gerade" tone="info" />
        <KpiCard label="Abgeschlossen" value={`${state.shifts.filter((s) => s.status === "abgeschlossen").length}`} detail="inkl. Freigabe" tone="success" />
        <KpiCard label="Überfällig" value={`${overdue.length}`} detail="sofort prüfen" tone={overdue.length ? "danger" : "success"} />
        <KpiCard label="Mit Mangel" value={`${openDefects.length}`} detail="Aktion nötig" tone={openDefects.length ? "warning" : "success"} />
        <KpiCard label="Offline Queue" value={`${state.offlineQueue.length}`} detail={state.syncStatus} tone={state.offlineQueue.length ? "warning" : "success"} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.15fr_.85fr]">
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-black">Sofort prüfen</h2>
              <p className="mt-1 text-sm text-slate-500">Die wichtigsten Aufgaben werden direkt in die passenden Module verlinkt.</p>
            </div>
            <Badge tone="warning">Priorisiert</Badge>
          </div>
          <div className="mt-5 space-y-3">
            {attention.map((item) => (
              <Link key={item.title} href={item.href} className="block rounded-3xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:bg-slate-50 hover:shadow-card">
                <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Badge tone={item.tone}>{item.tone}</Badge>
                    <h3 className="mt-2 text-lg font-black text-slate-950">{item.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-slate-500">{item.detail}</p>
                  </div>
                  <span className="rounded-2xl bg-slate-50 px-3 py-2 text-sm font-black text-slate-400">→</span>
                </div>
              </Link>
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="text-2xl font-black">Weiterarbeiten</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">Die App merkt sich operative Abbrüche und macht den nächsten Schritt eindeutig.</p>
          <div className="mt-5 space-y-3">
            <Link href="/employee/guided/shift-today" className="block rounded-2xl bg-sky-50 p-4 font-bold text-sky-800">Offenen Einsatz fortsetzen →<br/><span className="text-sm font-semibold text-sky-700">{objectFor("obj-buero").name} · {state.completedTaskIds.length}/{checklist.tasks.length} Aufgaben</span></Link>
            <Link href="/admin/reports" className="block rounded-2xl bg-amber-50 p-4 font-bold text-amber-900">Bericht zur Freigabe öffnen →<br/><span className="text-sm font-semibold">{waitingReports[0]?.id || "Kein offener Bericht"}</span></Link>
            <Link href="/admin/smart-setup" className="block rounded-2xl bg-teal-50 p-4 font-bold text-teal-900">Unfertiges Setup weiterführen →<br/><span className="text-sm font-semibold">Objekt, Checkliste, Testeinsatz</span></Link>
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <h2 className="text-2xl font-black">Heute: Einsatzplan</h2>
          <div className="mt-5 overflow-auto rounded-3xl border border-slate-200">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">Zeit</th><th className="px-4 py-3">Objekt</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Fortschritt</th><th className="px-4 py-3">Aktion</th></tr></thead>
              <tbody>{state.shifts.map((shift) => {
                const object = objectFor(shift.objectId);
                return <tr key={shift.id} className="border-t border-slate-100"><td className="px-4 py-3 font-bold">{formatTime(shift.scheduledStart)}–{formatTime(shift.scheduledEnd)}</td><td className="px-4 py-3"><p className="font-black">{object.name}</p><p className="text-xs text-slate-500">{object.address}</p></td><td className="px-4 py-3"><Badge tone={statusTone(shift.status)}>{shift.status}</Badge></td><td className="px-4 py-3"><ProgressBar value={shift.progress}/></td><td className="px-4 py-3"><Link href={shift.id === "shift-today" ? "/employee/guided/shift-today" : "/admin/schedules"} className="rounded-xl bg-slate-950 px-3 py-2 text-xs font-bold text-white">Öffnen</Link></td></tr>;
              })}</tbody>
            </table>
          </div>
        </Card>

        <Card>
          <h2 className="text-2xl font-black">Favoriten</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">Hauptkunden und kritische Objekte anpinnen.</p>
          <div className="mt-4 space-y-2">
            {serviceObjects.slice(0, 5).map((object) => <button key={object.id} onClick={() => toggle(object.id)} className={`w-full rounded-2xl border px-4 py-3 text-left text-sm font-bold ${pins.includes(object.id) ? "border-amber-200 bg-amber-50 text-amber-900" : "border-slate-200 bg-white text-slate-700"}`}>{pins.includes(object.id) ? "★" : "☆"} {object.name}<br/><span className="font-normal text-slate-500">{object.type} · {object.qualityScore}%</span></button>)}
          </div>
        </Card>
      </div>

      <Card className="mt-6">
        <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-center">
          <div><h2 className="text-2xl font-black">Eskalationsregeln</h2><p className="mt-2 text-sm leading-6 text-slate-500">Regeln sind bewusst einfach gehalten, damit CleanCheck im Alltag automatisch auf Auffälligkeiten hinweist.</p></div>
          <button onClick={() => setRuleStatus(`Regeln lokal simuliert · ${new Date().toLocaleTimeString("de-DE")}`)} className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-bold text-white">Regeln simulieren</button>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {["30 Min. nach Startzeit nicht gestartet → Teamleitung", "Kritischer Mangel → Admin + Kunde", "Bericht 24h offen → Erinnerung", "3x unter 80 % Score → Qualitätsprüfung"].map((rule) => <div key={rule} className="rounded-2xl bg-slate-50 p-4 text-sm font-semibold text-slate-700">{rule}</div>)}
        </div>
        <p className="mt-4 rounded-2xl bg-teal-50 p-3 text-sm font-bold text-teal-900">{ruleStatus}</p>
      </Card>
    </>
  );
}

export function AdminSearchPage({ query = "" }: { query?: string }) {
  const { state } = useDemoState();
  const [value, setValue] = useState(query);
  const index = useMemo(() => buildSearchIndex(state), [state]);
  const results = useMemo(() => searchItems(index, value, 30), [index, value]);
  return (
    <>
      <PageHeader title="Globale Suche" subtitle="Objekte, Kunden, Mängel, Berichte, Leads und Module über einen Einstieg finden." action={<ButtonLink href="/admin/day" variant="secondary">Tagesleitstand</ButtonLink>} />
      <Card>
        <GlobalSearch />
        <input value={value} onChange={(event) => setValue(event.target.value)} className="mt-4 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold" placeholder="Suchbegriff für Ergebnisliste …" />
      </Card>
      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {results.map((item) => <Link key={item.id} href={item.href} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card transition hover:bg-slate-50"><Badge tone={item.tone || "neutral"}>{item.type}</Badge><h2 className="mt-3 text-xl font-black">{item.title}</h2><p className="mt-2 text-sm leading-6 text-slate-500">{item.detail}</p></Link>)}
      </div>
      {!results.length && <div className="mt-6"><EmptyState title="Keine Treffer" text="Passe den Suchbegriff an oder lege über Smart Setup neue Objekte und Checklisten an." action={<ButtonLink href="/admin/smart-setup">Smart Setup öffnen</ButtonLink>} /></div>}
    </>
  );
}

export function WorkflowAutomationPage() {
  const { state } = useDemoState();
  const [selected, setSelected] = useState(state.defects[0]?.id || "");
  const [offerStatus, setOfferStatus] = useState("Bereit: Aus einem Mangel kann eine Maßnahme oder Zusatzleistung entstehen.");
  const defect = state.defects.find((item) => item.id === selected) || state.defects[0];
  const flow = ["Mangel erkannt", "interne Aufgabe", "Kunde sieht Maßnahme", "Zusatzleistung anfragen", "Angebot vorbereiten", "Bericht/Rechnung später"];
  return (
    <>
      <PageHeader title="Workflow Center" subtitle="QoL für echte Arbeit: Mangel → Aktion → Angebot, E2E-Hauptflow und wiederkehrende Einsatzregeln." action={<ButtonLink href="/admin/defects">Mängel öffnen</ButtonLink>} />
      <div className="grid gap-6 xl:grid-cols-[.95fr_1.05fr]">
        <Card>
          <h2 className="text-2xl font-black">Mangel → Aktion → Angebot</h2>
          <select value={selected} onChange={(event) => setSelected(event.target.value)} className="mt-4 w-full rounded-2xl border border-slate-200 px-4 py-3 font-semibold">
            {state.defects.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
          {defect && <div className="mt-4 rounded-3xl bg-slate-50 p-4"><Badge tone={statusTone(defect.priority)}>{defect.priority}</Badge><h3 className="mt-3 text-xl font-black">{defect.title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{defect.description}</p><p className="mt-2 text-xs font-bold text-slate-400">{objectFor(defect.objectId).name} · {areaFor(defect.areaId)}</p></div>}
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <button onClick={() => setOfferStatus("Interne Aufgabe erstellt: Zuständigkeit Objektleitung, Frist 24h.")} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold">Aufgabe erstellen</button>
            <button onClick={() => setOfferStatus("Kundenmaßnahme vorbereitet: Kunde kann bestätigen oder Rückfrage stellen.")} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold">Kundenmaßnahme</button>
            <button onClick={() => setOfferStatus("Zusatzleistung vorgemerkt: Angebot Fenster-/Sonderreinigung vorbereiten.")} className="rounded-2xl bg-sky-500 px-4 py-3 text-sm font-bold text-white">Zusatzleistung</button>
            <button onClick={() => setOfferStatus("Angebotsentwurf erzeugt: Position, Preis und Leistungsbeschreibung ergänzen.")} className="rounded-2xl bg-teal-500 px-4 py-3 text-sm font-bold text-white">Angebot vorbereiten</button>
          </div>
          <p className="mt-4 rounded-2xl bg-teal-50 p-3 text-sm font-bold text-teal-900">{offerStatus}</p>
        </Card>

        <Card>
          <h2 className="text-2xl font-black">End-to-End Hauptflow</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">Der gesamte Prozess wird als Testkette sichtbar und später automatisch in Playwright/Cypress prüfbar.</p>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {["Admin legt Objekt an", "Admin erzeugt QR-Code", "Mitarbeiter startet Einsatz", "Aufgaben + Pflichtfotos", "Unterschrift / Check-out", "Report-Snapshot", "Kunde sieht Bericht", "Kunde bestätigt Maßnahme"].map((step, index) => <Link key={step} href={["/admin/objects", "/admin/qr-center", "/employee/scan", "/employee/guided/shift-today", "/employee/signature", "/admin/reports", "/customer/reports", "/customer/actions"][index]} className="rounded-2xl bg-slate-50 p-4 text-sm font-bold text-slate-700 hover:bg-sky-50 hover:text-sky-800"><span className="mr-2 text-teal-600">{index + 1}.</span>{step}</Link>)}
          </div>
        </Card>
      </div>

      <Card className="mt-6">
        <h2 className="text-2xl font-black">Wiederkehrende Einsatzregeln</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          {["Mo–Fr 06:00", "jeden 2. Dienstag", "monatlich letzter Freitag", "Feiertage überspringen", "Vertretung bei Krankheit"].map((rule) => <button key={rule} onClick={() => setOfferStatus(`Regel aktiviert: ${rule}`)} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left text-sm font-bold text-slate-700">{rule}</button>)}
        </div>
      </Card>
    </>
  );
}

export function TechnicalOpsCenter() {
  const [checkedAt, setCheckedAt] = useState<string | null>(null);
  const [jobStatus, setJobStatus] = useState("Keine Hintergrundjobs in Bearbeitung.");
  const checks = [
    ["Supabase erreichbar", "per Health-API geprüft", "info"],
    ["Auth Guard", "strict empfohlen", "success"],
    ["Storage Upload", "Hash + Retention-Klasse", "success"],
    ["Idempotency", "kritische Aktionen geschützt", "success"],
    ["Security Headers", "Middleware aktiv", "success"],
    ["Sentry/Observability", "Adapter vorbereitet", "warning"]
  ] as const;
  return (
    <>
      <PageHeader title="Technik & Betrieb" subtitle="Healthchecks, Idempotency, Background Jobs, Fehlerstruktur und Security-Readiness an einem Ort." action={<button onClick={() => setCheckedAt(new Date().toLocaleTimeString("de-DE"))} className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-bold text-white">Checks neu ausführen</button>} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
        {checks.map(([label, value, tone]) => <KpiCard key={label} label={label} value={value} tone={tone} />)}
      </div>
      {checkedAt && <p className="mt-4 rounded-2xl bg-teal-50 p-3 text-sm font-bold text-teal-900">Live-Check simuliert um {checkedAt}. In Produktion liest diese Seite echte API-/Provider-Antworten.</p>}
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card><h2 className="text-xl font-black">Einheitliche API-Fehler</h2><pre className="mt-4 overflow-auto rounded-2xl bg-slate-950 p-4 text-xs text-slate-100">{JSON.stringify({ ok: false, code: "permission_denied", message: "Keine Berechtigung für dieses Objekt.", action: "Bitte Rolle oder Objektzuweisung prüfen." }, null, 2)}</pre></Card>
        <Card><h2 className="text-xl font-black">Background Jobs</h2><div className="mt-4 space-y-2">{["PDF erzeugen", "Fotos komprimieren", "E-Mail senden", "Monatsbericht", "Retention-Löschung"].map((job) => <button key={job} onClick={() => setJobStatus(`${job} in lokale Jobliste eingeplant.`)} className="w-full rounded-2xl bg-slate-50 px-4 py-3 text-left text-sm font-bold">{job}</button>)}</div><p className="mt-4 rounded-2xl bg-sky-50 p-3 text-sm font-bold text-sky-900">{jobStatus}</p></Card>
        <Card><h2 className="text-xl font-black">Observability</h2><div className="mt-4 space-y-2 text-sm font-semibold text-slate-600">{["API-Latenz", "Uploadfehler", "Loginfehler", "RLS-Verweigerungen", "Report-/Mailfehler"].map((item) => <p key={item} className="rounded-2xl bg-slate-50 p-3">✓ {item}</p>)}</div></Card>
      </div>
    </>
  );
}

export function PrivacyCenterPage() {
  const [status, setStatus] = useState("Bereit: Datenschutz-Aktionen sind als geführte Workflows vorbereitet.");
  const rows = [
    ["Fotos", "12 Monate", "EXIF entfernen, Report-Kopie behalten"],
    ["Sprachnotizen", "30 Tage", "Transkript behalten, Audio löschen"],
    ["Signaturen", "Berichtslaufzeit", "sensible Nachweisdatei"],
    ["Reports", "vertragliche Aufbewahrung", "Snapshot unveränderbar"],
    ["Audit-Logs", "berechtigtes Interesse", "personenbezogen minimieren"]
  ];
  return (
    <>
      <PageHeader title="DSGVO-Center" subtitle="Nicht nur Banner: Aufbewahrung, Export, Löschung, Subunternehmer und Metadatenkontrolle als Admin-Workflow." action={<ButtonLink href="/admin/data-protection" variant="secondary">Datenschutz-Status</ButtonLink>} />
      <div className="grid gap-6 xl:grid-cols-[1fr_.9fr]">
        <Card><h2 className="text-2xl font-black">Aufbewahrung & Metadaten</h2><div className="mt-4 overflow-auto rounded-2xl border border-slate-200"><table className="w-full min-w-[680px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">Datentyp</th><th className="px-4 py-3">Frist</th><th className="px-4 py-3">Regel</th></tr></thead><tbody>{rows.map((row) => <tr key={row[0]} className="border-t border-slate-100">{row.map((cell, idx) => <td key={cell} className={`px-4 py-3 ${idx === 0 ? "font-black" : "text-slate-600"}`}>{cell}</td>)}</tr>)}</tbody></table></div></Card>
        <Card><h2 className="text-2xl font-black">Export-/Löschassistent</h2><div className="mt-4 grid gap-2">{["Kunde exportieren", "Objekt archivieren", "Mitarbeiter entfernen", "Löschanfrage prüfen", "Subunternehmerliste aktualisieren"].map((action) => <button key={action} onClick={() => setStatus(`${action}: Vorprüfung erstellt. Betroffene Berichte/Fotos/Signaturen werden vor Löschung angezeigt.`)} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left text-sm font-bold">{action}</button>)}</div><p className="mt-4 rounded-2xl bg-teal-50 p-3 text-sm font-bold text-teal-900">{status}</p></Card>
      </div>
    </>
  );
}

export function PlanLimitPage() {
  const [selected, setSelected] = useState("Growth");
  const plans = [
    { name: "Starter", price: "49 €", objects: 5, users: 8, storage: "5 GB", features: ["QR", "PDF", "Kundenportal Basis"] },
    { name: "Growth", price: "129 €", objects: 25, users: 30, storage: "25 GB", features: ["Smart Setup", "Kundenportal", "Mangel → Aktion"] },
    { name: "Premium", price: "249 €", objects: 100, users: 100, storage: "100 GB", features: ["White Label", "API/Webhooks", "Monatsberichte"] }
  ];
  const org = organizations[1];
  return (
    <>
      <PageHeader title="Pläne & Limits" subtitle="Preismodell technisch vorbereiten: Objekt-, Nutzer-, Speicher- und Featuregrenzen je Mandant." />
      <div className="grid gap-4 xl:grid-cols-3">{plans.map((plan) => <button key={plan.name} onClick={() => setSelected(plan.name)} className={`rounded-[2rem] border p-6 text-left transition ${selected === plan.name ? "border-sky-300 bg-sky-50 shadow-card" : "border-slate-200 bg-white"}`}><Badge tone={selected === plan.name ? "info" : "neutral"}>{plan.name}</Badge><p className="mt-4 text-4xl font-black">{plan.price}</p><p className="mt-2 text-sm text-slate-500">{plan.objects} Objekte · {plan.users} Nutzer · {plan.storage}</p><div className="mt-4 space-y-2">{plan.features.map((feature) => <p key={feature} className="rounded-2xl bg-white/70 p-3 text-sm font-bold text-slate-700">✓ {feature}</p>)}</div></button>)}</div>
      <Card className="mt-6"><h2 className="text-2xl font-black">Aktueller Mandant: {org.name}</h2><div className="mt-4 grid gap-4 md:grid-cols-4"><KpiCard label="Objektlimit" value={`${serviceObjects.filter((o) => o.organizationId === org.id).length}/${org.maxObjects}`} /><KpiCard label="Nutzerlimit" value={`6/${org.maxUsers}`} /><KpiCard label="Speicher" value={`1,8 GB/${Math.round(org.maxStorageMb / 1000)} GB`} /><KpiCard label="Plan" value={selected} /></div></Card>
    </>
  );
}

export function CustomerMonthlySummaryPage() {
  const { state } = useDemoState();
  const closed = state.shifts.filter((shift) => shift.status === "abgeschlossen" || shift.progress === 100).length;
  const defectsDone = state.defects.filter((defect) => defect.status === "Erledigt").length;
  return (
    <>
      <PageHeader title="Monatsübersicht" subtitle="Verkaufsstark für Auftraggeber: sichtbar machen, was geleistet, dokumentiert und verbessert wurde." action={<a href="/api/reports/report-shift-today/pdf" className="rounded-2xl bg-sky-500 px-5 py-3 text-sm font-bold text-white">PDF herunterladen</a>} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5"><KpiCard label="Einsätze" value="42" detail="im Monat" /><KpiCard label="fristgerecht" value="97%" tone="success" /><KpiCard label="Mängel erkannt" value={`${state.defects.length}`} tone="warning" /><KpiCard label="behoben" value={`${defectsDone}`} tone="success" /><KpiCard label="offen" value={`${state.defects.length - defectsDone}`} tone="warning" /></div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_.8fr]"><Card><h2 className="text-2xl font-black">Qualitätsverlauf</h2><div className="mt-5 flex h-56 items-end gap-3 rounded-3xl bg-slate-50 p-5">{[88, 90, 87, 92, 94, 96, 94].map((value, index) => <div key={index} className="flex flex-1 flex-col items-center gap-2"><div className="w-full rounded-t-2xl bg-gradient-to-t from-sky-500 to-teal-400" style={{ height: `${value}%` }} /><span className="text-xs font-bold text-slate-500">KW{index + 1}</span></div>)}</div></Card><Card><h2 className="text-2xl font-black">Was wurde sichtbar?</h2><div className="mt-4 space-y-3">{[`${closed} Einsätze vollständig abgeschlossen`, `${state.photos.length} Fotobelege gespeichert`, `${state.defects.length} Mängel transparent dokumentiert`, "Berichte mit Signatur-/Audit-Nachweis vorbereitet", "Zusatzleistungen können direkt angefragt werden"].map((item) => <p key={item} className="rounded-2xl bg-slate-50 p-3 text-sm font-bold text-slate-700">✓ {item}</p>)}</div></Card></div>
    </>
  );
}

export function PlatformCockpitExtension() {
  return (
    <Card className="mt-6"><h2 className="text-2xl font-black">SaaS-Betreiber Cockpit</h2><div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4"><KpiCard label="Mandanten" value="3" /><KpiCard label="aktive Nutzer" value="42" /><KpiCard label="Supportfälle" value="2" tone="warning" /><KpiCard label="Speicher" value="3,1 GB" /></div></Card>
  );
}
