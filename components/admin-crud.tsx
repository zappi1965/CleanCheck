"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Badge, Card } from "./ui";

type Resource = "customers" | "objects" | "employees" | "schedules" | "checklists";
type Row = Record<string, unknown> & { id: string };

type Field = { name: string; label: string; placeholder?: string; type?: "text" | "email" | "datetime-local" | "select"; options?: string[] };

type Config = {
  resource: Resource;
  title: string;
  description: string;
  fields: Field[];
  columns: string[];
  primaryAction: string;
};

function display(value: unknown) {
  if (typeof value === "boolean") return value ? "Ja" : "Nein";
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "object" && value !== null) return JSON.stringify(value).slice(0, 90);
  return String(value ?? "—");
}

function valueForInput(value: unknown) {
  if (!value) return "";
  return String(value);
}

export function AdminCrudPage({ config }: { config: Config }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [selected, setSelected] = useState<Row | null>(null);
  const [filter, setFilter] = useState("");
  const [status, setStatus] = useState("Lade Daten …");
  const formRef = useRef<HTMLDivElement | null>(null);

  const load = useCallback(async () => {
    setStatus("Lade Daten …");
    const response = await fetch(`/api/admin/${config.resource}`, { cache: "no-store" });
    const payload = await response.json();
    setRows(payload.items || []);
    setStatus(`${payload.items?.length || 0} Einträge geladen`);
  }, [config.resource]);

  useEffect(() => { load().catch(() => setStatus("Konnte Daten nicht laden.")); }, [load]);

  const visibleRows = useMemo(() => {
    const term = filter.toLowerCase().trim();
    if (!term) return rows;
    return rows.filter((row) => JSON.stringify(row).toLowerCase().includes(term));
  }, [filter, rows]);

  async function submit(formData: FormData) {
    const input: Record<string, unknown> = {};
    config.fields.forEach((field) => { input[field.name] = formData.get(field.name) || ""; });
    const isUpdate = Boolean(selected?.id);
    const response = await fetch(`/api/admin/${config.resource}`, {
      method: isUpdate ? "PATCH" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(isUpdate ? { id: selected?.id, patch: input } : input)
    });
    const payload = await response.json();
    if (payload.ok) {
      setSelected(null);
      await load();
      setStatus(isUpdate ? "Änderungen gespeichert." : "Eintrag angelegt.");
    } else {
      setStatus(payload.message || "Speichern fehlgeschlagen.");
    }
  }

  async function remove(id: string) {
    const response = await fetch(`/api/admin/${config.resource}?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    const payload = await response.json();
    if (payload.ok) {
      await load();
      setStatus("Eintrag gelöscht.");
    }
  }

  function exportCsv() {
    const header = config.columns.join(";");
    const body = visibleRows.map((row) => config.columns.map((column) => `"${display(row[column]).replace(/"/g, '""')}"`).join(";")).join("\n");
    const blob = new Blob([`${header}\n${body}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${config.resource}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_28rem]">
      <Card>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-2xl font-black">{config.title}</h2>
            <p className="mt-1 text-sm leading-6 text-slate-500">{config.description}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={exportCsv} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700">CSV exportieren</button>
            <button onClick={() => { setSelected({ id: "" }); setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50); }} className="rounded-2xl bg-sky-500 px-4 py-3 text-sm font-bold text-white">{config.primaryAction}</button>
          </div>
        </div>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <input value={filter} onChange={(event) => setFilter(event.target.value)} className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm sm:max-w-md" placeholder="Suchen, filtern, Status prüfen …" />
          <Badge tone="info">{status}</Badge>
        </div>
        <div className="mt-5 overflow-auto rounded-2xl border border-slate-200">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>{config.columns.map((column) => <th key={column} className="px-4 py-3">{column}</th>)}<th className="px-4 py-3">Aktionen</th></tr>
            </thead>
            <tbody>
              {visibleRows.map((row) => <tr key={row.id} className="border-t border-slate-100">
                {config.columns.map((column, index) => <td key={column} className={`px-4 py-3 ${index === 0 ? "font-bold text-slate-950" : "text-slate-600"}`}>{display(row[column])}</td>)}
                <td className="px-4 py-3"><div className="flex flex-wrap gap-2"><button onClick={() => { setSelected(row); setStatus(`${display(row.name || row.id)} wird bearbeitet.`); setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50); }} className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700">Bearbeiten</button>{config.resource === "objects" && <Link href={`/admin/objects/${encodeURIComponent(row.id)}`} className="rounded-xl bg-sky-50 px-3 py-2 text-xs font-bold text-sky-700">Öffnen</Link>}<button onClick={() => remove(row.id)} className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">Löschen</button></div></td>
              </tr>)}
            </tbody>
          </table>
        </div>
      </Card>

      <div ref={formRef}>
      <Card key={`${config.resource}-${selected?.id ?? "new"}-${selected ? "edit" : "blank"}`}>
        <h2 className="text-xl font-black">{selected?.id ? "Eintrag bearbeiten" : "Neu anlegen"}</h2>
        <p className="mt-1 text-sm text-slate-500">Speichert lokal und versucht bei gesetzten Supabase-Keys zusätzlich den Pilot-Backend-Write.</p>
        <form action={submit} className="mt-5 grid gap-3">
          {config.fields.map((field) => <label key={field.name} className="grid gap-1 text-sm font-semibold text-slate-700">
            {field.label}
            {field.type === "select" ? <select name={field.name} defaultValue={valueForInput(selected?.[field.name])} className="rounded-2xl border border-slate-200 px-4 py-3 font-normal"><option value="">Bitte wählen</option>{field.options?.map((option) => <option key={option}>{option}</option>)}</select> : <input type={field.type || "text"} name={field.name} defaultValue={valueForInput(selected?.[field.name])} placeholder={field.placeholder} className="rounded-2xl border border-slate-200 px-4 py-3 font-normal" />}
          </label>)}
          <button type="submit" className="mt-2 rounded-2xl bg-sky-500 px-5 py-3 text-sm font-bold text-white">Speichern</button>
          {selected?.id && <button type="button" onClick={() => setSelected(null)} className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700">Abbrechen</button>}
        </form>
      </Card>
      </div>
    </div>
  );
}

export function AdminCrudByResource({ resource }: { resource: Resource }) {
  return <AdminCrudPage config={adminCrudConfigs[resource]} />;
}

export const adminCrudConfigs: Record<Resource, Config> = {
  customers: {
    resource: "customers",
    title: "Auftraggeber verwalten",
    description: "Kunden/Auftraggeber anlegen, Status pflegen und für Objektzugriffe vorbereiten.",
    fields: [
      { name: "name", label: "Firma", placeholder: "Büro Müller GmbH" },
      { name: "contact", label: "Ansprechpartner", placeholder: "Mara Müller" },
      { name: "email", label: "E-Mail", type: "email" },
      { name: "status", label: "Status", type: "select", options: ["aktiv", "in_onboarding", "pausiert"] }
    ],
    columns: ["name", "contact", "email", "status"],
    primaryAction: "Kunde anlegen"
  },
  objects: {
    resource: "objects",
    title: "Objekte verwalten",
    description: "Objekte, QR-Codes, Foto-Sichtbarkeit, GPS und Signaturpflicht als echte bearbeitbare Pilotdaten.",
    fields: [
      { name: "name", label: "Objektname", placeholder: "Büro Müller GmbH" },
      { name: "address", label: "Adresse" },
      { name: "type", label: "Objekttyp", type: "select", options: ["Büro", "Treppenhaus", "Ferienwohnung", "Praxis", "Wohnanlage", "Außenanlage", "Hausmeisterobjekt", "Sonstiges"] },
      { name: "photoVisibilitySetting", label: "Foto-Sichtbarkeit", type: "select", options: ["all", "approved_only", "reports_only", "object_based"] },
      { name: "gpsRequired", label: "GPS erforderlich", type: "select", options: ["Ja", "Nein"] },
      { name: "signatureRequired", label: "Signatur erforderlich", type: "select", options: ["Ja", "Nein"] }
    ],
    columns: ["name", "address", "type", "photoVisibilitySetting", "gpsRequired", "signatureRequired", "qrUrl"],
    primaryAction: "Objekt anlegen"
  },
  employees: {
    resource: "employees",
    title: "Mitarbeiter verwalten",
    description: "Mitarbeiter einladen, Sprache setzen, Rolle zuweisen und Objektzugriff vorbereiten.",
    fields: [
      { name: "name", label: "Name" },
      { name: "email", label: "E-Mail", type: "email" },
      { name: "role", label: "Rolle", type: "select", options: ["employee", "team_lead", "service_admin", "customer"] },
      { name: "language", label: "Sprache", type: "select", options: ["de", "en", "pl", "ru", "uk"] },
      { name: "assignedObjects", label: "Objekte" },
      { name: "status", label: "Status", type: "select", options: ["aktiv", "eingeladen", "deaktiviert"] }
    ],
    columns: ["name", "email", "role", "language", "assignedObjects", "status"],
    primaryAction: "Mitarbeiter einladen"
  },
  schedules: {
    resource: "schedules",
    title: "Einsatzplanung",
    description: "Einsätze erstellen, Wiederholungen, Mitarbeiter, Pflichtfotos, GPS und Benachrichtigung konfigurieren.",
    fields: [
      { name: "name", label: "Einsatzname" },
      { name: "objectId", label: "Objekt-ID" },
      { name: "assignedEmployeeId", label: "Mitarbeiter-ID" },
      { name: "scheduledStart", label: "Start", type: "datetime-local" },
      { name: "scheduledEnd", label: "Ende", type: "datetime-local" },
      { name: "recurrence", label: "Wiederholung", type: "select", options: ["einmalig", "täglich", "wöchentlich", "monatlich", "benutzerdefiniert"] },
      { name: "notifyCustomer", label: "Auftraggeber benachrichtigen", type: "select", options: ["Ja", "Nein"] }
    ],
    columns: ["name", "objectId", "assignedEmployeeId", "scheduledStart", "scheduledEnd", "recurrence", "notifyCustomer"],
    primaryAction: "Einsatz planen"
  },
  checklists: {
    resource: "checklists",
    title: "Checklisten verwalten",
    description: "Checklisten als bearbeitbare Pilotressourcen; Aufgabenmodell mit Fotopflicht bleibt in der Datenstruktur vorbereitet.",
    fields: [
      { name: "name", label: "Checklistenname" },
      { name: "objectId", label: "Objekt-ID" },
      { name: "frequencies", label: "Frequenzen" },
      { name: "tasksCount", label: "Anzahl Aufgaben" },
      { name: "photoRules", label: "Fotopflicht-Regeln" }
    ],
    columns: ["name", "objectId", "tasksCount", "photoRules", "frequencies"],
    primaryAction: "Checkliste anlegen"
  }
};
