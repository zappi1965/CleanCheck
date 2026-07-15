"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Badge, ButtonLink, Card, EmptyState, KpiCard, PageHeader, ProgressBar } from "@/components/ui";
import { correctiveActions, findings, inspectionTemplates, moduleByKey, ModuleKey, platformModules, resources } from "@/lib/platform-modules";

const severityTone = (severity: string): "danger" | "warning" | "info" | "neutral" => severity.includes("Gefahr") || severity === "Kritisch" ? "danger" : severity === "Hoch" ? "warning" : severity === "Mittel" ? "info" : "neutral";
const statusTone = (status: string): "danger" | "warning" | "info" | "success" | "neutral" => status === "Abgeschlossen" ? "success" : status === "Zurückgewiesen" || status === "Storniert" ? "danger" : status.includes("Wartet") || status === "Zur Nachkontrolle" ? "warning" : status === "In Bearbeitung" || status === "Zugewiesen" ? "info" : "neutral";

function usePersistentState<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(initialValue);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(key);
      if (stored) setValue(JSON.parse(stored) as T);
    } catch { /* local storage is optional */ }
    setHydrated(true);
  }, [key]);
  useEffect(() => {
    if (!hydrated) return;
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch { /* local storage is optional */ }
  }, [key, value, hydrated]);
  return [value, setValue] as const;
}

