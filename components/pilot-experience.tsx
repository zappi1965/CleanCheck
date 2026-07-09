"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge, ButtonLink, Card, EmptyState, PageHeader, ProgressBar } from "./ui";
import { BrowserFrame, PhoneFrame, AppViewport } from "./device-frame";
import { useDemoState } from "@/lib/demo-state";
import { checklist, customers, serviceObjects } from "@/lib/demo-data";

type FeedbackType = "bug" | "idea" | "workflow" | "question";

const pilotSteps = [
  { id: "company", label: "Firma angelegt", href: "/admin/settings", owner: "Admin", done: true },
  { id: "customer", label: "Pilotkunde ausgewählt", href: "/admin/customers", owner: "Objektleitung", done: true },
  { id: "object", label: "erstes Objekt eingerichtet", href: "/admin/objects", owner: "Objektleitung", done: true },
  { id: "checklist", label: "Checkliste angepasst", href: "/admin/checklist-builder", owner: "Objektleitung", done: true },
  { id: "photos", label: "Pflichtfotos definiert", href: "/admin/rules", owner: "Qualität", done: false },
  { id: "employee", label: "Mitarbeiter eingeladen", href: "/admin/employee-access", owner: "Admin", done: false },
  { id: "qr", label: "QR-Code gedruckt", href: "/admin/qr-pro", owner: "Objektleitung", done: false },
  { id: "test", label: "erster Testeinsatz durchgeführt", href: "/employee/guided/shift-today", owner: "Team", done: false },
  { id: "report", label: "Pilotbericht freigegeben", href: "/admin/reports", owner: "Admin", done: false },
  { id: "review", label: "Review-Termin dokumentiert", href: "/admin/feedback", owner: "Betreiber", done: false }
];

const weeklyPlan = [
  ["Tag 1", "Objekt + Kunde anlegen", "/admin/go-live"],
  ["Tag 2", "Checkliste und Pflichtnachweise testen", "/admin/checklist-builder"],
  ["Tag 3", "Mitarbeiter-App im Objekt ausprobieren", "/employee"],
  ["Woche 2", "erste echten Berichte prüfen", "/admin/reports"],
  ["Woche 4", "Monatswert mit Auftraggeber teilen", "/customer/monthly"],
  ["Woche 12", "Pilotentscheidung vorbereiten", "/admin/billing"]
];

