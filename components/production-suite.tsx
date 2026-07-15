"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useDemoState } from "@/lib/demo-state";
import { areas, checklist, serviceObjects } from "@/lib/demo-data";
import { reportTemplates } from "@/lib/report-templates";
import { materialSeed } from "@/lib/materials";
import { Badge, ButtonLink, Card, KpiCard, PageHeader, ProgressBar } from "./ui";

type Tone = "success" | "warning" | "danger" | "info" | "neutral";

function toneFor(status: string): Tone {
  const value = status.toLowerCase();
  if (value.includes("aktiv") || value.includes("bereit") || value.includes("pass") || value.includes("ok")) return "success";
  if (value.includes("fehlt") || value.includes("blockiert") || value.includes("kritisch") || value.includes("missing")) return "danger";
  if (value.includes("offen") || value.includes("pilot") || value.includes("warn") || value.includes("low")) return "warning";
  return "info";
}

function nowLabel() {
  return new Intl.DateTimeFormat("de-DE", { dateStyle: "short", timeStyle: "short" }).format(new Date());
}

export function LiveModeHardeningPage() {
  const [checks, setChecks] = useState([
    { id: "live-mode", label: "Live-Modus erzwingen", status: "pilot", detail: "Demo-Aktionen werden in Production sichtbar markiert und API-seitig blockierbar." },
    { id: "supabase", label: "Supabase verbunden", status: "offen", detail: "ENV und RLS-Test müssen im echten Projekt grün sein." },
    { id: "storage", label: "Private Storage Buckets", status: "offen", detail: "Fotos, Signaturen, Reports und Voice Notes dürfen nicht öffentlich sein." },
    { id: "auth", label: "Auth/Rollen", status: "pilot", detail: "Rollen sind vorbereitet; echte Nutzer werden live geprüft." },
    { id: "mail", label: "Einladungen & Reports per Mail", status: "offen", detail: "Resend/Postmark verbinden, dann Einladungen aktivieren." }
  ]);
  const score = Math.round((checks.filter((item) => item.status !== "offen").length / checks.length) * 100);
  function simulate() {
    setChecks((items) => items.map((item) => item.id === "supabase" || item.id === "storage" ? { ...item, status: "pilot", detail: `${item.detail} · Prüfung lokal vorbereitet um ${nowLabel()}` } : item));
  }
  return <>
    <PageHeader title="Live-Modus-Härtung" subtitle="Alle kritischen Funktionen unterscheiden Demo, Pilot und Live. Im Live-Modus dürfen keine Scheinspeicherungen mehr unbemerkt passieren." action={<button onClick={simulate} className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-bold text-white">Live-Checks simulieren</button>} />
    <div className="grid gap-4 md:grid-cols-4"><KpiCard label="Live-Readiness" value={`${score}%`} tone={score >= 80 ? "success" : "warning"} /><KpiCard label="Demo-Fallback" value="blockierbar" tone="success" /><KpiCard label="RLS" value="Testmatrix" tone="info" /><KpiCard label="Storage" value="private" tone="warning" /></div>
    <Card className="mt-6 border-slate-950 bg-slate-950 text-white"><div className="flex flex-wrap items-start justify-between gap-4"><div><Badge tone="neutral">Strikter Produktivschutz</Badge><h2 className="mt-3 text-2xl font-black">Live-Aktionen dürfen nicht mehr unbemerkt in Demo-State fallen.</h2><p className="mt-2 max-w-3xl text-sm leading-7 text-slate-300">Die neue API /api/live-mode/strict-check liefert einen harten Blocker-Status für App-URL, Supabase, Demo-Fallback, Auth, Proof-Regeln und RLS-Testmodus.</p></div><Link href="/api/live-mode/strict-check" className="rounded-2xl bg-white px-5 py-3 text-sm font-black text-slate-950">Strict-Check öffnen</Link></div></Card>
    <Card className="mt-6"><h2 className="text-2xl font-black">Go-Live Gates</h2><div className="mt-5 grid gap-3">{checks.map((item)=><div key={item.id} className="rounded-3xl border border-slate-200 bg-white p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><Badge tone={toneFor(item.status)}>{item.status}</Badge><h3 className="mt-2 text-lg font-black">{item.label}</h3><p className="mt-1 text-sm leading-6 text-slate-500">{item.detail}</p></div><Link href="/admin/technical-ops" className="rounded-2xl bg-slate-50 px-4 py-3 text-sm font-bold text-slate-700">Prüfen →</Link></div></div>)}</div></Card>
  </>;
}

export function GuidedGoLiveOnboardingPage() {
  const [done, setDone] = useState<string[]>([]);
  const [status, setStatus] = useState("Einrichtungsfortschritt wird geladen …");
  const [saving, setSaving] = useState(false);
  const steps = [
    { id: "company", title: "Firma anlegen", href: "/admin/settings", detail: "Name, Logo, Sprache, Zeitzone, Datenschutzstatus." },
    { id: "customer", title: "Kunden anlegen", href: "/admin/customers", detail: "Auftraggeber mit Ansprechpartner und Portalzugriff." },
    { id: "object", title: "Objekt anlegen", href: "/admin/objects", detail: "Adresse, Objekttyp, QR-Modus, Foto- und Signaturpflicht." },
    { id: "areas", title: "Räume/Bereiche definieren", href: "/admin/areas", detail: "Eingang, WC, Küche, Treppenhaus, Ferienwohnung etc." },
    { id: "checklist", title: "Checkliste auswählen", href: "/admin/checklists", detail: "Aufgaben, Pflichtfotos, Kommentare und Mangelkategorien." },
    { id: "photos", title: "Pflichtfotos festlegen", href: "/admin/rules", detail: "Nachweisregeln pro Aufgabe/Bereich." },
    { id: "employee", title: "Mitarbeiter einladen", href: "/admin/employee-access", detail: "Rolle, Sprache und Objektzugriff." },
    { id: "schedule", title: "Ersten Einsatz planen", href: "/admin/schedules", detail: "Startzeit, Wiederholung, Vertretung, Benachrichtigung." },
    { id: "qr", title: "QR-Code drucken", href: "/admin/qr-center", detail: "Objekt- oder Raum-QR für laminierten Aushang." },
    { id: "test", title: "Testlauf starten", href: "/employee", detail: "Einmal Check-in bis Bericht komplett durchspielen." }
  ];
  const progress = Math.round((done.length / steps.length) * 100);

  useEffect(() => {
    fetch("/api/onboarding/progress", { cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.message || "Fortschritt konnte nicht geladen werden.");
        setDone(Array.isArray(payload.completed) ? payload.completed : []);
        setStatus(payload.completed?.length ? "Fortschritt geladen. Fahre beim nächsten offenen Schritt fort." : "Starte mit dem ersten echten Objekt und führe dich bis zum Testeinsatz.");
      })
      .catch((error) => setStatus(error instanceof Error ? error.message : "Fortschritt konnte nicht geladen werden."));
  }, []);

  async function persist(completed: string[], message: string) {
    setSaving(true);
    setDone(completed);
    setStatus("Speichert …");
    try {
      const response = await fetch("/api/onboarding/progress", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ completed }) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || "Speichern fehlgeschlagen.");
      setStatus(message);
      window.dispatchEvent(new CustomEvent("cleancheck-toast", { detail: { tone: "success", message } }));
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Speichern fehlgeschlagen.");
      window.dispatchEvent(new CustomEvent("cleancheck-toast", { detail: { tone: "danger", message: "Onboarding-Fortschritt konnte nicht gespeichert werden." } }));
    } finally {
      setSaving(false);
    }
  }

  function mark(id: string) {
    const completed = done.includes(id) ? done.filter((item) => item !== id) : [...done, id];
    void persist(completed, `${steps.find((item) => item.id === id)?.title} ${done.includes(id) ? "wieder geöffnet" : "abgeschlossen"}.`);
  }

  function completeAll() {
    void persist(steps.map((step) => step.id), "Dein erstes Objekt ist einsatzbereit. Starte jetzt den Testlauf oder lade echte Nutzer ein.");
  }

  return <>
    <PageHeader title="Geführtes Onboarding" subtitle="Vom leeren Account bis zum ersten realistischen Testeinsatz — Fortschritt wird mandantenbezogen gespeichert." action={<button disabled={saving} onClick={completeAll} className="w-full rounded-2xl bg-teal-500 px-5 py-3 text-sm font-bold text-white disabled:cursor-wait disabled:opacity-60 sm:w-auto">{saving ? "Speichert …" : "Demo-Setup als einsatzbereit markieren"}</button>} />
    <Card className="mb-6"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-2xl font-black">Einrichtung bis Testeinsatz</h2><p className="mt-1 text-sm leading-6 text-slate-500">{status}</p></div><Badge tone={progress === 100 ? "success" : "warning"}>{progress}%</Badge></div><div className="mt-4"><ProgressBar value={progress}/></div><p className="mt-3 text-xs font-semibold text-slate-500">{done.length} von {steps.length} Schritten abgeschlossen</p></Card>
    <div className="grid gap-4 lg:grid-cols-2">{steps.map((step, index) => {
      const active = done.includes(step.id);
      return <Card key={step.id} className={active ? "border-teal-200 bg-teal-50/60" : ""}><div className="flex min-w-0 items-start gap-3 sm:gap-4"><button disabled={saving} onClick={() => mark(step.id)} aria-label={`${step.title} ${active ? "wieder öffnen" : "abschließen"}`} className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-sm font-black disabled:opacity-50 ${active ? "bg-teal-500 text-white" : "bg-slate-100 text-slate-500"}`}>{active ? "✓" : index + 1}</button><div className="min-w-0 flex-1"><h3 className="text-lg font-black">{step.title}</h3><p className="mt-1 text-sm leading-6 text-slate-500">{step.detail}</p><div className="mt-3 grid gap-2 sm:flex sm:flex-wrap"><Link href={step.href} className="rounded-2xl bg-white px-4 py-3 text-center text-sm font-bold text-sky-700 ring-1 ring-sky-100">Modul öffnen</Link><button disabled={saving} onClick={() => mark(step.id)} className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-bold text-white disabled:opacity-50">{active ? "Wieder öffnen" : "Als erledigt markieren"}</button></div></div></div></Card>;
    })}</div>
  </>;
}

export function EmployeeAccessManagementPage() {
  const [status, setStatus] = useState("Einladungen sind vorbereitet. Im Live-Modus wird daraus ein echter Auth-/Mail-Flow.");
  const [selectedObject, setSelectedObject] = useState(serviceObjects[0].id);
  const [invites, setInvites] = useState([
    { email: "anna@saubernord.demo", role: "employee", language: "pl", object: "Büro Müller GmbH", status: "aktiv" },
    { email: "viktor@saubernord.demo", role: "employee", language: "uk", object: "Praxis Schmidt", status: "eingeladen" }
  ]);
  async function invite(formData: FormData) {
    const entry = {
      email: String(formData.get("email") || ""),
      role: String(formData.get("role") || "employee"),
      language: String(formData.get("language") || "de"),
      object: serviceObjects.find((item)=>item.id === selectedObject)?.name || "Objekt",
      status: "eingeladen"
    };
    if (!entry.email.includes("@")) { setStatus("Bitte eine gültige E-Mail-Adresse eintragen."); return; }
    setInvites((current) => [entry, ...current]);
    setStatus(`Einladung vorbereitet für ${entry.email}. Objektzugriff: ${entry.object}.`);
    await fetch("/api/employees/invite", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(entry) }).catch(() => undefined);
  }
  return <>
    <PageHeader title="Mitarbeiter & Objektzugriffe" subtitle="Einladen, Rolle wählen, Sprache setzen, Objektzugriff zuweisen und Änderungen auditierbar machen." />
    <div className="grid gap-6 xl:grid-cols-[28rem_1fr]">
      <Card><h2 className="text-xl font-black">Einladung erstellen</h2><p className="mt-2 text-sm leading-6 text-slate-500">{status}</p><form action={invite} className="mt-5 grid gap-3"><input name="email" type="email" placeholder="mitarbeiter@firma.de" className="rounded-2xl border border-slate-200 px-4 py-3" /><select name="role" className="rounded-2xl border border-slate-200 px-4 py-3"><option value="employee">Mitarbeiter</option><option value="team_lead">Objektleiter</option><option value="service_admin">Admin</option></select><select name="language" className="rounded-2xl border border-slate-200 px-4 py-3"><option value="de">Deutsch</option><option value="pl">Polnisch</option><option value="uk">Ukrainisch</option><option value="ru">Russisch</option><option value="en">Englisch</option></select><select value={selectedObject} onChange={(e)=>setSelectedObject(e.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3">{serviceObjects.map((object)=><option key={object.id} value={object.id}>{object.name}</option>)}</select><button type="submit" className="rounded-2xl bg-sky-500 px-5 py-3 font-bold text-white">Einladung vorbereiten</button></form></Card>
      <Card><h2 className="text-xl font-black">Zugriffe & Status</h2><div className="mt-5 overflow-auto rounded-2xl border border-slate-200"><table className="w-full min-w-[720px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">E-Mail</th><th className="px-4 py-3">Rolle</th><th className="px-4 py-3">Sprache</th><th className="px-4 py-3">Objekt</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Aktion</th></tr></thead><tbody>{invites.map((invite, index)=><tr key={`${invite.email}-${index}`} className="border-t border-slate-100"><td className="px-4 py-3 font-bold">{invite.email}</td><td className="px-4 py-3">{invite.role}</td><td className="px-4 py-3">{invite.language}</td><td className="px-4 py-3">{invite.object}</td><td className="px-4 py-3"><Badge tone={toneFor(invite.status)}>{invite.status}</Badge></td><td className="px-4 py-3"><button onClick={()=>setStatus(`Zugriff für ${invite.email} auditierbar geändert.`)} className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold">Zugriff prüfen</button></td></tr>)}</tbody></table></div></Card>
    </div>
  </>;
}

export function AdvancedChecklistBuilderPage() {
  const [items, setItems] = useState(checklist.tasks.map((task, index) => ({ ...task, sort: index + 1 })));
  const [status, setStatus] = useState("Checkliste geladen. Änderungen sind als Editor-Flow vorbereitet.");
  function move(id: string, direction: -1 | 1) {
    setItems((current) => {
      const index = current.findIndex((item) => item.id === id);
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setStatus("Reihenfolge aktualisiert.");
  }
  return <>
    <PageHeader title="Checklisten-Builder" subtitle="Aufgaben sortieren, Pflichtfotos setzen, Kommentare erzwingen und Vorlagen speichern." action={<ButtonLink href="/admin/checklists">Checklisten-Liste öffnen</ButtonLink>} />
    <div className="grid gap-6 xl:grid-cols-[1fr_24rem]"><Card><h2 className="text-xl font-black">Aufgaben bearbeiten</h2><p className="mt-2 text-sm text-slate-500">{status}</p><div className="mt-5 grid gap-3">{items.map((task, index)=><div key={task.id} className="rounded-3xl border border-slate-200 p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><Badge tone={task.required ? "warning" : "neutral"}>{task.required ? "Pflicht" : "optional"}</Badge><h3 className="mt-2 text-lg font-black">{index + 1}. {task.title}</h3><p className="mt-1 text-sm leading-6 text-slate-500">{task.description}</p><p className="mt-2 text-xs font-bold text-slate-400">Foto: {task.photoMode} · min. {task.minPhotos} · {task.estimatedMinutes} Min.</p></div><div className="flex gap-2"><button onClick={()=>move(task.id, -1)} className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold">↑</button><button onClick={()=>move(task.id, 1)} className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold">↓</button></div></div></div>)}</div></Card><Card><h2 className="text-xl font-black">Regeln</h2><div className="mt-4 space-y-3">{["Pflichtfoto bei Sanitär", "Kommentar bei Mangel erzwingen", "Vorher/Nachher für Ferienwohnung", "Check-out blockieren bei fehlenden Nachweisen", "Vorlage duplizieren"].map((item)=><label key={item} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3 text-sm font-semibold"><input type="checkbox" defaultChecked={item.includes("Pflicht") || item.includes("blockieren")} onChange={()=>setStatus(`${item} aktualisiert.`)} />{item}</label>)}</div><button onClick={()=>setStatus("Vorlage gespeichert und für neue Objekte verfügbar.")} className="mt-5 w-full rounded-2xl bg-teal-500 px-5 py-3 font-bold text-white">Vorlage speichern</button></Card></div>
  </>;
}

export function AdvancedQrCenterPage() {
  const [status, setStatus] = useState("QR-Codes können pro Objekt oder Raum vorbereitet, deaktiviert und als Druckbogen genutzt werden.");
  const rows = serviceObjects.flatMap((object) => {
    const objectAreas = areas.filter((area) => area.objectId === object.id).slice(0, 2);
    return [{ id: object.id, type: "Objekt", name: object.name, token: object.qrCodeToken }, ...objectAreas.map((area) => ({ id: area.id, type: "Raum", name: `${object.name} · ${area.name}`, token: `cc_${area.id}` }))];
  });
  return <>
    <PageHeader title="QR-Center Pro" subtitle="Objekt-QR, Raum-QR, Scan-Historie, Deaktivierung und laminiertaugliche PDF-Bögen." action={<button onClick={()=>setStatus("Druckbogen mit Objekt- und Raum-QRs vorbereitet.")} className="rounded-2xl bg-sky-500 px-5 py-3 text-sm font-bold text-white">PDF-Bogen vorbereiten</button>} />
    <Card><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-black">QR-Codes</h2><Badge tone="info">{status}</Badge></div><div className="mt-5 grid gap-3 lg:grid-cols-2">{rows.map((row)=><div key={`${row.type}-${row.id}`} className="rounded-3xl border border-slate-200 bg-white p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><Badge tone={row.type === "Objekt" ? "info" : "neutral"}>{row.type}</Badge><h3 className="mt-2 font-black">{row.name}</h3><p className="mt-1 break-all text-xs text-slate-500">{row.token}</p></div><div className="grid h-20 w-20 place-items-center rounded-2xl bg-slate-950 text-xs font-black text-white">QR</div></div><div className="mt-4 flex flex-wrap gap-2"><Link href={`/api/qr/${encodeURIComponent(row.id)}`} className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold">Ansehen</Link><button onClick={()=>setStatus(`${row.name} neu generiert.`)} className="rounded-xl bg-sky-50 px-3 py-2 text-xs font-bold text-sky-700">Neu generieren</button><button onClick={()=>setStatus(`${row.name} deaktiviert. Alte Ausdrucke werden im Live-Modus ungültig.`)} className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">Deaktivieren</button></div></div>)}</div></Card>
  </>;
}

export function ReportTemplatesAndMonthlyPage() {
  const { state } = useDemoState();
  const [status, setStatus] = useState("Berichtsvorlagen und Monatsbericht sind vorbereitet.");
  const monthly = { shifts: 128, score: 94, defects: state.defects.length + 14, fixed: 14, photos: state.photos.length + 410 };
  return <>
    <PageHeader title="Berichtsvorlagen & Monatsbericht" subtitle="Professionelle Berichte mit Branding, Freigabehistorie und automatischer Monatszusammenfassung." action={<button onClick={()=>setStatus("Monatsbericht erzeugt und als Freigabe-Entwurf gespeichert.")} className="rounded-2xl bg-teal-500 px-5 py-3 text-sm font-bold text-white">Monatsbericht erzeugen</button>} />
    <div className="grid gap-4 md:grid-cols-5"><KpiCard label="Einsätze" value={`${monthly.shifts}`} /><KpiCard label="Qualität" value={`${monthly.score}%`} tone="success" /><KpiCard label="Mängel" value={`${monthly.defects}`} tone="warning" /><KpiCard label="gelöst" value={`${monthly.fixed}`} tone="success" /><KpiCard label="Fotos" value={`${monthly.photos}`} /></div>
    <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_.9fr]"><Card><h2 className="text-xl font-black">Vorlagen</h2><div className="mt-5 grid gap-3">{reportTemplates.map((tpl)=><div key={tpl.id} className="rounded-3xl border border-slate-200 p-4"><div className="flex flex-wrap justify-between gap-3"><div><Badge tone={tpl.default ? "success" : "info"}>{tpl.audience}</Badge><h3 className="mt-2 text-lg font-black">{tpl.name}</h3><p className="mt-1 text-sm text-slate-500">{tpl.branding}</p></div><button onClick={()=>setStatus(`${tpl.name} als aktive Vorlage gesetzt.`)} className="h-fit rounded-2xl bg-slate-950 px-4 py-3 text-sm font-bold text-white">Aktivieren</button></div><p className="mt-3 text-sm leading-6 text-slate-500">{tpl.sections.join(" · ")}</p></div>)}</div></Card><Card><h2 className="text-xl font-black">Management-Zusammenfassung</h2><p className="mt-3 rounded-3xl bg-slate-50 p-5 leading-7 text-slate-600">Im aktuellen Monat wurden {monthly.shifts} Einsätze durchgeführt. Der durchschnittliche Qualitätsscore liegt bei {monthly.score} %. {monthly.defects} Mängel wurden erkannt, {monthly.fixed} davon bereits behoben. Die Fotodokumentation umfasst {monthly.photos} Nachweise.</p><div className="mt-5 flex flex-wrap gap-2"><button onClick={()=>setStatus("Kundenversion vorbereitet.")} className="rounded-2xl bg-sky-500 px-4 py-3 text-sm font-bold text-white">Kundenversion</button><button onClick={()=>setStatus("Interne Version mit Audit-Hinweisen vorbereitet.")} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-bold">Intern</button></div><p className="mt-4 text-sm font-semibold text-teal-700">{status}</p></Card></div>
  </>;
}

export function DefectQuoteWorkflowPage() {
  const { state } = useDemoState();
  const [status, setStatus] = useState("Wandle Mängel in Aufgaben, Kundenmaßnahmen oder Zusatzangebote um.");
  return <>
    <PageHeader title="Mangel → Angebot" subtitle="Aus erkannten Problemen werden nachvollziehbare Maßnahmen und optionale Zusatzleistungen." />
    <div className="grid gap-4">{state.defects.map((defect)=><Card key={defect.id}><div className="flex flex-wrap items-start justify-between gap-4"><div className="min-w-0"><Badge tone={defect.priority === "Hoch" ? "danger" : "warning"}>{defect.priority}</Badge><h2 className="mt-2 text-xl font-black">{defect.title}</h2><p className="mt-1 text-sm leading-6 text-slate-500">{defect.description}</p><p className="mt-2 text-xs font-bold text-slate-400">Status: {defect.status} · Zusatzleistung {defect.potentialExtraService ? "möglich" : "nicht nötig"}</p></div><div className="flex flex-wrap gap-2"><button onClick={()=>setStatus(`${defect.title}: interne Aufgabe erstellt.`)} className="rounded-2xl bg-slate-100 px-4 py-3 text-sm font-bold">Aufgabe</button><button onClick={()=>setStatus(`${defect.title}: Kundenmaßnahme vorbereitet.`)} className="rounded-2xl bg-sky-50 px-4 py-3 text-sm font-bold text-sky-700">Kunde informieren</button><button onClick={()=>setStatus(`${defect.title}: Angebot über 89 € netto vorbereitet.`)} className="rounded-2xl bg-teal-500 px-4 py-3 text-sm font-bold text-white">Angebot erzeugen</button></div></div></Card>)}</div><Card className="mt-6 border-teal-200 bg-teal-50"><Badge tone="success">Status</Badge><p className="mt-2 font-bold text-teal-900">{status}</p></Card>
  </>;
}

export function MaterialManagementPage() {
  const [items, setItems] = useState(materialSeed);
  const [status, setStatus] = useState("Materialmeldungen können direkt aus der Mitarbeiter-App in Bestellungen überführt werden.");
  function reorder(id: string) {
    setItems((current) => current.map((item) => item.id === id ? { ...item, stock: item.reorderAt + 6, status: "ok" } : item));
    setStatus("Nachbestellung als Aufgabe vorbereitet und Bestand in der Demo aktualisiert.");
  }
  return <>
    <PageHeader title="Material & Verbrauch" subtitle="Material fehlt melden, Bestand je Objekt sehen und Nachbestellungen auslösen." />
    <div className="grid gap-4 md:grid-cols-3"><KpiCard label="kritisch" value={`${items.filter((i)=>i.status === "missing").length}`} tone="danger" /><KpiCard label="niedrig" value={`${items.filter((i)=>i.status === "low").length}`} tone="warning" /><KpiCard label="Bestand ok" value={`${items.filter((i)=>i.status === "ok").length}`} tone="success" /></div>
    <Card className="mt-6"><div className="flex flex-wrap justify-between gap-3"><h2 className="text-xl font-black">Bestände</h2><Badge tone="info">{status}</Badge></div><div className="mt-5 grid gap-3">{items.map((item)=><div key={item.id} className="rounded-3xl border border-slate-200 p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><Badge tone={toneFor(item.status)}>{item.status}</Badge><h3 className="mt-2 font-black">{item.name}</h3><p className="text-sm text-slate-500">Bestand: {item.stock} {item.unit} · Nachbestellen ab {item.reorderAt}</p></div><button onClick={()=>reorder(item.id)} className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-bold text-white">Nachbestellen</button></div></div>)}</div></Card>
  </>;
}

export function VisibleAuditTrailPage() {
  const { state } = useDemoState();
  const [filter, setFilter] = useState("");
  const filtered = useMemo(() => state.auditLogs.filter((item) => JSON.stringify(item).toLowerCase().includes(filter.toLowerCase())), [state.auditLogs, filter]);
  return <>
    <PageHeader title="Audit-Trail Pro" subtitle="Filterbare Nachvollziehbarkeit für Rechte, Berichte, Signaturen, Exporte und Datenänderungen." action={<button onClick={()=>setFilter("bericht")} className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-bold text-white">Berichte filtern</button>} />
    <Card><div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between"><input value={filter} onChange={(e)=>setFilter(e.target.value)} placeholder="Aktion, Akteur, Entität suchen …" className="w-full rounded-2xl border border-slate-200 px-4 py-3 md:max-w-md" /><Badge tone="info">{filtered.length} Ereignisse</Badge></div><div className="mt-5 overflow-auto rounded-2xl border border-slate-200"><table className="w-full min-w-[820px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">Zeit</th><th className="px-4 py-3">Akteur</th><th className="px-4 py-3">Aktion</th><th className="px-4 py-3">Entität</th><th className="px-4 py-3">Detail</th></tr></thead><tbody>{filtered.map((log)=><tr key={log.id} className="border-t border-slate-100"><td className="px-4 py-3">{new Date(log.timestamp).toLocaleString("de-DE")}</td><td className="px-4 py-3 font-bold">{log.actor}</td><td className="px-4 py-3">{log.action}</td><td className="px-4 py-3 break-all text-slate-500">{log.entity}</td><td className="px-4 py-3 text-slate-500">{log.detail}</td></tr>)}</tbody></table></div></Card>
  </>;
}

export function PlatformCockpitPage() {
  const [status, setStatus] = useState("SaaS-Betreiber-Cockpit vorbereitet: Mandanten, Limits, Speicher, Support und Rechnungsstatus.");
  const tenants = [
    { name: "SauberNord GmbH", plan: "Growth", objects: "5/25", users: "4/25", storage: "4,5 GB", status: "trial", revenue: "349 €" },
    { name: "Hausverwaltung Mustermann", plan: "Premium", objects: "18/100", users: "12/80", storage: "18 GB", status: "aktiv", revenue: "699 €" }
  ];
  return <>
    <PageHeader title="Plattform-Cockpit" subtitle="Betreiber-Sicht für Mandanten, Pläne, Speicher, Supportfälle und Live-Risiken." />
    <div className="grid gap-4 md:grid-cols-5"><KpiCard label="MRR Pilot" value="1.048 €" tone="success" /><KpiCard label="Mandanten" value="2" /><KpiCard label="Objekte" value="23" /><KpiCard label="Support" value="3 offen" tone="warning" /><KpiCard label="Speicher" value="22,5 GB" /></div>
    <Card className="mt-6"><div className="flex flex-wrap justify-between gap-3"><h2 className="text-xl font-black">Mandanten</h2><Badge tone="info">{status}</Badge></div><div className="mt-5 overflow-auto rounded-2xl border border-slate-200"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">Firma</th><th className="px-4 py-3">Plan</th><th className="px-4 py-3">Objekte</th><th className="px-4 py-3">Nutzer</th><th className="px-4 py-3">Speicher</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Umsatz</th><th className="px-4 py-3">Aktion</th></tr></thead><tbody>{tenants.map((tenant)=><tr key={tenant.name} className="border-t border-slate-100"><td className="px-4 py-3 font-black">{tenant.name}</td><td className="px-4 py-3">{tenant.plan}</td><td className="px-4 py-3">{tenant.objects}</td><td className="px-4 py-3">{tenant.users}</td><td className="px-4 py-3">{tenant.storage}</td><td className="px-4 py-3"><Badge tone={toneFor(tenant.status)}>{tenant.status}</Badge></td><td className="px-4 py-3 font-bold">{tenant.revenue}</td><td className="px-4 py-3"><button onClick={()=>setStatus(`${tenant.name}: Healthcheck und Limits geöffnet.`)} className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold">Öffnen</button></td></tr>)}</tbody></table></div></Card>
  </>;
}

export function BillingPlansPage() {
  const [status, setStatus] = useState("Abrechnung technisch vorbereitet; Stripe kann später angeschlossen werden.");
  const plans = [
    { name: "Starter", price: "149 €", objects: "5 Objekte", users: "10 Nutzer", storage: "10 GB", features: "QR, App, Basisberichte" },
    { name: "Growth", price: "349 €", objects: "25 Objekte", users: "35 Nutzer", storage: "50 GB", features: "Kundenportal, Monatsbericht, Branding" },
    { name: "Premium", price: "699 €+", objects: "100+ Objekte", users: "100+ Nutzer", storage: "200 GB", features: "API, White-Label, SLA, Plattform-Support" }
  ];
  return <><PageHeader title="Billing & Pläne" subtitle="Trial, Limits, Add-ons, Sperrstatus und Upgrade-Pfade technisch vorbereitet." /><div className="grid gap-4 xl:grid-cols-3">{plans.map((plan)=><Card key={plan.name}><Badge tone={plan.name === "Growth" ? "success" : "info"}>{plan.name}</Badge><h2 className="mt-3 text-3xl font-black">{plan.price}<span className="text-sm text-slate-400">/Monat</span></h2><div className="mt-4 space-y-2 text-sm text-slate-600"><p><strong>{plan.objects}</strong></p><p>{plan.users}</p><p>{plan.storage}</p><p>{plan.features}</p></div><button onClick={()=>setStatus(`${plan.name} als Plan-Entwurf ausgewählt.`)} className="mt-5 w-full rounded-2xl bg-slate-950 px-5 py-3 font-bold text-white">Plan auswählen</button></Card>)}</div><Card className="mt-6 border-teal-200 bg-teal-50"><p className="font-bold text-teal-900">{status}</p></Card></>;
}

export function WhiteLabelSettingsPage() {
  const [status, setStatus] = useState("Branding wird auf Reports, Kundenportal und E-Mail-Absender angewendet.");
  return <><PageHeader title="Branding & White-Label" subtitle="Logo, Akzentfarbe, Portalname, Reportdesign und E-Mail-Absender je Organisation." /><Card><div className="grid gap-5 md:grid-cols-2"><label className="grid gap-2 text-sm font-bold">Portalname<input defaultValue="ObjektCheck by SauberNord" className="rounded-2xl border border-slate-200 px-4 py-3 font-normal" /></label><label className="grid gap-2 text-sm font-bold">Akzentfarbe<input defaultValue="#0ea5e9" className="rounded-2xl border border-slate-200 px-4 py-3 font-normal" /></label><label className="grid gap-2 text-sm font-bold">E-Mail-Absender<input defaultValue="SauberNord <berichte@saubernord.de>" className="rounded-2xl border border-slate-200 px-4 py-3 font-normal" /></label><label className="grid gap-2 text-sm font-bold">Report-Footer<input defaultValue="Leistungsnachweis digital erstellt mit CleanCheck" className="rounded-2xl border border-slate-200 px-4 py-3 font-normal" /></label></div><div className="mt-5 flex flex-wrap gap-2"><button onClick={()=>setStatus("Branding gespeichert und Vorschau aktualisiert.")} className="rounded-2xl bg-sky-500 px-5 py-3 text-sm font-bold text-white">Branding speichern</button><button onClick={()=>setStatus("Report-Vorschau mit Branding geöffnet.")} className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-bold">Vorschau</button></div><p className="mt-4 text-sm font-semibold text-teal-700">{status}</p></Card></>;
}
