"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { activities, checklist, customers, defects, serviceObjects, shifts } from "@/lib/demo-data";
import { cleanCheckRelease, releaseNotes, releaseReadinessItems } from "@/lib/release";
import { useDemoState } from "@/lib/demo-state";
import { Badge, ButtonLink, Card, EmptyState, KpiCard, PageHeader, ProgressBar } from "./ui";

type StepTone = "success" | "warning" | "info" | "neutral" | "danger";

const operatingSteps: { title: string; text: string; href: string; cta: string; tone: StepTone }[] = [
  { title: "1. Heute pruefen", text: "Start mit ueberfaelligen Einsaetzen, fehlenden Nachweisen und offenen Kundenpunkten.", href: "/admin/day", cta: "Tagesleitstand", tone: "warning" },
  { title: "2. Pilot fortsetzen", text: "Pilotfortschritt, naechste Review und offene Einrichtungspunkte an einem Ort.", href: "/admin/pilot", cta: "Pilotstatus", tone: "info" },
  { title: "3. Ersten Testlauf starten", text: "Mitarbeiter-App oeffnen, Einsatz durchgehen, Signatur/Foto/Check-out pruefen.", href: "/employee/guided/shift-today", cta: "Testeinsatz", tone: "success" },
  { title: "4. Bericht zeigen", text: "Kunde sieht Monatswert, Nachweise und offene Massnahmen statt loser WhatsApp-Fotos.", href: "/customer/monthly", cta: "Kundenwert", tone: "success" },
  { title: "5. Feedback einsammeln", text: "Pilotkunde meldet Ablaufprobleme, UI-Bugs oder Wuensche direkt im System.", href: "/admin/feedback", cta: "Feedback", tone: "neutral" }
];

