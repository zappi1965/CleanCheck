"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { areas, checklist, serviceObjects } from "@/lib/demo-data";
import { useDemoState } from "@/lib/demo-state";
import { branchProfiles, generateSmartSetupPlan, getAttentionItems, getCustomerActions, getDefectActions, getQrPrintData, getQualityInsights, getRecommendations, taskProofLabel, type SmartSetupPlan } from "@/lib/value-features";
import { Badge, ButtonLink, Card, KpiCard, PageHeader, ProgressBar } from "./ui";
import { AppViewport, PhoneFrame } from "./device-frame";

function toneFromSeverity(severity: "info" | "warning" | "danger" | "success") {
  return severity;
}

function areaName(areaId: string) {
  return areas.find((item) => item.id === areaId)?.name || "Bereich";
}

function time(iso?: string) {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("de-DE", { hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
}

export function SmartSetupWizard() {
  const [plan, setPlan] = useState<SmartSetupPlan>(() => generateSmartSetupPlan({ objectType: "Büro", objectName: "Büro Müller GmbH", frequency: "täglich", proofLevel: "standard" }));
  const [status, setStatus] = useState("Bereit: Ein Objekt kann in wenigen Minuten vorbereitet werden.");

  async function submit(formData: FormData) {
    const input = Object.fromEntries(formData) as Record<string, string>;
    const response = await fetch("/api/setup/smart", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(input) }).catch(() => null);
    if (response?.ok) {
      const payload = await response.json();
      setPlan(payload.plan);
    } else {
      setPlan(generateSmartSetupPlan(input));
    }
    setStatus("Smart-Setup erstellt: Bereiche, Aufgaben, Fotopflichten und nächste Schritte wurden vorgeschlagen.");
  }

  return (
    <>
      <PageHeader title="Smart Setup" subtitle="Objekt, Bereiche, Checkliste, Fotopflichten, QR-Code und ersten Testlauf in einem geführten Flow vorbereiten." action={<ButtonLink href="/admin/qr-center">QR-Druckcenter</ButtonLink>} />
      <div className="grid gap-6 xl:grid-cols-[26rem_1fr]">
        <Card>
          <h2 className="text-xl font-black">Objekt in 5 Minuten einrichten</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">Der Kunde startet nicht mit einem leeren Dashboard. Branchenprofil wählen, Vorschlag prüfen, danach übernehmen.</p>
          <form action={submit} className="mt-5 grid gap-3">
            <input name="objectName" defaultValue="Büro Müller GmbH" className="rounded-2xl border border-slate-200 px-4 py-3" placeholder="Objektname" />
            <select name="industry" className="rounded-2xl border border-slate-200 px-4 py-3">
              <option>Reinigungsfirma</option><option>Hausmeisterdienst</option><option>Facility Service</option><option>Ferienwohnungsservice</option><option>Handwerk/Wartung</option>
            </select>
            <select name="objectType" className="rounded-2xl border border-slate-200 px-4 py-3">
              <option>Büro</option><option>Praxis</option><option>Treppenhaus</option><option>Ferienwohnung</option><option>Hausmeister</option><option>Handwerk</option>
            </select>
            <input name="size" defaultValue="500 m²" className="rounded-2xl border border-slate-200 px-4 py-3" placeholder="Größe / Umfang" />
            <select name="frequency" className="rounded-2xl border border-slate-200 px-4 py-3"><option>täglich</option><option>3x pro Woche</option><option>wöchentlich</option><option>nach Gästewechsel</option><option>monatlich</option></select>
            <select name="proofLevel" className="rounded-2xl border border-slate-200 px-4 py-3"><option value="leicht">leicht: Foto nur bei Mangel</option><option value="standard">standard: kritische Bereiche</option><option value="streng">streng: Vorher/Nachher</option></select>
            <button className="rounded-2xl bg-sky-500 px-5 py-4 font-bold text-white">Smart-Setup erzeugen</button>
          </form>
          <p className="mt-4 rounded-2xl bg-slate-50 p-3 text-sm font-semibold text-slate-600">{status}</p>
        </Card>
        <div className="space-y-6">
          <Card className="overflow-hidden p-0">
            <div className="bg-gradient-to-r from-sky-50 to-teal-50 p-6">
              <Badge tone="success">{plan.estimatedSetupMinutes} Minuten Setup</Badge>
              <h2 className="mt-3 text-3xl font-black">{plan.title}</h2>
              <p className="mt-2 text-slate-500">Objekttyp: {plan.objectType}</p>
            </div>
            <div className="grid gap-6 p-6 xl:grid-cols-2">
              <div><h3 className="font-black">Bereiche</h3><div className="mt-3 flex flex-wrap gap-2">{plan.areas.map((area)=><Badge key={area} tone="neutral">{area}</Badge>)}</div></div>
              <div><h3 className="font-black">Empfohlene Einstellungen</h3><div className="mt-3 space-y-2">{plan.recommendedSettings.map((setting)=><p key={setting} className="rounded-2xl bg-slate-50 p-3 text-sm font-semibold text-slate-600">✓ {setting}</p>)}</div></div>
            </div>
            <div className="border-t border-slate-200 p-6">
              <h3 className="font-black">Checkliste</h3>
              <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">Aufgabe</th><th className="px-4 py-3">Bereich</th><th className="px-4 py-3">Nachweis</th></tr></thead><tbody>{plan.tasks.map((task)=><tr key={task.title} className="border-t border-slate-100"><td className="px-4 py-3 font-semibold">{task.required ? "✓ " : "○ "}{task.title}</td><td className="px-4 py-3 text-slate-500">{task.area}</td><td className="px-4 py-3 text-slate-500">{task.photoMode}</td></tr>)}</tbody></table></div>
              <div className="mt-5 grid gap-3 md:grid-cols-5">{plan.nextSteps.map((step, idx)=><div key={step} className="rounded-2xl bg-slate-50 p-3 text-sm font-bold"><span className="text-sky-600">{idx+1}.</span> {step}</div>)}</div>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}

export function GuidedShiftMode() {
  const router = useRouter();
  const { state, toggleTask, addPhoto, addDefect } = useDemoState();
  const currentTask = checklist.tasks.find((task) => !state.completedTaskIds.includes(task.id)) || checklist.tasks[checklist.tasks.length - 1];
  const currentIndex = checklist.tasks.findIndex((task) => task.id === currentTask.id);
  const completed = state.completedTaskIds.length;
  const progress = Math.round((completed / checklist.tasks.length) * 100);
  const photosForTask = state.photos.filter((photo) => photo.taskId === currentTask.id || photo.area.includes(areaName(currentTask.areaId)));
  const needsPhoto = currentTask.minPhotos > 0 && photosForTask.length < currentTask.minPhotos;

  function finishTask() {
    if (!state.completedTaskIds.includes(currentTask.id)) toggleTask(currentTask.id);
    if (completed + 1 >= checklist.tasks.length) router.push("/employee/complete");
  }

  function quickDefect(label: string) {
    addDefect({ areaId: currentTask.areaId, title: label, description: `${label} im Bereich ${areaName(currentTask.areaId)} dokumentiert.`, priority: label.includes("Gefahr") || label.includes("defekt") ? "Hoch" : "Mittel", potentialExtraService: true });
  }

  return (
    <div className="min-h-screen bg-slate-100 px-3 py-4 sm:px-6 sm:py-8">
      <PhoneFrame>
        <AppViewport>
          <div className="phone-status-bar"><span>09:41</span><span>5G · 91%</span></div>
          <header className="app-topbar"><div className="flex items-center justify-between gap-3"><div><p className="text-[11px] font-bold uppercase tracking-[0.18em] text-sky-600">Geführter Einsatzmodus</p><h1 className="mt-1 text-xl font-black text-slate-950">Schritt {Math.min(currentIndex + 1, checklist.tasks.length)} von {checklist.tasks.length}</h1></div><Badge tone={needsPhoto ? "warning" : "success"}>{needsPhoto ? "Nachweis fehlt" : "bereit"}</Badge></div></header>
          <main className="mx-auto max-w-md px-4 py-5 pb-24">
            <Card>
              <div className="flex items-start justify-between gap-3"><div><Badge tone={needsPhoto ? "warning" : "success"}>{needsPhoto ? "Nachweis fehlt" : "bereit"}</Badge><h2 className="mt-3 text-3xl font-black">{currentTask.title}</h2><p className="mt-2 text-slate-500">{areaName(currentTask.areaId)} · ca. {currentTask.estimatedMinutes} Minuten</p></div><div className="rounded-3xl bg-slate-50 p-4 text-center"><p className="text-2xl font-black">{progress}%</p><p className="text-xs text-slate-500">Fortschritt</p></div></div>
              <div className="mt-5"><ProgressBar value={progress}/></div>
              <p className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">{currentTask.description}</p>
              <p className={`mt-3 rounded-2xl p-3 text-sm font-bold ${needsPhoto ? "bg-amber-50 text-amber-800" : "bg-teal-50 text-teal-800"}`}>{taskProofLabel(currentTask)} · vorhandene Fotos: {photosForTask.length}</p>
              <div className="mt-5 grid gap-3">
                {needsPhoto && <button onClick={() => addPhoto(areaName(currentTask.areaId), currentTask.photoMode === "before_after" ? "before" : "after", { taskId: currentTask.id })} className="rounded-2xl bg-gradient-to-r from-sky-500 to-cyan-500 px-5 py-4 font-black text-white">Foto für diese Aufgabe hinzufügen</button>}
                <button onClick={finishTask} className="rounded-2xl bg-teal-500 px-5 py-4 font-black text-white">Erledigt & weiter</button>
                <Link href="/employee/photos" className="rounded-2xl border border-slate-200 bg-white px-5 py-4 text-center font-bold text-slate-700">Fotodokumentation öffnen</Link>
              </div>
            </Card>
            <Card className="mt-4">
              <h3 className="font-black">Schnellmangel</h3>
              <p className="mt-1 text-sm text-slate-500">Ein Fingertipp statt langem Formular. Details können später ergänzt werden.</p>
              <div className="mt-4 grid grid-cols-2 gap-2">{["Defekt", "Fehlt", "Verschmutzt", "Nicht zugänglich", "Gefahr", "Zusatzleistung nötig"].map((label)=><button key={label} onClick={()=>quickDefect(label)} className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-left text-sm font-bold text-slate-700">{label}</button>)}</div>
            </Card>
            <nav className="mobile-bottom-nav"><div className="mx-auto grid max-w-md grid-cols-4 gap-1"><Link href="/employee" className="rounded-2xl px-2 py-2.5 text-center text-xs font-bold text-slate-600"><div className="text-base">◷</div><div className="mt-1">Einsatz</div></Link><Link href="/employee/scan" className="rounded-2xl px-2 py-2.5 text-center text-xs font-bold text-slate-600"><div className="text-base">⌁</div><div className="mt-1">Scan</div></Link><Link href="/employee/defects/new" className="rounded-2xl px-2 py-2.5 text-center text-xs font-bold text-slate-600"><div className="text-base">!</div><div className="mt-1">Mängel</div></Link><Link href="/login" className="rounded-2xl px-2 py-2.5 text-center text-xs font-bold text-slate-600"><div className="text-base">◎</div><div className="mt-1">Profil</div></Link></div></nav>
          </main>
        </AppViewport>
      </PhoneFrame>
    </div>
  );
}

export function AttentionDashboardPage() {
  const { state } = useDemoState();
  const items = getAttentionItems(state);
  const recommendations = getRecommendations(state).slice(0, 3);
  return <><PageHeader title="Heute braucht Aufmerksamkeit" subtitle="Objektleiter sehen nur Ausnahmen: fehlende Nachweise, offene Mängel, Freigaben und Sync-Probleme." action={<ButtonLink href="/admin/recommendations">Empfehlungen ansehen</ButtonLink>} />
    <div className="grid gap-4 md:grid-cols-4"><KpiCard label="Ausnahmen" value={`${items.filter((item)=>item.severity !== "success").length}`} tone="warning"/><KpiCard label="Kritisch" value={`${items.filter((item)=>item.severity === "danger").length}`} tone="danger"/><KpiCard label="Berichte" value={`${state.reports.filter((item)=>item.status === "wartet auf Freigabe").length}`} tone="info"/><KpiCard label="Sync-Queue" value={`${state.offlineQueue.length}`} tone={state.offlineQueue.length ? "warning" : "success"}/></div>
    <div className="mt-6 grid gap-6 xl:grid-cols-[1.1fr_.9fr]"><Card><h2 className="text-xl font-black">Ausnahmeliste</h2><div className="mt-4 space-y-3">{items.map((item)=><Link href={item.actionHref} key={item.id} className="block rounded-2xl border border-slate-200 p-4 transition hover:bg-slate-50"><div className="flex items-start justify-between gap-4"><div><Badge tone={toneFromSeverity(item.severity)}>{item.severity}</Badge><h3 className="mt-2 font-black">{item.title}</h3><p className="mt-1 text-sm text-slate-500">{item.detail}</p></div><p className="text-xs font-bold text-slate-400">{item.owner}</p></div></Link>)}</div></Card><Card><h2 className="text-xl font-black">Nächste beste Aktionen</h2><div className="mt-4 space-y-3">{recommendations.map((item)=><Link href={item.href} key={item.id} className="block rounded-2xl bg-slate-50 p-4"><h3 className="font-black">{item.title}</h3><p className="mt-1 text-sm text-slate-500">{item.action}</p><p className="mt-2 text-xs font-bold text-teal-600">Nutzen: {item.impact}</p></Link>)}</div></Card></div>
  </>;
}

export function QrPrintCenterPage() {
  const [objectId, setObjectId] = useState("obj-buero");
  const data = getQrPrintData(objectId);
  return <><PageHeader title="QR-Druckcenter" subtitle="QR-Code wird zum greifbaren Einstiegspunkt: Schild, Ersatzcode, Objektlink und Druck-PDF pro Objekt." action={<a href={`/api/qr-labels/${encodeURIComponent(objectId)}`} className="rounded-2xl bg-sky-500 px-5 py-3 text-sm font-bold text-white">Schild-PDF herunterladen</a>} />
    <div className="grid gap-6 xl:grid-cols-[24rem_1fr]"><Card><h2 className="text-xl font-black">Objekt auswählen</h2><div className="mt-4 grid gap-2">{serviceObjects.map((object)=><button key={object.id} onClick={()=>setObjectId(object.id)} className={`rounded-2xl border px-4 py-3 text-left text-sm font-bold ${object.id===objectId ? "border-sky-300 bg-sky-50 text-sky-700" : "border-slate-200 bg-white text-slate-700"}`}>{object.name}<br/><span className="font-normal text-slate-500">{object.type}</span></button>)}</div></Card><Card className="p-0"><div className="mx-auto max-w-xl p-8 text-center"><Badge tone="info">Druckvorschau</Badge><h2 className="mt-3 text-4xl font-black">{data.title}</h2><p className="mt-2 text-xl font-bold">{data.object.name}</p><p className="mt-1 text-slate-500">{data.object.address}</p><div className="mx-auto mt-6 w-64 rounded-3xl border border-slate-200 bg-white p-4 shadow-card"><img src={data.qrImageUrl} alt="QR-Code" className="h-56 w-56" /></div><p className="mt-6 text-lg font-bold text-slate-800">{data.instruction}</p><p className="mt-2 text-sm text-slate-500">Token: {data.object.qrCodeToken}</p><p className="mt-5 rounded-2xl bg-teal-50 p-4 text-sm font-semibold text-teal-900">{data.footer}</p></div></Card></div>
  </>;
}

export function DefectWorkflowPage({ customer = false }: { customer?: boolean }) {
  const { state } = useDemoState();
  const defects = state.defects;
  const [selectedAction, setSelectedAction] = useState<string | null>(null);
  return <><PageHeader title={customer ? "Mängel & Rückfragen" : "Mängel → Maßnahmen"} subtitle={customer ? "Mängel bestätigen, kommentieren oder Zusatzleistung anfragen." : "Aus Mängeln werden Zuständigkeiten, Fristen, Nachweisfotos und optionale Zusatzleistungen."} />
    <div className="grid gap-6 xl:grid-cols-[1fr_.9fr]"><div className="space-y-4">{defects.map((defect)=><Card key={defect.id}><div className="flex flex-wrap items-start justify-between gap-4"><div><Badge tone={defect.priority === "Hoch" ? "danger" : defect.priority === "Mittel" ? "warning" : "neutral"}>{defect.priority}</Badge><h2 className="mt-3 text-xl font-black">{defect.title}</h2><p className="mt-1 text-sm text-slate-500">{areaName(defect.areaId)} · Status: {defect.status}</p></div>{defect.potentialExtraService && <Badge tone="success">Zusatzleistung möglich</Badge>}</div><p className="mt-3 text-sm leading-6 text-slate-600">{defect.description}</p>{customer ? <div className="mt-4 grid gap-2 md:grid-cols-3"><button className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold">Bestätigen</button><button className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold">Rückfrage</button><button className="rounded-2xl bg-sky-500 px-4 py-3 text-sm font-bold text-white">Zusatzleistung anfragen</button></div> : <div className="mt-4 grid gap-2 md:grid-cols-2">{getDefectActions(defect).map((action)=><button key={action.id} onClick={()=>setSelectedAction(action.id)} className="rounded-2xl border border-slate-200 bg-white p-3 text-left text-sm"><strong>{action.label}</strong><br/><span className="text-slate-500">{action.description}</span>{action.extraRevenue && <span className="mt-1 block text-xs font-bold text-teal-600">Potenzial: {action.extraRevenue}</span>}</button>)}</div>}</Card>)}</div><Card><h2 className="text-xl font-black">Prozessnutzen</h2><div className="mt-4 space-y-3">{["Mängel bleiben nicht als lose Notiz liegen.", "Jeder Mangel bekommt Status, Zuständigkeit und Folgeaktion.", "Erledigung kann mit Nachweisfoto verlangt werden.", "Aus Zusatzarbeiten entsteht später Angebot oder Folgeauftrag."].map((item)=><p key={item} className="rounded-2xl bg-slate-50 p-3 text-sm font-semibold text-slate-600">✓ {item}</p>)}</div>{selectedAction && <p className="mt-4 rounded-2xl bg-teal-50 p-4 text-sm font-bold text-teal-800">Aktion vorgemerkt: {selectedAction}. Im Supabase-Pilot würde daraus ein Eintrag in defect_actions / extra_service_requests entstehen.</p>}</Card></div>
  </>;
}

export function CustomerActionsPage() {
  const { state } = useDemoState();
  const actions = getCustomerActions(state);
  return <><PageHeader title="Offene Aktionen" subtitle="Das Auftraggeberportal zeigt nicht nur Daten, sondern konkrete nächste Schritte: Bericht prüfen, Mangel bestätigen, Rückfrage stellen." />
    <div className="grid gap-4 md:grid-cols-3"><KpiCard label="Neue Berichte" value={`${state.reports.length}`} tone="info"/><KpiCard label="Offene Mängel" value={`${state.defects.filter((item)=>item.status !== "Erledigt").length}`} tone="warning"/><KpiCard label="Objektqualität" value="94%" tone="success"/></div>
    <div className="mt-6 grid gap-4">{actions.map((action)=><Link href={action.href} key={action.id} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card transition hover:bg-slate-50"><div className="flex items-start justify-between gap-4"><div><Badge tone={action.tone}>{action.due}</Badge><h2 className="mt-3 text-xl font-black">{action.title}</h2><p className="mt-2 text-sm text-slate-500">{action.description}</p></div><span className="text-slate-300">→</span></div></Link>)}</div>
  </>;
}

export function RecommendationsPage() {
  const { state } = useDemoState();
  const recommendations = getRecommendations(state);
  const insights = getQualityInsights(state);
  return <><PageHeader title="Empfohlene nächste Aktion" subtitle="Zunächst regelbasiert, später KI-gestützt: Das System schlägt konkrete Verbesserungen vor, statt nur Daten anzuzeigen." />
    <div className="grid gap-4 md:grid-cols-3">{insights.map((item)=><Card key={item.label}><p className="text-sm font-medium text-slate-500">{item.label}</p><p className="mt-2 text-3xl font-black">{item.value}</p><p className="mt-2 text-sm leading-6 text-slate-500">{item.explanation}</p><Badge tone={item.trend === "up" ? "success" : item.trend === "down" ? "warning" : "neutral"}>{item.trend === "up" ? "verbessert" : item.trend === "down" ? "prüfen" : "stabil"}</Badge></Card>)}</div>
    <div className="mt-6 grid gap-4">{recommendations.map((item)=><Card key={item.id}><div className="grid gap-4 lg:grid-cols-[1fr_auto]"><div><h2 className="text-xl font-black">{item.title}</h2><p className="mt-2 text-sm leading-6 text-slate-600"><strong>Warum:</strong> {item.reason}</p><p className="mt-1 text-sm leading-6 text-slate-600"><strong>Nutzen:</strong> {item.impact}</p><p className="mt-1 text-sm leading-6 text-slate-600"><strong>Nächster Schritt:</strong> {item.action}</p></div><ButtonLink href={item.href}>Öffnen</ButtonLink></div></Card>)}</div>
  </>;
}

export function BranchProfilesPage() {
  return <><PageHeader title="Branchenprofile" subtitle="Ein System, aber andere Begriffe, Vorlagen und Berichtstypen für Reinigung, Hausmeister, Ferienwohnungen und Handwerk/Wartung." />
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{branchProfiles.map((profile)=><Card key={profile.name}><Badge tone="info">Profil</Badge><h2 className="mt-3 text-xl font-black">{profile.name}</h2><p className="mt-3 text-sm font-semibold text-slate-500">Begriffe</p><div className="mt-2 flex flex-wrap gap-2">{profile.labels.map((label)=><Badge key={label} tone="neutral">{label}</Badge>)}</div><p className="mt-4 text-sm font-semibold text-slate-500">Vorlagen</p><p className="mt-1 text-sm leading-6 text-slate-600">{profile.templates.join(", ")}</p><p className="mt-4 text-sm font-semibold text-slate-500">Zusatzfelder</p><p className="mt-1 text-sm leading-6 text-slate-600">{profile.extraFields.join(", ")}</p></Card>)}</div>
  </>;
}