export function ModuleOverview() {
  const [enabled, setEnabled] = usePersistentState<Record<string, boolean>>("cleancheck:enabled-modules", Object.fromEntries(platformModules.map((module) => [module.key, module.enabled])));
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"all" | "active">("all");
  const [notice, setNotice] = useState("Änderungen werden in diesem Browser automatisch gespeichert.");
  const visibleModules = platformModules.filter((module) => (view === "all" || enabled[module.key]) && `${module.name} ${module.shortName} ${module.targetGroups.join(" ")}`.toLowerCase().includes(query.toLowerCase()));
  const activeCount = Object.values(enabled).filter(Boolean).length;

  function toggleModule(moduleKey: ModuleKey) {
    if (moduleKey === "cleancheck" && enabled.cleancheck) {
      setNotice("CleanCheck bleibt als Basismodul aktiv, damit bestehende Abläufe nicht unterbrochen werden.");
      return;
    }
    setEnabled((current) => ({ ...current, [moduleKey]: !current[moduleKey] }));
    setNotice(`${moduleByKey(moduleKey).name} wurde ${enabled[moduleKey] ? "deaktiviert" : "aktiviert"}.`);
  }

  function activatePilotPackage() {
    setEnabled(Object.fromEntries(platformModules.map((module) => [module.key, ["cleancheck", "facilitycheck", "hospitalitycheck"].includes(module.key)])));
    setNotice("Pilotpaket aktiviert: CleanCheck, FacilityCheck und HospitalityCheck.");
  }

  return <div className="space-y-6 sm:space-y-8">
    <PageHeader
      eyebrow="Mandantenkonfiguration"
      title="Module gezielt aktivieren"
      subtitle="Ein gemeinsamer Plattformkern, spezialisierte Arbeitsbereiche und eine Navigation, die nur das zeigt, was der Mandant tatsächlich benötigt."
      action={<button onClick={activatePilotPackage} className="w-full rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white shadow-lg shadow-slate-950/10 sm:w-auto">Empfohlenes Pilotpaket</button>}
    />

    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard label="Aktive Module" value={`${activeCount}`} detail="Mandantenbezogen konfiguriert" tone="success" />
      <KpiCard label="Vorlagen" value={`${inspectionTemplates.length}`} detail="Gemeinsame Vorlagenbibliothek" />
      <KpiCard label="Ressourcen" value={`${resources.length}`} detail="Generischer Objektgraph" />
      <KpiCard label="Offene Maßnahmen" value={`${correctiveActions.filter((action) => action.status !== "Abgeschlossen").length}`} detail="Modulübergreifend" tone="warning" />
    </div>

    <Card className="p-4 sm:p-5">
      <div className="grid gap-3 lg:grid-cols-[1fr_auto_auto] lg:items-center">
        <label className="relative block">
          <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-slate-400">⌕</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-10 pr-10 text-sm font-semibold" placeholder="Module oder Zielgruppen suchen" />
          {query && <button onClick={() => setQuery("")} aria-label="Suche löschen" className="absolute inset-y-0 right-2 my-auto grid h-8 w-8 place-items-center rounded-xl text-slate-400 hover:bg-slate-100">×</button>}
        </label>
        <div className="grid grid-cols-2 rounded-2xl bg-slate-100 p-1">
          <button onClick={() => setView("all")} className={`rounded-xl px-4 py-2 text-sm font-bold ${view === "all" ? "bg-white text-slate-950 shadow-sm" : "text-slate-500"}`}>Alle</button>
          <button onClick={() => setView("active")} className={`rounded-xl px-4 py-2 text-sm font-bold ${view === "active" ? "bg-white text-slate-950 shadow-sm" : "text-slate-500"}`}>Aktiv</button>
        </div>
        <p role="status" className="rounded-2xl bg-sky-50 px-4 py-3 text-xs font-semibold leading-5 text-sky-800 lg:max-w-80">{notice}</p>
      </div>
    </Card>

    {visibleModules.length ? <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">{visibleModules.map((module) => {
      const isEnabled = enabled[module.key];
      return <Card key={module.key} className={`relative flex flex-col p-0 ${isEnabled ? "" : "opacity-80"}`}>
        <div className="h-1.5" style={{ background: module.accent }} />
        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-xl font-black text-white shadow-sm" style={{ background: module.accent }}>{module.icon}</span>
              <div className="min-w-0"><h2 className="truncate text-lg font-black text-slate-950">{module.name}</h2><p className="truncate text-xs font-semibold text-slate-500">{module.shortName}</p></div>
            </div>
            <button
              role="switch"
              aria-checked={isEnabled}
              aria-label={`${module.name} ${isEnabled ? "deaktivieren" : "aktivieren"}`}
              onClick={() => toggleModule(module.key)}
              className={`relative h-8 w-14 shrink-0 rounded-full p-1 transition ${isEnabled ? "bg-emerald-500" : "bg-slate-300"}`}
            ><span className={`block h-6 w-6 rounded-full bg-white shadow-sm transition ${isEnabled ? "translate-x-6" : "translate-x-0"}`} /></button>
          </div>
          <p className="mt-4 text-sm leading-6 text-slate-600">{module.description}</p>
          <div className="mt-4 flex flex-wrap gap-2">{module.navigation.map((item) => <Badge key={item} tone="neutral">{item}</Badge>)}</div>
          <div className="mt-5 grid grid-cols-2 gap-2 text-xs font-semibold text-slate-600">
            <div className="rounded-2xl bg-slate-50 p-3"><strong className="block text-lg text-slate-950">{module.templates.length}</strong>Startvorlagen</div>
            <div className="rounded-2xl bg-slate-50 p-3"><strong className="block text-lg text-slate-950">{module.features.length}</strong>Kernfunktionen</div>
          </div>
          <div className="mt-auto flex flex-col gap-2 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <span className={`text-xs font-black uppercase tracking-[.13em] ${isEnabled ? "text-emerald-700" : "text-slate-400"}`}>{isEnabled ? "In Navigation sichtbar" : "Ausgeblendet"}</span>
            <Link className="inline-flex min-h-11 items-center justify-center rounded-2xl bg-sky-50 px-4 text-sm font-black text-sky-700 hover:bg-sky-100" href={`/admin/modules/${module.key}`}>Arbeitsbereich öffnen →</Link>
          </div>
        </div>
      </Card>;
    })}</div> : <EmptyState title="Keine Module gefunden" text="Passe den Suchbegriff oder die Ansicht an." action={<button onClick={() => { setQuery(""); setView("all"); }} className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-bold text-white">Filter zurücksetzen</button>} />}
  </div>;
}