export function LaunchRoomPage() {
  const { state } = useDemoState();
  const completed = state.completedTaskIds.length;
  const openDefects = state.defects.filter((defect) => !["Erledigt", "geschlossen"].includes(defect.status)).length;
  const readiness = Math.round(((completed / checklist.tasks.length) * 32) + 18 + (openDefects ? 12 : 24) + (state.reports.length ? 18 : 10));
  return (
    <>
      <PageHeader
        eyebrow="Gefuehrte Startzentrale"
        title="Launch Room"
        subtitle="Der Launch Room ersetzt Menuesuche: Er zeigt, was heute fuer Pilot, Betrieb und Kundendemonstration als Naechstes passieren muss."
        action={<ButtonLink href="/admin/ux-review" variant="secondary">UX-Review oeffnen</ButtonLink>}
      />
      <div className="grid gap-6 xl:grid-cols-[1.05fr_.95fr]">
        <Card className="bg-gradient-to-br from-slate-950 via-slate-900 to-sky-950 p-6 text-white sm:p-8">
          <Badge tone="success">{cleanCheckRelease.buildLabel}</Badge>
          <h2 className="mt-5 max-w-2xl text-4xl font-black tracking-tight text-white sm:text-5xl">Nicht mehr suchen. Jeden Tag mit der wichtigsten Aktion starten.</h2>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-300">CleanCheck fuehrt Admins jetzt von Risiko zu Aktion: ueberfaellige Einsaetze, offene Nachweise, Pilotpunkte, Kundenberichte und Feedback werden in einer Reihenfolge sichtbar.</p>
          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            <div className="rounded-3xl bg-white/10 p-4 ring-1 ring-white/10"><p className="text-3xl font-black">{readiness}%</p><p className="mt-1 text-sm text-slate-300">Pilot-Readiness</p></div>
            <div className="rounded-3xl bg-white/10 p-4 ring-1 ring-white/10"><p className="text-3xl font-black">{completed}/{checklist.tasks.length}</p><p className="mt-1 text-sm text-slate-300">Aufgaben erledigt</p></div>
            <div className="rounded-3xl bg-white/10 p-4 ring-1 ring-white/10"><p className="text-3xl font-black">{openDefects}</p><p className="mt-1 text-sm text-slate-300">offene Maengel</p></div>
          </div>
          <div className="mt-7"><ProgressBar value={readiness} /></div>
        </Card>
        <div className="grid gap-4">
          {operatingSteps.map((step) => (
            <Link key={step.href} href={step.href} className="group rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
              <div className="flex min-w-0 items-start justify-between gap-4">
                <div className="min-w-0"><Badge tone={step.tone}>{step.cta}</Badge><h3 className="mt-3 text-xl font-black text-slate-950">{step.title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{step.text}</p></div>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-slate-950 text-white transition group-hover:bg-sky-500">→</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <KpiCard label="Objekte im Pilot" value={String(serviceObjects.length)} detail="inkl. Buero, Praxis, Ferienwohnung und Treppenhaus" tone="info" />
        <KpiCard label="Kunden vorbereitet" value={String(customers.length)} detail="Auftraggeberportal und Monatswert vorhanden" tone="success" />
        <KpiCard label="Audit-Ereignisse" value={String(activities.length)} detail="als Sicherheitsargument nutzbar" tone="neutral" />
      </div>
    </>
  );
}

const uxChecks = [
  { label: "Navigation ist gefuehrt statt ueberladen", detail: "Sidebar gruppiert Module und zeigt die wichtigsten Startpunkte zuerst.", tone: "success", href: "/admin/launch-room" },
  { label: "Buttons haben klare Funktion", detail: "Button-Audit laeuft als Script; kritische CTA verlinken auf echte Workflows.", tone: "success", href: "/admin/test-center" },
  { label: "Texte bleiben in Boxen", detail: "Globale Overflow-Regeln, Card-Padding und Umbrueche sind aktiv.", tone: "success", href: "/admin/form-states" },
  { label: "Produktionsmodus blockiert Demo-Fallen", detail: "Strict-Check zeigt fehlende Live-Dienste, bevor Kundendaten verarbeitet werden.", tone: "warning", href: "/admin/live-mode" },
  { label: "Feedback ist im Produkt erreichbar", detail: "Pilotkunden und Admins koennen Bugs und Ablaufprobleme direkt melden.", tone: "success", href: "/admin/feedback" },
  { label: "Echte Browser-E2E fehlen noch als Playwright-Suite", detail: "Die Skripte pruefen Hauptflows, aber eine vollwertige Browser-Suite waere der naechste technische Luxus.", tone: "warning", href: "/admin/technical-ops" }
] as const;

export function UxReviewPage() {
  const [selected, setSelected] = useState(0);
  const score = Math.round((uxChecks.filter((check) => check.tone === "success").length / uxChecks.length) * 100);
  const active = uxChecks[selected];
  return (
    <>
      <PageHeader
        eyebrow="Qualitaetskontrolle"
        title="UX- & Ablauf-Review"
        subtitle="Eine interne Pruefseite fuer Optik, Klickbarkeit, Abstaende, Produktionsgates und die Frage: weiss der Nutzer sofort, was er tun soll?"
        action={<ButtonLink href="/admin/release-notes" variant="secondary">Release Notes</ButtonLink>}
      />
      <div className="grid gap-6 xl:grid-cols-[24rem_1fr]">
        <Card>
          <div className="flex items-center justify-between gap-3"><Badge tone="info">Review Score</Badge><p className="text-3xl font-black text-slate-950">{score}%</p></div>
          <div className="mt-4"><ProgressBar value={score} /></div>
          <div className="mt-6 space-y-2">
            {uxChecks.map((check, index) => <button key={check.label} onClick={() => setSelected(index)} className={`w-full rounded-2xl px-4 py-3 text-left text-sm font-bold transition ${selected === index ? "bg-sky-500 text-white" : "bg-slate-50 text-slate-700 hover:bg-slate-100"}`}>{check.label}</button>)}
          </div>
        </Card>
        <Card className="bg-gradient-to-br from-white via-sky-50/50 to-teal-50/60">
          <Badge tone={active.tone}>{active.tone === "success" ? "erledigt" : "weiter pruefen"}</Badge>
          <h2 className="mt-4 text-4xl font-black tracking-tight text-slate-950">{active.label}</h2>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-600">{active.detail}</p>
          <div className="mt-8 flex flex-wrap gap-3"><ButtonLink href={active.href}>Zum Bereich</ButtonLink><ButtonLink href="/admin/feedback" variant="secondary">Feedback erfassen</ButtonLink></div>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="rounded-3xl bg-white p-5 ring-1 ring-slate-200"><h3 className="font-black text-slate-950">Optik-Regel</h3><p className="mt-2 text-sm leading-6 text-slate-600">Weniger gleichartige Kacheln, klare Prioritaet, grosse Primaeraktion, sekundaere Infos dezenter.</p></div>
            <div className="rounded-3xl bg-white p-5 ring-1 ring-slate-200"><h3 className="font-black text-slate-950">Ablauf-Regel</h3><p className="mt-2 text-sm leading-6 text-slate-600">Jede Seite beantwortet: Was ist wichtig? Was ist der naechste Klick? Was passiert danach?</p></div>
          </div>
        </Card>
      </div>
    </>
  );
}

export function ReleaseNotesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Version & Support"
        title="Release Notes"
        subtitle="Damit Pilotkunden, Support und Betreiber immer wissen, welcher Stand laeuft und welche Aenderungen zuletzt ausgeliefert wurden."
        action={<ButtonLink href="/admin/launch-room">Launch Room</ButtonLink>}
      />
      <div className="grid gap-6 xl:grid-cols-[.9fr_1.1fr]">
        <Card className="bg-slate-950 p-7 text-white">
          <Badge tone="success">{cleanCheckRelease.stage}</Badge>
          <h2 className="mt-4 text-4xl font-black tracking-tight text-white">{cleanCheckRelease.name}</h2>
          <p className="mt-4 text-lg leading-8 text-slate-300">{cleanCheckRelease.summary}</p>
          <div className="mt-6 grid gap-3">
            {cleanCheckRelease.highlights.map((item) => <div key={item} className="rounded-2xl bg-white/10 p-4 text-sm font-bold text-white ring-1 ring-white/10">✓ {item}</div>)}
          </div>
        </Card>
        <div className="grid gap-4">
          {releaseReadinessItems.map((item) => <Link key={item.label} href={item.href} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:bg-slate-50"><div className="flex min-w-0 items-center justify-between gap-3"><div className="min-w-0"><h3 className="font-black text-slate-950">{item.label}</h3><p className="mt-1 text-sm font-semibold text-slate-500">{item.status}</p></div><Badge tone={item.tone}>{item.status}</Badge></div></Link>)}
        </div>
      </div>
      <div className="mt-6 grid gap-6">
        {releaseNotes.map((release) => <Card key={release.title}><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="text-2xl font-black text-slate-950">{release.title}</h3><p className="mt-1 text-sm font-bold text-slate-400">{release.date}</p></div><Badge tone="neutral">Changelog</Badge></div><ul className="mt-5 grid gap-2 sm:grid-cols-2">{release.items.map((item) => <li key={item} className="rounded-2xl bg-slate-50 p-3 text-sm font-semibold text-slate-700">{item}</li>)}</ul></Card>)}
      </div>
    </>
  );
}

export function ContinuousImprovementPage() {
  const known = useMemo(() => [
    { title: "Live-Infrastruktur", text: "Supabase Auth/RLS/Storage/Mail muessen in der echten Umgebung final abgenommen werden.", tone: "warning" as const, href: "/admin/live-mode" },
    { title: "Rechtliche Abnahme", text: "AV-Vertrag, Datenschutzerklaerung, TOMs und Loeschfristen sollten vor echten Kundendaten juristisch geprueft werden.", tone: "warning" as const, href: "/admin/privacy-center" },
    { title: "Echte Kundendaten", text: "Vor dem ersten Pilotkunden sollten Demo-Fallbacks im Production Mode gesperrt und Testnutzer je Rolle eingerichtet werden.", tone: "warning" as const, href: "/admin/go-live" },
    { title: "Produktlogik", text: "Die wichtigsten Funktionen sind jetzt gefuehrt; weitere Features sollten nur nach Pilotfeedback gebaut werden.", tone: "success" as const, href: "/admin/pilot" }
  ], []);
  return <><PageHeader eyebrow="Verbesserungsschleife" title="Was jetzt noch offen ist" subtitle="Codeseitig sind die groessten bekannten Produkt-/UX-Luecken adressiert. Neue Optimierung sollte ab jetzt aus echtem Pilotfeedback, Live-Logs und Nutzerbeobachtung entstehen." action={<ButtonLink href="/admin/feedback">Feedback sammeln</ButtonLink>} /><div className="grid gap-6 md:grid-cols-2">{known.map((item) => <Link key={item.title} href={item.href} className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"><Badge tone={item.tone}>{item.tone === "success" ? "bereit" : "extern pruefen"}</Badge><h2 className="mt-4 text-2xl font-black text-slate-950">{item.title}</h2><p className="mt-3 text-sm leading-6 text-slate-600">{item.text}</p></Link>)}</div><div className="mt-6"><EmptyState title="Keine weitere blinde Feature-Erweiterung empfohlen" text="Der naechste echte Qualitaetssprung entsteht durch Pilotdaten: Wo brechen Nutzer ab? Welche Buttons werden nicht verstanden? Welche Berichte ueberzeugen Kunden?" action={<ButtonLink href="/admin/launch-room" variant="secondary">Zum Launch Room</ButtonLink>} /></div></>;
}