export function PilotModePage() {
  const [steps, setSteps] = useState(pilotSteps);
  const done = steps.filter((step) => step.done).length;
  const progress = Math.round((done / steps.length) * 100);
  const next = steps.find((step) => !step.done);

  function toggle(id: string) {
    setSteps((current) => current.map((step) => step.id === id ? { ...step, done: !step.done } : step));
  }

  return (
    <>
      <PageHeader eyebrow="Pilotmodus" title="Pilot sauber führen statt nur testen" subtitle="Der Pilotmodus zeigt Kunde, Objektleitung und Betreiber, ob der Test wirklich nutzbar ist: eingerichtet, genutzt, ausgewertet und entscheidungsreif." action={<ButtonLink href={next?.href || "/admin/billing"}>{next ? `Nächster Schritt: ${next.label}` : "Pilot abschließen"}</ButtonLink>} />
      <div className="grid gap-6 xl:grid-cols-[1.1fr_.9fr]">
        <Card className="bg-gradient-to-br from-sky-50 via-white to-teal-50">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div><Badge tone={progress >= 80 ? "success" : "info"}>Pilotfortschritt</Badge><h2 className="mt-3 text-4xl font-black tracking-tight text-slate-950">{progress}% startklar</h2><p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600">Bis zum zahlbaren Folgeauftrag zählt nicht die Anzahl der Features, sondern ob der Kunde seinen Arbeitsalltag wiedererkennt.</p></div>
            <div className="rounded-3xl bg-white/80 p-4 text-right ring-1 ring-white"><p className="text-sm font-bold text-slate-500">Pilotpaket</p><p className="text-2xl font-black text-slate-950">3 Monate</p><p className="text-xs font-semibold text-slate-500">5 Objekte · 10 Nutzer</p></div>
          </div>
          <div className="mt-6"><ProgressBar value={progress} /></div>
          <div className="mt-6 grid gap-3 md:grid-cols-2">
            {steps.map((step) => <div key={step.id} className="rounded-3xl border border-white/70 bg-white/80 p-4 shadow-sm"><div className="flex min-w-0 items-start justify-between gap-3"><Link href={step.href} className="min-w-0"><p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">{step.owner}</p><h3 className="mt-1 break-words text-base font-black text-slate-950">{step.label}</h3></Link><button onClick={() => toggle(step.id)} className={`shrink-0 rounded-2xl px-3 py-2 text-xs font-black ${step.done ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`}>{step.done ? "erledigt" : "offen"}</button></div><Link href={step.href} className="mt-3 inline-flex text-sm font-bold text-sky-700">öffnen →</Link></div>)}
          </div>
        </Card>
        <div className="grid gap-6"><Card><h2 className="text-2xl font-black">Pilot-Zeitplan</h2><div className="mt-5 space-y-3">{weeklyPlan.map(([time, task, href]) => <Link key={time} href={href} className="flex items-center justify-between gap-4 rounded-2xl bg-slate-50 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-sky-50 hover:text-sky-800"><span><b>{time}</b><br/><span className="font-semibold text-slate-500">{task}</span></span><span>→</span></Link>)}</div></Card><Card><h2 className="text-2xl font-black">Entscheidungskriterien</h2><div className="mt-4 grid gap-3">{["wurden echte Einsätze dokumentiert?", "wurden Mängel schneller sichtbar?", "hat der Auftraggeber Berichte genutzt?", "spart die Objektleitung Rückfragen?"].map((item) => <div key={item} className="rounded-2xl bg-teal-50 px-4 py-3 text-sm font-bold text-teal-900">✓ {item}</div>)}</div></Card></div>
      </div>
    </>
  );
}

export function OnboardingWizardPage() {
  const [active, setActive] = useState(0);
  const steps = [
    { title: "Kunde wählen", text: "Starte mit einem echten Auftraggeber, bei dem Nachweise spürbaren Wert bringen.", href: "/admin/customers", cta: "Kunden öffnen" },
    { title: "Objekt konfigurieren", text: "Lege Bereiche, Räume, QR-Code und Sichtbarkeit fest.", href: "/admin/objects", cta: "Objekt anlegen" },
    { title: "Checkliste passend machen", text: "Wähle Aufgaben, Pflichtfotos und Kommentarregeln.", href: "/admin/checklist-builder", cta: "Checkliste bauen" },
    { title: "Mitarbeiter zuweisen", text: "Rolle, Sprache und Objektzugriff werden im Pilot dokumentiert.", href: "/admin/employee-access", cta: "Zugriff zuweisen" },
    { title: "Testeinsatz starten", text: "Öffne die Mitarbeiter-App und prüfe den Flow im Objekt.", href: "/employee/guided/shift-today", cta: "Testeinsatz öffnen" }
  ];
  const current = steps[active];
  return <><PageHeader title="Einrichtungs-Wizard" subtitle="Ein geführter Ablauf für kleine Betriebe: weniger Menüsuche, mehr nächste Aktion." action={<ButtonLink href={current.href}>{current.cta}</ButtonLink>} /><div className="grid gap-6 xl:grid-cols-[24rem_1fr]"><Card><p className="text-sm font-bold text-sky-600">Schritt {active + 1} von {steps.length}</p><ProgressBar value={((active + 1) / steps.length) * 100} /><div className="mt-5 space-y-2">{steps.map((step, index) => <button key={step.title} onClick={() => setActive(index)} className={`w-full rounded-2xl px-4 py-3 text-left text-sm font-bold ${active === index ? "bg-sky-500 text-white" : "bg-slate-50 text-slate-700"}`}>{index + 1}. {step.title}</button>)}</div></Card><Card className="bg-gradient-to-br from-white via-sky-50/40 to-teal-50/60"><Badge tone="info">Nächste Aktion</Badge><h2 className="mt-4 text-4xl font-black tracking-tight text-slate-950">{current.title}</h2><p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600">{current.text}</p><div className="mt-8 flex flex-wrap gap-3"><ButtonLink href={current.href}>{current.cta}</ButtonLink><button onClick={() => setActive(Math.min(steps.length - 1, active + 1))} className="rounded-2xl bg-white px-5 py-3 text-sm font-bold text-slate-900 ring-1 ring-slate-200">Als erledigt markieren</button></div><div className="mt-8 grid gap-4 md:grid-cols-3">{[[customers.length, "Kunden"], [serviceObjects.length, "Objekte"], [checklist.tasks.length, "Aufgaben"]].map(([value, label]) => <div key={label} className="rounded-3xl bg-white/80 p-5 ring-1 ring-white"><p className="text-3xl font-black text-slate-950">{value}</p><p className="text-sm font-semibold text-slate-500">{label} im Demo-Datensatz</p></div>)}</div></Card></div></>;
}

export function FeedbackCenterPage({ audience = "admin" }: { audience?: "admin" | "customer" }) {
  const [status, setStatus] = useState("Bereit für Pilotfeedback.");
  const [items, setItems] = useState<{ id: string; type: FeedbackType; subject: string; body: string; status: string; createdAt: string }[]>([]);
  async function submit(formData: FormData) { const body = Object.fromEntries(formData); setStatus("Feedback wird gespeichert …"); const response = await fetch("/api/feedback", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...body, audience }) }); const payload = await response.json(); if (payload.ok) { setItems((current) => [payload.item, ...current]); setStatus("Feedback gespeichert und als Pilotpunkt markiert."); } else { setStatus("Feedback konnte nicht gespeichert werden. Bitte erneut versuchen."); } }
  return <><PageHeader title="Feedback & Support" subtitle="Pilotkunden können Bugs, Ablaufprobleme und Verbesserungen direkt im Produkt melden — inklusive Kontext und Status." action={<ButtonLink href={audience === "customer" ? "/customer" : "/admin/pilot"} variant="secondary">Zurück</ButtonLink>} /><div className="grid gap-6 xl:grid-cols-[.9fr_1.1fr]"><Card><h2 className="text-2xl font-black">Meldung erstellen</h2><form action={submit} className="mt-5 grid gap-3"><select name="type" className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold"><option value="bug">Bug / UI-Problem</option><option value="workflow">Ablauf unklar</option><option value="idea">Verbesserungsidee</option><option value="question">Rückfrage</option></select><input name="subject" required placeholder="Kurzer Titel" className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold" /><textarea name="body" required rows={7} placeholder="Was ist passiert? Was hättest du erwartet?" className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold" /><input name="route" defaultValue="/current-page" className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-500" /><button type="submit" className="rounded-2xl bg-sky-500 px-5 py-3 text-sm font-black text-white">Feedback senden</button></form><p className="mt-4 rounded-2xl bg-teal-50 p-3 text-sm font-bold text-teal-900">{status}</p></Card><Card><h2 className="text-2xl font-black">Pilot-Feedbackliste</h2><p className="mt-2 text-sm leading-6 text-slate-500">Meldungen sind nicht nur Support, sondern Produktentwicklung. So erkennst du, welche Abläufe wirklich stören.</p><div className="mt-5 grid gap-3">{items.map((item) => <div key={item.id} className="rounded-2xl border border-slate-200 p-4"><Badge tone={item.status === "offen" ? "warning" : "success"}>{item.status}</Badge><h3 className="mt-2 font-black text-slate-950">{item.subject}</h3><p className="mt-1 text-sm leading-6 text-slate-600">{item.body}</p><p className="mt-2 text-xs font-bold text-slate-400">{item.type} · {new Date(item.createdAt).toLocaleString("de-DE")}</p></div>)}{!items.length && <EmptyState title="Noch kein Feedback in dieser Sitzung" text="Sobald ein Pilotkunde etwas meldet, erscheint es hier mit Status, Route und Kategorie." action={<ButtonLink href="/admin/messages" variant="secondary">Support-Verlauf öffnen</ButtonLink>} />}</div></Card></div></>;
}