export function ModuleWorkspace({ moduleKey }: { moduleKey: ModuleKey }) {
  const moduleConfig = moduleByKey(moduleKey);
  const moduleResources = resources.filter((resource) => resource.module === moduleKey);
  const moduleFindings = findings.filter((finding) => finding.module === moduleKey);
  const templates = inspectionTemplates.filter((template) => template.module === moduleKey);
  const [tab, setTab] = useState<"overview" | "resources" | "templates">("overview");
  const rate = moduleKey === "foodcheck" ? 92 : moduleKey === "facilitycheck" ? 81 : moduleKey === "safetycheck" ? 87 : moduleKey === "hospitalitycheck" ? 89 : moduleKey === "sitecheck" ? 76 : 96;

  return <div className="space-y-6 sm:space-y-8">
    <Card className="overflow-hidden p-0">
      <div className="p-5 text-white sm:p-7" style={{ background: `linear-gradient(135deg, ${moduleConfig.accent}, ${moduleConfig.accent}cc)` }}>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div><p className="text-xs font-black uppercase tracking-[.2em] text-white/70">Aktiver Arbeitsbereich</p><h2 className="mt-2 text-3xl font-black sm:text-4xl">{moduleConfig.name}</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-white/85">{moduleConfig.description}</p></div>
          <div className="grid gap-2 sm:grid-cols-2"><ButtonLink href={`/employee/modules/${moduleConfig.key}`} className="bg-white !text-slate-950 shadow-none hover:bg-white/90">Mobile Prüfung</ButtonLink><ButtonLink href="/admin/templates-universal" variant="secondary">Vorlage erstellen</ButtonLink></div>
        </div>
      </div>
      <div className="grid grid-cols-3 border-t border-slate-200 bg-white p-1 sm:flex sm:gap-1 sm:p-2">
        {(["overview", "resources", "templates"] as const).map((item) => <button key={item} onClick={() => setTab(item)} className={`min-h-11 rounded-2xl px-3 text-xs font-black sm:px-5 sm:text-sm ${tab === item ? "bg-slate-950 text-white" : "text-slate-500 hover:bg-slate-50"}`}>{item === "overview" ? "Übersicht" : item === "resources" ? "Ressourcen" : "Vorlagen"}</button>)}
      </div>
    </Card>

    {tab === "overview" && <>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><KpiCard label="Kontrollquote" value={`${rate}%`} detail="Letzte 30 Tage" tone={rate > 90 ? "success" : "warning"} /><KpiCard label="Heute fällig" value={`${moduleKey === "hospitalitycheck" ? 18 : 7}`} detail="Davon 2 priorisiert" /><KpiCard label="Offene Mängel" value={`${moduleFindings.length}`} detail="Mit Maßnahmenverfolgung" tone="warning" /><KpiCard label="Überfällige Maßnahmen" value={`${moduleKey === "facilitycheck" ? 3 : 1}`} detail="Eskalation aktiv" tone="danger" /></div>
      <div className="grid gap-5 xl:grid-cols-[1.15fr_.85fr]">
        <Card><div className="flex items-center justify-between"><div><h3 className="text-lg font-black text-slate-950">Handlungsbedarf</h3><p className="text-sm text-slate-500">Priorisierte Abweichungen und Fristen</p></div><Badge tone="warning">{moduleFindings.length} offen</Badge></div><div className="mt-5 space-y-3">{moduleFindings.length ? moduleFindings.map((finding) => <div key={finding.id} className="rounded-2xl border border-slate-200 p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-bold text-slate-900">{finding.title}</p><p className="mt-1 text-xs text-slate-500">{finding.responsible} · Frist {finding.dueAt}</p></div><Badge tone={severityTone(finding.severity)}>{finding.severity}</Badge></div></div>) : <p className="rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-800">Keine offenen kritischen Abweichungen.</p>}</div></Card>
        <Card><h3 className="text-lg font-black text-slate-950">Qualitätsentwicklung</h3><p className="mt-1 text-sm text-slate-500">Prozessscore, keine personenbezogene Leistungsmessung</p><div className="mt-8"><div className="mb-2 flex justify-between text-sm"><span>Aktueller Stand</span><strong>{rate}%</strong></div><ProgressBar value={rate} /></div><div className="mt-6 grid gap-2 sm:grid-cols-2">{moduleConfig.features.map((feature) => <div key={feature} className="rounded-2xl bg-slate-50 p-3 text-sm font-semibold text-slate-700">✓ {feature}</div>)}</div></Card>
      </div>
      {moduleConfig.legalNotice && <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900"><strong className="block">Fachlicher Hinweis</strong>{moduleConfig.legalNotice}</div>}
    </>}

    {tab === "resources" && <div className="grid gap-4 md:grid-cols-2">{moduleResources.map((resource) => <Card key={resource.id}><div className="flex justify-between gap-3"><div><p className="text-xs font-black uppercase tracking-[.15em] text-slate-400">{resource.type}</p><h4 className="mt-1 font-black text-slate-950">{resource.name}</h4><p className="mt-1 font-mono text-xs text-slate-500">{resource.code}</p></div><Badge tone={resource.status === "Aktiv" ? "success" : resource.status === "Gesperrt" ? "danger" : "warning"}>{resource.status}</Badge></div><div className="mt-4 grid grid-cols-2 gap-2">{Object.entries(resource.metadata).slice(0, 4).map(([key, value]) => <div key={key} className="rounded-2xl bg-slate-50 p-3"><p className="text-[10px] font-black uppercase tracking-wider text-slate-400">{key}</p><p className="mt-1 text-sm font-bold text-slate-800">{String(value)}</p></div>)}</div></Card>)}</div>}

    {tab === "templates" && <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{templates.map((template) => <Card key={template.id}><div className="flex items-start justify-between gap-3"><Badge tone="info">{template.cadence}</Badge>{template.qualification && <Badge tone="warning">Qualifikation</Badge>}</div><h4 className="mt-3 font-black text-slate-950">{template.name}</h4><p className="mt-2 text-sm text-slate-500">{template.sections} Abschnitte · {template.fields} Felder</p><p className="mt-3 text-xs font-semibold text-slate-600">{template.inspectionType}</p><div className="mt-4 flex flex-wrap gap-2">{template.automation.map((rule) => <Badge key={rule} tone="neutral">{rule}</Badge>)}</div></Card>)}</div>}
  </div>;
}

export function ResourceRegistry() {
  const [query, setQuery] = useState("");
  const [module, setModule] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState<"name" | "status">("name");
  const visible = useMemo(() => resources
    .filter((resource) => (module === "all" || resource.module === module) && (status === "all" || resource.status === status) && `${resource.name} ${resource.code} ${resource.type}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => sort === "name" ? a.name.localeCompare(b.name, "de") : a.status.localeCompare(b.status, "de")), [query, module, status, sort]);
  const hasFilters = Boolean(query || module !== "all" || status !== "all");

  function resetFilters() { setQuery(""); setModule("all"); setStatus("all"); setSort("name"); }

  return <div className="space-y-5">
    <Card className="p-4 sm:p-5"><div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[1fr_13rem_13rem_11rem_auto]">
      <input value={query} onChange={(event) => setQuery(event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3" placeholder="Ressource, Code oder Typ suchen" />
      <select value={module} onChange={(event) => setModule(event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3"><option value="all">Alle Module</option>{platformModules.map((item) => <option key={item.key} value={item.key}>{item.name}</option>)}</select>
      <select value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3"><option value="all">Alle Status</option>{Array.from(new Set(resources.map((resource) => resource.status))).map((item) => <option key={item}>{item}</option>)}</select>
      <select value={sort} onChange={(event) => setSort(event.target.value as "name" | "status")} className="rounded-2xl border border-slate-200 px-4 py-3"><option value="name">Name A–Z</option><option value="status">Nach Status</option></select>
      <button onClick={resetFilters} disabled={!hasFilters} className="rounded-2xl bg-slate-100 px-4 py-3 text-sm font-bold text-slate-600 disabled:opacity-40">Zurücksetzen</button>
    </div><p className="mt-3 text-xs font-semibold text-slate-500">{visible.length} von {resources.length} Ressourcen</p></Card>

    {visible.length ? <>
      <div className="grid gap-3 md:hidden">{visible.map((resource) => <Card key={resource.id} className="p-4"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-black uppercase tracking-[.14em] text-slate-400">{moduleByKey(resource.module).name} · {resource.type}</p><h3 className="mt-1 font-black text-slate-950">{resource.name}</h3><p className="mt-1 font-mono text-xs text-slate-500">{resource.code}</p></div><Badge tone={resource.status === "Aktiv" ? "success" : resource.status === "Gesperrt" ? "danger" : "warning"}>{resource.status}</Badge></div>{resource.parentId && <p className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-500">Untergeordnet zu {resources.find((item) => item.id === resource.parentId)?.name || resource.parentId}</p>}</Card>)}</div>
      <div className="hidden overflow-x-auto rounded-3xl bg-white ring-1 ring-slate-200 md:block"><table className="min-w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-4">Ressource</th><th className="px-5 py-4">Modul</th><th className="px-5 py-4">Typ</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Code</th></tr></thead><tbody>{visible.map((resource) => <tr key={resource.id} className="border-t border-slate-100 transition hover:bg-slate-50"><td className="px-5 py-4 font-bold text-slate-900">{resource.name}</td><td className="px-5 py-4">{moduleByKey(resource.module).name}</td><td className="px-5 py-4">{resource.type}</td><td className="px-5 py-4"><Badge tone={resource.status === "Aktiv" ? "success" : resource.status === "Gesperrt" ? "danger" : "warning"}>{resource.status}</Badge></td><td className="px-5 py-4 font-mono text-xs">{resource.code}</td></tr>)}</tbody></table></div>
    </> : <EmptyState title="Keine Ressourcen gefunden" text="Es gibt keine Ressource, die zu den aktuellen Filtern passt." action={<button onClick={resetFilters} className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-bold text-white">Filter löschen</button>} />}
  </div>;
}

type BuilderField = { id: string; type: string; label: string; required: boolean; negativePhoto: boolean; createAction: boolean };
const fieldTypes = ["Ja/Nein", "Auswahl", "Mehrfachauswahl", "Freitext", "Zahl", "Messwert", "Datum", "Foto", "Mehrere Fotos", "Datei", "Unterschrift", "Raum", "Anlage", "Mitarbeiter", "Lieferant", "Barcode", "QR-Code", "Schweregrad", "Automatische Berechnung"];

export function UniversalTemplateBuilder() {
  const [draft, setDraft] = usePersistentState("cleancheck:template-draft", {
    name: "Neue universelle Prüfvorlage",
    module: "cleancheck" as ModuleKey,
    fields: [
      { id: "field-1", type: "Ja/Nein", label: "Erfüllt / nicht erfüllt", required: true, negativePhoto: true, createAction: true },
      { id: "field-2", type: "Freitext", label: "Kommentar", required: false, negativePhoto: false, createAction: false },
      { id: "field-3", type: "Foto", label: "Foto bei Abweichung", required: false, negativePhoto: false, createAction: false }
    ] as BuilderField[]
  });
  const [selectedId, setSelectedId] = useState(draft.fields[0]?.id || "");
  const [status, setStatus] = useState("Entwurf wird lokal automatisch gespeichert.");
  const selected = draft.fields.find((field) => field.id === selectedId);

  function addField(type: string) {
    const id = `field-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setDraft((current) => ({ ...current, fields: [...current.fields, { id, type, label: type, required: false, negativePhoto: false, createAction: false }] }));
    setSelectedId(id);
    setStatus(`${type} hinzugefügt.`);
  }
  function updateField(patch: Partial<BuilderField>) { setDraft((current) => ({ ...current, fields: current.fields.map((field) => field.id === selectedId ? { ...field, ...patch } : field) })); }
  function removeField(id: string) {
    setDraft((current) => ({ ...current, fields: current.fields.filter((field) => field.id !== id) }));
    setSelectedId((current) => current === id ? "" : current);
  }
  function moveField(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= draft.fields.length) return;
    setDraft((current) => { const fields = [...current.fields]; [fields[index], fields[target]] = [fields[target], fields[index]]; return { ...current, fields }; });
  }
  function saveTemplate() {
    if (!draft.name.trim() || !draft.fields.length) { setStatus("Vorlagenname und mindestens ein Feld sind erforderlich."); return; }
    setStatus(`„${draft.name}“ wurde als testbarer Entwurf gespeichert.`);
  }

  return <div className="space-y-5">
    <Card className="p-4 sm:p-5"><div className="grid gap-3 lg:grid-cols-[1fr_15rem_auto] lg:items-end"><label className="text-sm font-bold text-slate-700">Vorlagenname<input value={draft.name} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 font-semibold" /></label><label className="text-sm font-bold text-slate-700">Modul<select value={draft.module} onChange={(event) => setDraft((current) => ({ ...current, module: event.target.value as ModuleKey }))} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3">{platformModules.map((module) => <option key={module.key} value={module.key}>{module.name}</option>)}</select></label><button onClick={saveTemplate} className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white">Entwurf speichern</button></div><p role="status" className="mt-3 text-xs font-semibold text-slate-500">{status}</p></Card>

    <div className="grid gap-5 xl:grid-cols-[.65fr_1.15fr_.8fr]">
      <Card><h3 className="font-black text-slate-950">Feldbibliothek</h3><p className="mt-1 text-sm text-slate-500">Feld antippen, um es anzuhängen.</p><div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-1">{fieldTypes.map((type) => <button key={type} onClick={() => addField(type)} className="min-h-12 rounded-2xl border border-slate-200 px-4 py-3 text-left text-sm font-semibold hover:border-sky-300 hover:bg-sky-50">＋ {type}</button>)}</div></Card>
      <Card><div className="flex items-center justify-between"><div><h3 className="font-black text-slate-950">Prüfablauf</h3><p className="text-sm text-slate-500">{draft.fields.length} Felder · Reihenfolge anpassbar</p></div><Badge tone="success">Autosave</Badge></div><div className="mt-5 space-y-3">{draft.fields.map((field, index) => <div key={field.id} onClick={() => setSelectedId(field.id)} className={`rounded-2xl border p-4 transition ${selectedId === field.id ? "border-sky-400 bg-sky-50/60 ring-2 ring-sky-100" : "border-slate-200 hover:border-slate-300"}`}><div className="flex items-start gap-3"><button type="button" onClick={(event) => { event.stopPropagation(); setSelectedId(field.id); }} aria-label={`Feld ${index + 1} auswählen`} className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-slate-100 text-xs font-black text-slate-500">{index + 1}</button><div className="min-w-0 flex-1"><p className="text-xs font-black uppercase tracking-[.13em] text-slate-400">{field.type}</p><p className="mt-1 font-bold text-slate-900">{field.label}</p><div className="mt-2 flex flex-wrap gap-1.5">{field.required && <Badge tone="info">Pflichtfeld</Badge>}{field.negativePhoto && <Badge tone="warning">Foto bei negativ</Badge>}{field.createAction && <Badge tone="danger">Maßnahme</Badge>}</div></div><div className="flex shrink-0 flex-col gap-1"><button onClick={(event) => { event.stopPropagation(); moveField(index, -1); }} disabled={index === 0} className="grid h-8 w-8 place-items-center rounded-xl text-slate-500 hover:bg-white disabled:opacity-30">↑</button><button onClick={(event) => { event.stopPropagation(); moveField(index, 1); }} disabled={index === draft.fields.length - 1} className="grid h-8 w-8 place-items-center rounded-xl text-slate-500 hover:bg-white disabled:opacity-30">↓</button></div></div></div>)}</div>{!draft.fields.length && <EmptyState title="Noch keine Felder" text="Wähle links einen Feldtyp aus." />}</Card>
      <Card className="xl:sticky xl:top-32 xl:self-start"><h3 className="font-black text-slate-950">Feldeinstellungen</h3>{selected ? <div className="mt-4 space-y-4"><label className="block text-sm font-bold text-slate-700">Bezeichnung<input value={selected.label} onChange={(event) => updateField({ label: event.target.value })} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3" /></label><label className="block text-sm font-bold text-slate-700">Feldtyp<select value={selected.type} onChange={(event) => updateField({ type: event.target.value })} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3">{fieldTypes.map((type) => <option key={type}>{type}</option>)}</select></label>{[["required", "Als Pflichtfeld markieren"], ["negativePhoto", "Foto bei negativer Antwort"], ["createAction", "Automatisch Maßnahme erzeugen"]].map(([key, label]) => <label key={key} className="flex min-h-12 items-center gap-3 rounded-2xl bg-slate-50 p-3 text-sm font-semibold text-slate-700"><input type="checkbox" checked={Boolean(selected[key as keyof BuilderField])} onChange={(event) => updateField({ [key]: event.target.checked })} className="h-5 w-5" />{label}</label>)}<button onClick={() => removeField(selected.id)} className="w-full rounded-2xl bg-rose-50 px-4 py-3 text-sm font-black text-rose-700">Feld entfernen</button></div> : <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">Wähle ein Feld im Ablauf aus.</p>}</Card>
    </div>
  </div>;
}

export function ActionCenter() {
  const [actions, setActions] = usePersistentState("cleancheck:actions-demo", correctiveActions);
  const [query, setQuery] = useState("");
  const [module, setModule] = useState("all");
  const [status, setStatus] = useState("open");
  const visible = actions.filter((action) => (module === "all" || action.module === module) && (status === "all" || status === "open" && !["Abgeschlossen", "Storniert"].includes(action.status) || action.status === status) && `${action.title} ${action.source} ${action.responsible}`.toLowerCase().includes(query.toLowerCase()));
  const overdue = actions.filter((action) => !["Abgeschlossen", "Storniert"].includes(action.status) && (action.dueAt === "Sofort" || action.dueAt.includes("Heute"))).length;

  function progressAction(id: string) {
    setActions((current) => current.map((action) => action.id === id ? { ...action, status: action.status === "Zur Nachkontrolle" ? "Abgeschlossen" : "Zur Nachkontrolle" } : action));
  }

  return <div className="space-y-5">
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><KpiCard label="Offen" value={`${actions.filter((action) => !["Abgeschlossen", "Storniert"].includes(action.status)).length}`} tone="warning" /><KpiCard label="Heute / sofort" value={`${overdue}`} tone={overdue ? "danger" : "success"} /><KpiCard label="Nachkontrolle" value={`${actions.filter((action) => action.status === "Zur Nachkontrolle").length}`} tone="info" /><KpiCard label="Abgeschlossen" value={`${actions.filter((action) => action.status === "Abgeschlossen").length}`} tone="success" /></div>
    <Card className="p-4"><div className="grid gap-3 md:grid-cols-3"><input value={query} onChange={(event) => setQuery(event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3" placeholder="Maßnahmen durchsuchen" /><select value={module} onChange={(event) => setModule(event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3"><option value="all">Alle Module</option>{platformModules.map((item) => <option key={item.key} value={item.key}>{item.name}</option>)}</select><select value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3"><option value="open">Nur offene</option><option value="all">Alle Status</option>{Array.from(new Set(actions.map((action) => action.status))).map((item) => <option key={item}>{item}</option>)}</select></div></Card>
    {visible.length ? <div className="space-y-3">{visible.map((action) => <Card key={action.id} className="p-4 sm:p-5"><div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-center"><div><div className="flex flex-wrap gap-2"><Badge tone={severityTone(action.severity)}>{action.severity}</Badge><Badge tone="neutral">{moduleByKey(action.module).name}</Badge><Badge tone={statusTone(action.status)}>{action.status}</Badge></div><h3 className="mt-3 text-lg font-black text-slate-950">{action.title}</h3><p className="mt-1 text-sm text-slate-500">Quelle: {action.source}</p><div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-slate-600"><span>Verantwortlich: {action.responsible}</span><span>Frist: {action.dueAt}</span><span>Nachweis: {action.evidenceRequired ? "erforderlich" : "optional"}</span></div></div><div className="grid grid-cols-2 gap-2 lg:w-64"><Link href="/admin/audit-trail" className="inline-flex min-h-11 items-center justify-center rounded-2xl bg-slate-100 px-3 text-sm font-bold text-slate-700">Verlauf</Link><button onClick={() => progressAction(action.id)} className="rounded-2xl bg-sky-500 px-3 text-sm font-black text-white">{action.status === "Zur Nachkontrolle" ? "Freigeben" : "Nachkontrolle"}</button></div></div></Card>)}</div> : <EmptyState title="Keine Maßnahmen gefunden" text="Ändere Suche oder Filter, um weitere Maßnahmen zu sehen." />}
  </div>;
}

export function MobileModuleFlow({ moduleKey }: { moduleKey: ModuleKey }) {
  const moduleConfig = moduleByKey(moduleKey);
  const templates = inspectionTemplates.filter((template) => template.module === moduleKey).slice(0, 4);
  const [step, setStep] = useState(0);
  const [selected, setSelected] = usePersistentState(`cleancheck:mobile:${moduleKey}:template`, templates[0]?.id ?? "");
  const [checks, setChecks] = usePersistentState<Record<string, boolean>>(`cleancheck:mobile:${moduleKey}:checks`, {});
  const [photoAdded, setPhotoAdded] = usePersistentState(`cleancheck:mobile:${moduleKey}:photo`, false);
  const [saved, setSaved] = useState(false);
  const [online, setOnline] = useState(true);
  const checkItems = ["Zustand geprüft", "Messwert oder Antwort erfasst", "Abweichungen bewertet", "Kommentar ergänzt"];
  const completed = Object.values(checks).filter(Boolean).length;
  const canContinue = step === 0 ? Boolean(selected) : step === 1 ? completed >= 3 : true;
  const progress = step === 0 ? 20 : step === 1 ? 35 + completed * 12 : saved ? 100 : 88;

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update); };
  }, []);

  function reset() { setStep(0); setChecks({}); setPhotoAdded(false); setSaved(false); }

  return <div className="mx-auto max-w-lg space-y-4 pb-4">
    <div className="sticky top-0 z-10 rounded-b-[2rem] bg-slate-950 p-5 text-white shadow-2xl sm:rounded-[2rem]">
      <div className="flex items-center justify-between gap-3"><div><p className="text-xs font-black uppercase tracking-[.16em] text-white/50">Mobile Mitarbeiteransicht</p><h1 className="mt-1 text-xl font-black">{moduleConfig.name}</h1></div><span className="flex h-11 w-11 items-center justify-center rounded-2xl text-xl" style={{ background: moduleConfig.accent }}>{moduleConfig.icon}</span></div>
      <div className="mt-5"><div className="mb-2 flex items-center justify-between text-xs font-semibold text-white/70"><span>Fortschritt</span><span>{progress}%</span></div><div className="h-2 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-white transition-all" style={{ width: `${progress}%` }} /></div></div>
      <div className="mt-4 flex items-center justify-between rounded-2xl bg-white/10 px-3 py-2 text-xs font-bold"><span>{online ? "● Online" : "● Offline – lokal gesichert"}</span><span>Schritt {step + 1}/3</span></div>
    </div>

    {step === 0 && <Card><div className="flex items-center justify-between"><div><h2 className="text-lg font-black">Heutige Aufgaben</h2><p className="text-sm text-slate-500">Eine Aufgabe auswählen</p></div><Badge tone="info">{templates.length}</Badge></div><div className="mt-4 space-y-3">{templates.map((template) => <button key={template.id} onClick={() => setSelected(template.id)} aria-pressed={selected === template.id} className={`w-full rounded-2xl border p-4 text-left transition ${selected === template.id ? "border-sky-400 bg-sky-50 ring-2 ring-sky-100" : "border-slate-200 hover:border-slate-300"}`}><div className="flex items-start justify-between gap-3"><div><p className="font-bold">{template.name}</p><p className="mt-1 text-xs text-slate-500">{template.cadence} · {template.fields} Prüfpunkte</p></div><span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${selected === template.id ? "bg-sky-500 text-white" : "bg-slate-100 text-slate-400"}`}>{selected === template.id ? "✓" : ""}</span></div></button>)}</div></Card>}

    {step === 1 && <Card><div className="flex items-center justify-between"><div><h2 className="text-lg font-black">Kontrollpunkte</h2><p className="text-sm text-slate-500">{completed}/{checkItems.length} erledigt</p></div><Badge tone={completed >= 3 ? "success" : "warning"}>{completed >= 3 ? "Weiter möglich" : "Noch offen"}</Badge></div><div className="mt-4 space-y-3">{checkItems.map((item) => <label key={item} className={`flex min-h-16 items-center gap-3 rounded-2xl border p-4 transition ${checks[item] ? "border-emerald-200 bg-emerald-50" : "border-slate-200 bg-white"}`}><input type="checkbox" checked={Boolean(checks[item])} onChange={(event) => setChecks((current) => ({ ...current, [item]: event.target.checked }))} className="h-6 w-6 accent-emerald-500" /><span className="font-semibold text-slate-800">{item}</span></label>)}</div><button onClick={() => setPhotoAdded((value) => !value)} className={`mt-4 w-full rounded-2xl border-2 border-dashed py-5 font-bold ${photoAdded ? "border-emerald-300 bg-emerald-50 text-emerald-700" : "border-slate-300 text-slate-600"}`}>{photoAdded ? "✓ Foto vorgemerkt – entfernen" : "＋ Foto aufnehmen"}</button>{completed < 3 && <p className="mt-3 rounded-2xl bg-amber-50 p-3 text-xs font-semibold text-amber-900">Mindestens drei Kontrollpunkte müssen dokumentiert sein.</p>}</Card>}

    {step === 2 && <Card>{saved ? <Badge tone="success">Prüfung gespeichert</Badge> : <Badge tone="warning">Nachweis prüfen</Badge>}<h2 className="mt-3 text-lg font-black">Abschlussübersicht</h2><div className="mt-4 grid grid-cols-2 gap-3"><div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Kontrollpunkte</p><p className="mt-1 text-2xl font-black">{completed}/{checkItems.length}</p></div><div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Fotobeleg</p><p className="mt-1 text-2xl font-black">{photoAdded ? "1" : "0"}</p></div></div><p className="mt-4 text-sm leading-6 text-slate-600">Abweichungen erzeugen automatisch eine Maßnahme. Kritische Befunde erfordern eine berechtigte Zweitfreigabe.</p><div className={`mt-4 rounded-2xl p-4 text-sm font-semibold ${online ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900"}`}>{online ? "Online · Nachweis kann synchron gespeichert werden." : "Offline · Nachweis verbleibt verschlüsselt in der lokalen Warteschlange."}</div>{saved && <button onClick={reset} className="mt-4 w-full rounded-2xl bg-slate-100 px-4 py-3 text-sm font-bold text-slate-700">Neue Prüfung starten</button>}</Card>}

    <div className="sticky bottom-3 z-10 grid grid-cols-2 gap-3 rounded-[1.5rem] bg-white/90 p-2 shadow-xl ring-1 ring-slate-200 backdrop-blur-xl"><button disabled={step === 0 || saved} onClick={() => setStep((current) => Math.max(0, current - 1))} className="min-h-14 rounded-2xl bg-white px-4 font-black text-slate-700 ring-1 ring-slate-200 disabled:opacity-40">Zurück</button><button disabled={!canContinue || saved} onClick={() => step === 2 ? setSaved(true) : setStep((current) => Math.min(2, current + 1))} className="min-h-14 rounded-2xl px-4 font-black text-white disabled:opacity-40" style={{ background: moduleConfig.accent }}>{step === 2 ? (saved ? "Gespeichert" : "Prüfung speichern") : "Weiter"}</button></div>
  </div>;
}
