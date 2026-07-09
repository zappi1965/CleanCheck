"use client";

import Link from "next/link";
import { useState } from "react";
import { areas, checklist, customers, organizations, seedLeads, serviceObjects, shifts, templateLibrary } from "@/lib/demo-data";
import { appConfig } from "@/lib/config";
import { useDemoState } from "@/lib/demo-state";
import { Badge, ButtonLink, Card, KpiCard, PageHeader, ProgressBar } from "./ui";
import { useLeads } from "./lead-form";

function formatTime(iso?: string) {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("de-DE", { hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
}

function areaLabel(areaId: string) {
  return areas.find((item) => item.id === areaId)?.name || "Bereich";
}

function statusTone(status: string): "info" | "success" | "warning" | "danger" | "neutral" {
  if (["abgeschlossen", "freigegeben", "gesendet", "Erledigt"].includes(status)) return "success";
  if (["Hoch", "kritisch", "überfällig"].includes(status)) return "danger";
  if (status.includes("Freigabe") || ["Mittel", "Neu", "In Bearbeitung"].includes(status)) return "warning";
  if (["gestartet", "Gesehen"].includes(status)) return "info";
  return "neutral";
}

export function CustomerDashboard() {
  const { state, rateShift } = useDemoState();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const object = serviceObjects[0];
  const shift = state.shifts.find((item) => item.id === "shift-today") || shifts[0];
  const report = state.reports.find((item) => item.shiftId === "shift-today");
  const relevantDefects = state.defects.filter((item) => item.objectId === object.id && item.visibleToCustomer);
  const completed = state.completedTaskIds.length;
  const currentRating = state.ratings.find((item) => item.shiftId === "shift-today");
  return (
    <>
      <PageHeader title="Kunden-Dashboard" subtitle="Übersicht Ihrer Objekte und Reinigungsleistung auf einen Blick." action={<div className="flex gap-2"><select className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold"><option>{object.name}</option><option>Wohnanlage Parkblick</option></select><select className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold"><option>Diese Woche</option><option>Dieser Monat</option></select></div>} />
      <Card className="mb-6 border-sky-100 bg-gradient-to-br from-sky-50 via-white to-teal-50 p-6">
        <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <Badge tone="success">Leistungswert sichtbar</Badge>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950">Dafür bezahlen Sie: erledigte Einsätze, Nachweise und gelöste Mängel.</h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">Das Portal übersetzt Reinigungsleistung in nachvollziehbare Zahlen: Pünktlichkeit, Fotobelege, Qualitätsverlauf und offene Maßnahmen statt unklarer Reklamationen.</p>
          </div>
          <div className="grid min-w-[15rem] gap-2 rounded-[28px] bg-white/85 p-4 text-sm font-bold shadow-card">
            <Link href="/customer/monthly" className="rounded-2xl bg-slate-950 px-4 py-3 text-center text-white">Monatswert öffnen</Link>
            <Link href="/customer/reports" className="rounded-2xl bg-sky-50 px-4 py-3 text-center text-sky-700">Berichte ansehen</Link>
          </div>
        </div>
      </Card>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-7"><KpiCard label="Objekte" value="4" detail="3 aktiv" /><KpiCard label="Geplante Einsätze" value="12" detail="nächste 7 Tage" /><KpiCard label="Abgeschlossen" value={shift.progress === 100 ? "29" : "28"} detail="dieser Monat" tone="success" /><KpiCard label="Offene Mängel" value={`${relevantDefects.filter((d)=>d.status !== "Erledigt").length}`} detail="intern sichtbar" tone="warning" /><KpiCard label="Ø Qualität" value="94%" detail="+3% zur Vorwoche" tone="success" /><KpiCard label="Reklamationen" value={currentRating && currentRating.rating < 4 ? "1" : "0"} detail="intern geprüft" tone="neutral" /><KpiCard label="Pünktlichkeit" value="97%" detail="Check-in Quote" tone="info" /></div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.2fr_.8fr]">
        <Card><div className="flex items-start justify-between gap-4"><div><Badge tone={statusTone(shift.status)}>{shift.status === "wartet_auf_freigabe" ? "wartet auf Freigabe" : shift.status}</Badge><h2 className="mt-3 text-2xl font-black">Letzter Einsatz · {object.name}</h2><p className="mt-1 text-slate-500">{object.address} · Mitarbeiter: Anna Kowalska</p></div><p className="text-right text-sm font-semibold text-slate-500">07.07.2026<br/>{formatTime(shift.actualStart)}–{formatTime(shift.actualEnd)}</p></div><p className="mt-5 rounded-2xl bg-teal-50 p-4 text-sm font-semibold text-teal-900">{shift.progress === 100 ? "Alle Reinigungsaufgaben wurden abgeschlossen. Der Bericht ist im Freigabeprozess oder bereits freigegeben." : "Der Einsatz läuft. Fortschritt, Fotos und Mängel werden live aus dem Demo-State angezeigt."}</p><div className="mt-5"><ProgressBar value={shift.progress} /></div></Card>
        <Card><h2 className="text-xl font-black">Qualität bewerten</h2><p className="mt-2 text-sm text-slate-500">Bewertung ist intern für Auftraggeber und Reinigungsfirma sichtbar, nicht für Reinigungskräfte.</p><div className="mt-4 flex gap-2">{[1,2,3,4,5].map((star)=><button key={star} onClick={() => setRating(star)} className={`text-3xl ${star <= rating ? "text-amber-400" : "text-slate-200"}`}>★</button>)}</div><textarea value={comment} onChange={(e)=>setComment(e.target.value)} className="mt-4 w-full rounded-2xl border border-slate-200 p-3 text-sm" placeholder="Kommentar, Rückfrage oder Reklamation" /><button onClick={()=>rateShift(rating, comment || "Alles nachvollziehbar dokumentiert.")} className="mt-3 w-full rounded-2xl bg-sky-500 py-3 font-bold text-white">Bewertung speichern</button>{currentRating && <p className="mt-3 rounded-2xl bg-slate-50 p-3 text-sm font-semibold text-slate-600">Gespeichert: {currentRating.rating}/5 · nicht für Mitarbeiter sichtbar.</p>}</Card>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card><h2 className="text-xl font-black">Reinigungs-Checkliste</h2><p className="mt-1 text-sm text-slate-500">{completed}/{checklist.tasks.length} erledigt</p><div className="mt-4 space-y-3">{checklist.tasks.map((task, idx)=>{ const done = state.completedTaskIds.includes(task.id); return <div key={task.id} className="flex items-center justify-between rounded-2xl bg-slate-50 p-3 text-sm"><span>{task.title}</span><span className={`font-bold ${done ? "text-teal-600" : "text-slate-400"}`}>{done ? `✓ 08:${30+idx*4}` : "offen"}</span></div>;})}</div></Card>
        <Card><h2 className="text-xl font-black">Fotodokumentation</h2><div className="mt-4 grid grid-cols-2 gap-3">{state.photos.slice(0, 6).map((photo,idx)=><div key={photo.id} className="rounded-2xl bg-slate-50 p-3"><div className={`h-24 rounded-xl ${idx%2 ? "bg-teal-100" : "bg-sky-100"}`} /><p className="mt-2 text-xs font-bold text-slate-600">{photo.area}</p><p className="text-xs text-slate-400">{formatTime(photo.createdAt)} · {photo.type}</p></div>)}</div></Card>
        <Card><h2 className="text-xl font-black">Gemeldete Mängel</h2><div className="mt-4 space-y-3">{relevantDefects.map((defect)=><div key={defect.id} className="rounded-2xl border border-slate-200 p-3"><div className="flex justify-between gap-2"><p className="font-bold">{defect.title}</p><Badge tone={defect.priority === "Hoch" ? "danger" : defect.priority === "Mittel" ? "warning" : "neutral"}>{defect.priority}</Badge></div><p className="mt-1 text-xs text-slate-500">{areaLabel(defect.areaId)}</p><p className="mt-2 text-xs text-slate-500">{defect.status} · Zusatzangebot {defect.potentialExtraService ? "möglich" : "nicht nötig"}</p></div>)}</div></Card>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[.9fr_1.1fr]">
        <Card><h2 className="text-xl font-black">Aktivitäten</h2><div className="mt-4 space-y-4">{state.activities.slice(0,8).map((activity)=><div key={activity.id} className="flex gap-3"><span className="mt-1 h-2 w-2 rounded-full bg-teal-500"/><div><p className="text-sm font-semibold">{activity.label}</p><p className="text-xs text-slate-400">{activity.timestamp}</p></div></div>)}</div></Card>
        <Card><h2 className="text-xl font-black">Berichte & Qualitätsverlauf</h2><div className="mt-4 grid gap-4 md:grid-cols-2"><div className="rounded-2xl bg-slate-50 p-4"><p className="font-bold">PDF-Bericht</p><p className="mt-1 text-sm text-slate-500">Status: {report?.status || "Entwurf"}</p><div className="mt-4 grid gap-2"><ButtonLink href="/customer/reports" className="w-full">Bericht ansehen</ButtonLink><a href="/api/reports/report-shift-today/pdf" className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-center text-sm font-bold text-slate-700">PDF laden</a></div></div><div className="flex h-40 items-end gap-2 rounded-2xl bg-slate-50 p-4">{[78,82,86,88,92,90,94].map((h,i)=><div key={i} className="flex-1 rounded-t-xl bg-gradient-to-t from-sky-500 to-teal-400" style={{height:`${h}%`}} />)}</div></div></Card>
      </div>
    </>
  );
}

export function AdminDashboard() {
  const { state } = useDemoState();
  const org = organizations[1];
  const shift = state.shifts.find((item) => item.id === "shift-today") || shifts[0];
  const openDefects = state.defects.filter((d)=>d.status !== "Erledigt");
  const photoStorageGb = (4.1 + state.photos.length * 0.08).toFixed(1).replace(".", ",");
  return (
    <>
      <PageHeader title="Reinigungsfirma-Dashboard" subtitle="Operative Übersicht für SauberNord GmbH: Einsätze, Mängel, Berichte, Leads, Speicher und Qualität." action={<ButtonLink href="/admin/onboarding">Einrichtung fortsetzen</ButtonLink>} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-6"><KpiCard label="Objekte" value="5/25" detail="Plan Pro" /><KpiCard label="Mitarbeiter" value="4/25" detail="mehrsprachig" /><KpiCard label="Heute" value="3" detail={`Demo: ${shift.status}`} tone="info" /><KpiCard label="Offene Mängel" value={`${openDefects.length}`} detail="inkl. Kundenhinweise" tone="warning" /><KpiCard label="Speicher" value={`${photoStorageGb} GB`} detail="von 25 GB" /><KpiCard label="KI-Anfragen" value="84" detail="von 1000" tone="success" /></div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.1fr_.9fr]">
        <Card><div className="flex items-center justify-between"><h2 className="text-xl font-black">Onboarding-Fortschritt</h2><Badge tone="warning">Noch 3 Schritte</Badge></div><div className="mt-4"><ProgressBar value={67}/></div><div className="mt-4 grid gap-3 md:grid-cols-3">{["Objekt angelegt", "Checkliste erstellt", "QR-Code generiert", "Mitarbeiter eingeladen", "Testlauf offen", "Berichtfreigabe offen"].map((item,idx)=><div key={item} className="rounded-2xl bg-slate-50 p-3 text-sm font-semibold"><span className={idx<4?"text-teal-600":"text-amber-600"}>{idx<4?"✓":"○"}</span> {item}</div>)}</div></Card>
        <Card><h2 className="text-xl font-black">Plan & Limits</h2><p className="mt-2 text-slate-600">{org.subscriptionPlan} · Testphase aktiv · Upgrade freundlich anzeigen, wenn Limits überschritten werden.</p><div className="mt-4 space-y-3"><ProgressBar value={20}/><ProgressBar value={16}/><ProgressBar value={25}/></div></Card>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-3"><AdminTable title="Nächste Einsätze" rows={state.shifts.map((s)=>[serviceObjects.find(o=>o.id===s.objectId)?.name || "Objekt", labelShift(s.status), s.scheduledStart.slice(11,16)])}/><AdminTable title="Mängelmanagement" rows={state.defects.slice(0,6).map((d)=>[d.title, d.priority, d.status])}/><AdminTable title="Aktivitäten/Audit" rows={state.auditLogs.slice(0,5).map((log)=>[log.action, log.entity, formatTime(log.timestamp)])}/></div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2"><Card><h2 className="text-xl font-black">Benachrichtigungskanäle</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{["E-Mail aktiv", "In-App Demo", "Push vorbereitet", "WhatsApp vorbereitet", "SMS vorbereitet", "Adapter-Struktur"].map((item,idx)=><div key={item} className="rounded-2xl bg-slate-50 p-3 text-sm font-semibold"><span className={idx<2?"text-teal-600":"text-sky-600"}>✓</span> {item}</div>)}</div></Card><Card><h2 className="text-xl font-black">Datenschutzoptionen</h2><div className="mt-4 space-y-3 text-sm text-slate-600"><p>GPS: nur Check-in/Check-out</p><p>Foto-Sichtbarkeit: nur freigegebene Fotos</p><p>Bewertungen: intern, nicht für Reinigungskräfte</p><p>Berichte: interne Freigabe vor Kundensichtbarkeit</p></div></Card></div>
    </>
  );
}

function labelShift(status: string) {
  return status === "wartet_auf_freigabe" ? "wartet auf Freigabe" : status;
}

export function LeadsAdmin() {
  const { leads, updateLead } = useLeads();
  return <><PageHeader title="Leads" subtitle="CRM-Light aus der Landingpage: Status, Branche, Notizen, Demo-Termin und spätere Konvertierung zu Organisationen." /><div className="grid gap-4">{leads.map((lead)=><Card key={lead.id}><div className="grid gap-4 lg:grid-cols-[1fr_auto]"><div><div className="flex flex-wrap items-center gap-3"><h2 className="text-xl font-black">{lead.company}</h2><Badge tone={lead.status === "Neu" ? "info" : lead.status === "Gewonnen" ? "success" : "warning"}>{lead.status}</Badge></div><p className="mt-1 text-sm text-slate-500">{lead.name} · {lead.email} · {lead.phone}</p><p className="mt-3 text-sm text-slate-700">{lead.message}</p><div className="mt-3 flex flex-wrap gap-2">{lead.features.map((f)=><Badge key={f} tone="neutral">{f}</Badge>)}</div></div><div className="grid gap-2 sm:grid-cols-2 lg:w-80"><select value={lead.status} onChange={(e)=>updateLead(lead.id,{status:e.target.value as any})} className="rounded-2xl border border-slate-200 px-3 py-2 text-sm"><option>Neu</option><option>Kontaktiert</option><option>Demo geplant</option><option>Angebot gesendet</option><option>Gewonnen</option><option>Verloren</option></select><input value={lead.demoDate || ""} onChange={(e)=>updateLead(lead.id,{demoDate:e.target.value})} type="date" className="rounded-2xl border border-slate-200 px-3 py-2 text-sm"/><textarea defaultValue={lead.notes || ""} onBlur={(e)=>updateLead(lead.id,{notes:e.target.value})} placeholder="Notiz" className="sm:col-span-2 rounded-2xl border border-slate-200 px-3 py-2 text-sm"/></div></div></Card>)}</div></>;
}

export function PlatformDashboard() {
  const { state } = useDemoState();
  return <><PageHeader title="Plattform-Dashboard" subtitle="Mandanten, Pläne, Leads, Supportzugriff und Systemkonfiguration für den Betreiber." /><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5"><KpiCard label="Mandanten" value="3"/><KpiCard label="Aktive Abos" value="2" tone="success"/><KpiCard label="Trial" value="1" tone="warning"/><KpiCard label="Leads" value={`${seedLeads.length}`} /><KpiCard label="Audit Events" value={`${state.auditLogs.length}`} tone="info"/></div><div className="mt-6 grid gap-6 xl:grid-cols-2"><AdminTable title="Mandanten" rows={organizations.map((o)=>[o.name, o.type, o.subscriptionPlan])}/><Card><h2 className="text-xl font-black">Zentrale Systemfeatures</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{["Branding/Produktname", "Planlimits", "Demo-Daten", "Supportzugriff", "KI-Schalter", "Benachrichtigungsprovider", "Audit-Logs", "Leads"].map((i)=><div key={i} className="rounded-2xl bg-slate-50 p-3 text-sm font-semibold">✓ {i}</div>)}</div></Card></div></>;
}

export function ModulePage({ title, description, kind = "admin" }: { title: string; description: string; kind?: "admin" | "customer" | "platform" }) {
  const { state } = useDemoState();
  const cards = kind === "customer" ? ["Eigene Daten", "Freigegebene Fotos", "PDF-Berichte", "Kommentare", "Bewertungen intern", "Export eingeschränkt"] : kind === "platform" ? ["Mandantenfähig", "Planlimits", "Supportzugriff", "Audit-Log", "Systemsettings", "Lead-Konvertierung"] : ["Rollenrechte", "Filter", "Statusbadges", "Import/Export", "Freigaben", "Audit-Log"];
  return <><PageHeader title={title} subtitle={description} /><div className="grid gap-4 md:grid-cols-3">{cards.map((card)=><Card key={card}><h2 className="font-black">{card}</h2><p className="mt-2 text-sm leading-6 text-slate-500">Dieses Modul ist als funktionsfähige MVP-Oberfläche mit Demo-Daten und erweiterbarer Datenstruktur vorbereitet.</p></Card>)}</div><div className="mt-6"><AdminTable title="Beispieldaten" rows={[...serviceObjects.slice(0,3).map(o=>[o.name,o.type,o.qualityScore+"%"]), ...state.defects.slice(0,2).map(d=>[d.title,d.priority,d.status])]} /></div></>;
}

export function OnboardingPage() {
  const steps = [
    { label: "Firma/Organisation anlegen", href: "/platform/organizations", done: true, hint: "Mandant und Basisdaten prüfen." },
    { label: "Erstes Objekt anlegen", href: "/admin/objects", done: true, hint: "Objektstammdaten, Adresse und Nachweise." },
    { label: "Räume/Bereiche hinzufügen", href: "/admin/objects/obj-001", done: true, hint: "Objektakte mit Bereichen öffnen." },
    { label: "Checkliste erstellen", href: "/admin/checklists", done: true, hint: "Aufgaben und Fotopflichten definieren." },
    { label: "Mitarbeiter einladen", href: "/admin/employees", done: true, hint: "Rollen, Sprache und Objektzugriff." },
    { label: "Auftraggeber einladen", href: "/admin/customers", done: true, hint: "Kunde und Portalzugriff einrichten." },
    { label: "QR-Code generieren", href: "/admin/qr-center", done: false, hint: "QR-Schild für das konkrete Objekt drucken." },
    { label: "Ersten Einsatz planen", href: "/admin/schedules", done: false, hint: "Termin, Mitarbeiter und Wiederholung setzen." },
    { label: "Testlauf starten", href: "/employee/scan", done: false, hint: "Mitarbeiterfluss live prüfen." }
  ];
  const done = steps.filter((step) => step.done).length;
  const progress = Math.round((done / steps.length) * 100);
  return <>
    <PageHeader title="Onboarding-Assistent" subtitle="Jeder offene Punkt ist jetzt anklickbar und führt direkt zum passenden Modul." />
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-black">{progress} % abgeschlossen</h2>
        <Badge tone="warning">{steps.length - done} offene Schritte</Badge>
      </div>
      <div className="mt-4"><ProgressBar value={progress}/></div>
      <div className="mt-6 grid gap-3 md:grid-cols-3">
        {steps.map((step,idx)=><Link key={step.label} href={step.href} className={`group rounded-2xl border p-4 transition hover:-translate-y-0.5 hover:shadow-card ${step.done ? "border-teal-100 bg-teal-50/60" : "border-amber-200 bg-amber-50/70"}`}>
          <div className="flex items-center justify-between gap-3">
            <span className={step.done?"text-teal-600":"text-amber-600"}>{step.done?"✓":"○"}</span>
            <span className="rounded-full bg-white px-2.5 py-1 text-xs font-black text-slate-500 ring-1 ring-slate-200">Schritt {idx+1}</span>
          </div>
          <p className="mt-3 font-black text-slate-950 group-hover:text-sky-700">{step.label}</p>
          <p className="mt-1 text-xs leading-5 text-slate-500">{step.hint}</p>
          <p className="mt-3 text-xs font-black text-sky-600">Öffnen →</p>
        </Link>)}
      </div>
    </Card>
  </>;
}

export function ReportsPage({ customer = false }: { customer?: boolean }) {
  const { state, approveReport } = useDemoState();
  const shift = state.shifts.find((item)=>item.id === "shift-today") || shifts[0];
  const report = state.reports.find((item)=>item.shiftId === "shift-today");
  const object = serviceObjects[0];
  return <><PageHeader title="Berichte" subtitle={customer ? "Freigegebene PDF-Berichte, Monatsübersichten und Berichtskommentare." : "Berichtfreigabe, PDF-Erzeugung, Fotoauswahl und E-Mail-Versand."} action={<a href="/api/reports/report-shift-today/pdf" className="rounded-2xl bg-sky-500 px-5 py-3 text-sm font-bold text-white">PDF herunterladen</a>} />
    <Card className="overflow-hidden p-0"><div className="border-b border-slate-200 bg-gradient-to-r from-sky-50 to-teal-50 p-6"><div className="flex flex-wrap items-start justify-between gap-4"><div><Badge tone={statusTone(report?.status || "Entwurf")}>{report?.status || "Entwurf"}</Badge><h2 className="mt-3 text-3xl font-black">Leistungsnachweis Büro Müller GmbH</h2><p className="mt-2 text-slate-500">Bericht-ID CC-2026-0001 · Objekt: {object.address}</p></div><div className="rounded-3xl bg-white p-4 text-right shadow-card"><p className="text-xs font-bold uppercase tracking-wide text-slate-400">Qualität</p><p className="text-3xl font-black text-teal-600">94%</p></div></div></div>
    <div className="grid gap-6 p-6 xl:grid-cols-[1.1fr_.9fr]"><div><h3 className="text-xl font-black">Zusammenfassung</h3><p className="mt-3 rounded-2xl bg-slate-50 p-4 leading-7 text-slate-600">{report?.summary || "Der Bericht wird erzeugt, sobald der Einsatz abgeschlossen wurde."}</p><div className="mt-5 grid gap-3 md:grid-cols-2">{[["Reinigungsfirma", "SauberNord GmbH"], ["Auftraggeber", "Büro Müller GmbH"], ["Einsatzzeit", `${formatTime(shift.actualStart)}–${formatTime(shift.actualEnd)}`], ["Checkliste", `${state.completedTaskIds.length}/${checklist.tasks.length} erledigt`], ["GPS", shift.requiresGps ? "Check-in/Check-out vorgesehen" : "nicht erforderlich"], ["Signatur", state.signatures.length ? "gespeichert" : "nicht erforderlich/offen"]].map(([label,value])=><div key={label} className="rounded-2xl border border-slate-200 p-4"><p className="text-xs font-bold uppercase tracking-wide text-slate-400">{label}</p><p className="mt-1 font-bold text-slate-900">{value}</p></div>)}</div></div><div><h3 className="text-xl font-black">Fotoauswahl</h3><div className="mt-3 grid grid-cols-2 gap-3">{state.photos.slice(0,4).map((photo,idx)=><div key={photo.id} className="rounded-2xl bg-slate-50 p-3"><div className={`h-28 rounded-xl ${idx%2 ? "bg-teal-100" : "bg-sky-100"}`} /><p className="mt-2 text-xs font-bold">{photo.area}</p><p className="text-xs text-slate-400">{photo.type} · {formatTime(photo.createdAt)}</p></div>)}</div></div></div>
    <div className="border-t border-slate-200 p-6"><div className="grid gap-6 xl:grid-cols-2"><div><h3 className="font-black">Erledigte Aufgaben</h3><div className="mt-3 space-y-2">{checklist.tasks.map((task)=><div key={task.id} className="flex justify-between rounded-2xl bg-slate-50 p-3 text-sm"><span>{task.title}</span><span className={state.completedTaskIds.includes(task.id) ? "font-bold text-teal-600" : "text-slate-400"}>{state.completedTaskIds.includes(task.id) ? "✓" : "offen"}</span></div>)}</div></div><div><h3 className="font-black">Mängel & Freigabe</h3><div className="mt-3 space-y-2">{state.defects.filter((d)=>d.shiftId === "shift-today").map((defect)=><div key={defect.id} className="rounded-2xl bg-slate-50 p-3 text-sm"><div className="flex justify-between"><strong>{defect.title}</strong><Badge tone={statusTone(defect.priority)}>{defect.priority}</Badge></div><p className="mt-1 text-slate-500">{defect.description}</p></div>)}</div>{!customer && <button onClick={approveReport} className="mt-4 w-full rounded-2xl bg-teal-500 px-5 py-3 text-sm font-bold text-white">Bericht freigeben</button>}</div></div></div></Card></>;
}

export function AdminShiftsPage() {
  const { state } = useDemoState();
  return <><PageHeader title="Einsätze" subtitle="Live-Demo der Einsatzdaten: Status, Fortschritt, Check-in/out, Pflichtnachweise und Berichtstatus." /><div className="grid gap-4">{state.shifts.map((shift)=>{ const object = serviceObjects.find((item)=>item.id === shift.objectId); return <Card key={shift.id}><div className="grid gap-4 lg:grid-cols-[1fr_auto]"><div><div className="flex flex-wrap items-center gap-3"><h2 className="text-xl font-black">{object?.name}</h2><Badge tone={statusTone(shift.status)}>{labelShift(shift.status)}</Badge></div><p className="mt-1 text-sm text-slate-500">{object?.address} · geplant {shift.scheduledStart.slice(11,16)}–{shift.scheduledEnd.slice(11,16)}</p><div className="mt-4"><ProgressBar value={shift.progress}/></div></div><div className="grid gap-2 text-sm text-slate-600 sm:grid-cols-3 lg:w-[28rem]"><div className="rounded-2xl bg-slate-50 p-3"><strong>Check-in</strong><br/>{formatTime(shift.actualStart)}</div><div className="rounded-2xl bg-slate-50 p-3"><strong>Check-out</strong><br/>{formatTime(shift.actualEnd)}</div><div className="rounded-2xl bg-slate-50 p-3"><strong>GPS</strong><br/>{shift.requiresGps ? "erforderlich" : "optional"}</div></div></div></Card>;})}</div></>;
}

export function AuditLogPage() {
  const { state } = useDemoState();
  return <><PageHeader title="Audit-Log" subtitle="Nachvollziehbarkeit für QR, Aufgaben, Fotos, Mängel, Berichte, Bewertungen und Rechteänderungen." /><Card><div className="overflow-hidden rounded-2xl border border-slate-200"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">Zeit</th><th className="px-4 py-3">Akteur</th><th className="px-4 py-3">Aktion</th><th className="px-4 py-3">Entität</th><th className="px-4 py-3">Detail</th></tr></thead><tbody>{state.auditLogs.map((log)=><tr key={log.id} className="border-t border-slate-100"><td className="px-4 py-3">{formatTime(log.timestamp)}</td><td className="px-4 py-3 font-semibold">{log.actor}</td><td className="px-4 py-3">{log.action}</td><td className="px-4 py-3 text-slate-500">{log.entity}</td><td className="px-4 py-3 text-slate-500">{log.detail}</td></tr>)}</tbody></table></div></Card></>;
}

export function StoragePage() { const { state } = useDemoState(); return <><PageHeader title="Speicherverwaltung" subtitle="Fotos, Sprachnotizen, PDF-Berichte, Signaturen und Lösch-/Archivierungsregeln pro Organisation." /><div className="grid gap-4 md:grid-cols-4"><KpiCard label="Fotos" value={`${state.photos.length} Dateien`}/><KpiCard label="Sprachnotizen" value="420 MB"/><KpiCard label="PDF-Berichte" value="1,3 GB"/><KpiCard label="Signaturen" value={`${state.signatures.length}`}/></div><Card className="mt-6"><h2 className="font-black">Aufbewahrung</h2><div className="mt-4 grid gap-3 md:grid-cols-2">{["Fotos nach 12 Monaten archivieren", "Sprachnotizen nach 30 Tagen löschen", "PDF-Berichte dauerhaft speichern", "Originalfotos behalten", "komprimierte Fotos für Berichte", "Warnung vor Löschung von Leistungsnachweisen"].map((item)=><label key={item} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3"><input type="checkbox" defaultChecked />{item}</label>)}</div></Card></> }

export function TemplatesPage() {
  const [copiedTemplate, setCopiedTemplate] = useState<string | null>(null);
  function copyTemplate(name: string) {
    setCopiedTemplate(name);
    try { window.localStorage.setItem("cleancheck:last-template-copy", name); } catch { undefined; }
  }
  return <>
    <PageHeader title="Vorlagenbibliothek" subtitle="Objekttypen, typische Bereiche, Aufgaben, Frequenzen, Fotopflichten und Mängelarten kopierbar vorbereiten." />
    {copiedTemplate && <Card className="mb-4 border-teal-200 bg-teal-50"><Badge tone="success">Vorlage übernommen</Badge><p className="mt-2 text-sm font-semibold text-teal-900">{copiedTemplate} wurde in den Demo-Arbeitsbereich kopiert. Lege daraus nun ein Objekt oder eine Checkliste an.</p><div className="mt-3 flex flex-wrap gap-2"><ButtonLink href="/admin/smart-setup" variant="secondary">Smart Setup öffnen</ButtonLink><ButtonLink href="/admin/checklists" variant="secondary">Checklisten öffnen</ButtonLink></div></Card>}
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{templateLibrary.map((tpl)=><Card key={tpl.name}><h2 className="text-xl font-black">{tpl.name}</h2><p className="mt-2 text-sm text-slate-500">Bereiche: {tpl.areas.join(", ")}</p><p className="mt-2 text-sm text-slate-500">Aufgaben: {tpl.tasks.join(", ")}</p><Badge tone="info">{tpl.recommendedPhotoMode}</Badge><button type="button" onClick={() => copyTemplate(tpl.name)} className="mt-4 w-full rounded-2xl bg-sky-500 px-4 py-3 font-bold text-white">Vorlage kopieren</button></Card>)}</div>
  </>
}

export function AiSettingsPage() { return <><PageHeader title="KI-Assistenz" subtitle="KI erzeugt nur Vorschläge. Menschen prüfen, bearbeiten, übernehmen oder lehnen ab." /><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{["Mängelbeschreibung aus Foto", "Sprachnotiz transkribieren", "Berichtszusammenfassung", "Monatsbericht", "Qualitätsanalyse", "Checklisten-Vorschläge", "Kundenantwort formulieren"].map((item)=><Card key={item}><Badge tone="info">Review erforderlich</Badge><h2 className="mt-3 font-black">{item}</h2><p className="mt-2 text-sm text-slate-500">Provider-Adapter vorbereitet. Kein kritischer Schritt läuft ungeprüft automatisch.</p></Card>)}</div></> }

function AdminTable({ title, rows }: { title: string; rows: string[][] }) { return <Card><h2 className="text-xl font-black">{title}</h2><div className="mt-4 overflow-hidden rounded-2xl border border-slate-200"><table className="w-full text-left text-sm"><tbody>{rows.map((row,idx)=><tr key={idx} className="border-b border-slate-100 last:border-0">{row.map((cell,i)=><td key={i} className="px-4 py-3 text-slate-700 first:font-bold">{cell}</td>)}</tr>)}</tbody></table></div></Card>; }