export function FormStatesPage() {
  const [saved, setSaved] = useState("Noch nicht gespeichert");
  const [name, setName] = useState("Büro Müller GmbH");
  const dirty = name !== "Büro Müller GmbH";
  return <><PageHeader title="Formularzustände & Empty States" subtitle="Alle produktiven Formulare sollen gleich reagieren: Laden, Validieren, Speichern, Fehler, leerer Zustand und Zurücksetzen." /><div className="grid gap-6 xl:grid-cols-[1fr_.9fr]"><Card><h2 className="text-2xl font-black">Standard-Formularmuster</h2><div className="mt-5 grid gap-4"><label className="grid gap-2 text-sm font-bold text-slate-700">Objektname<input value={name} onChange={(event) => setName(event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3" /></label>{name.length < 3 && <p className="rounded-2xl bg-rose-50 p-3 text-sm font-bold text-rose-700">Der Objektname muss mindestens 3 Zeichen haben.</p>}<div className="flex flex-wrap gap-3"><button disabled={name.length < 3} onClick={() => setSaved(`Gespeichert um ${new Date().toLocaleTimeString("de-DE")}`)} className="rounded-2xl bg-sky-500 px-5 py-3 text-sm font-black text-white disabled:opacity-40">Speichern</button><button onClick={() => { setName("Büro Müller GmbH"); setSaved("Änderungen verworfen"); }} className="rounded-2xl bg-white px-5 py-3 text-sm font-bold text-slate-900 ring-1 ring-slate-200">Änderungen verwerfen</button></div><p className={`rounded-2xl p-3 text-sm font-bold ${dirty ? "bg-amber-50 text-amber-900" : "bg-teal-50 text-teal-900"}`}>{dirty ? "Ungespeicherte Änderungen vorhanden" : saved}</p></div></Card><div className="grid gap-6"><EmptyState title="Noch keine Berichte" text="Erstelle den ersten Testeinsatz. Danach erzeugt CleanCheck automatisch einen Bericht mit Nachweisen." action={<ButtonLink href="/employee/guided/shift-today">Testeinsatz starten</ButtonLink>} /><EmptyState title="Noch keine Mängel" text="Wenn im Einsatz ein Problem gemeldet wird, erscheint es hier direkt als Aufgabe, Maßnahme oder Zusatzangebot." action={<ButtonLink href="/employee/defects/new" variant="secondary">Problem melden</ButtonLink>} /></div></div></>;
}

export function ProductScreenshotsLandingSection() {
  const { state } = useDemoState();
  const doneTasks = state.completedTaskIds.length;
  return <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"><div className="mb-10 max-w-3xl"><p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-sky-600">Echte Produktansichten</p><h2 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Nicht nur Versprechen — der Pilot zeigt echte Arbeitsbildschirme.</h2><p className="mt-4 text-lg leading-8 text-slate-600">Die Landingpage führt direkt in die relevanten Ansichten: Mitarbeiter-App, Tagesleitstand, Kundenwert und Pilotfortschritt.</p></div><div className="grid items-center gap-8 xl:grid-cols-[.85fr_1.15fr]"><PhoneFrame className="hero-phone-wide"><AppViewport><div className="phone-status-bar"><span>09:41</span><span>5G</span></div><div className="px-4 pt-16"><Badge tone="success">Mitarbeiter-App</Badge><h3 className="mt-4 text-3xl font-black tracking-tight text-slate-950">Was muss ich jetzt tun?</h3><div className="mt-5 rounded-[30px] bg-slate-950 p-5 text-white"><p className="text-sm text-white/70">Büro Müller GmbH</p><h4 className="mt-2 text-2xl font-black">{doneTasks}/5 Aufgaben erledigt</h4><div className="mt-4"><ProgressBar value={(doneTasks / 5) * 100} /></div></div><div className="mt-4 grid gap-3"><Link href="/employee/guided/shift-today" className="rounded-2xl bg-sky-500 px-5 py-4 text-center font-black text-white">Einsatz fortsetzen</Link><Link href="/employee/defects/new" className="rounded-2xl bg-amber-50 px-5 py-4 text-center font-black text-amber-900">Problem melden</Link></div></div></AppViewport></PhoneFrame><BrowserFrame><div className="grid gap-4 p-5 lg:grid-cols-2">{[{ href: "/admin/day", title: "Tagesleitstand", text: "Risiken zuerst: überfällige Einsätze, fehlende Nachweise, offene Berichte." }, { href: "/admin/pilot", title: "Pilotmodus", text: "Fortschritt, Review-Termine und Entscheidungskriterien für die Testphase." }, { href: "/customer/monthly", title: "Kundenwert", text: "Monatsleistung, Fotobelege, Mängelquote und Qualitätsverlauf." }, { href: "/admin/feedback", title: "Feedback", text: "Pilotkunden melden Bugs und Ablaufprobleme direkt im Produkt." }].map((item) => <Link key={item.href} href={item.href} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 hover:bg-sky-50"><Badge tone="info">Ansicht</Badge><h3 className="mt-3 text-xl font-black text-slate-950">{item.title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{item.text}</p></Link>)}</div></BrowserFrame></div></section>;
}
