"use client";

import { useEffect, useState } from "react";
import { Lead } from "@/lib/types";
import { seedLeads } from "@/lib/demo-data";

const features = ["QR-Check-in", "Fotodokumentation", "Kunden-Dashboard", "Mängelmanagement", "PDF-Berichte", "KI-Funktionen", "Mehrsprachigkeit"];

function getStoredLeads(): Lead[] {
  if (typeof window === "undefined") return seedLeads;
  const stored = window.localStorage.getItem("cleancheck_leads");
  if (!stored) return seedLeads;
  try { return JSON.parse(stored) as Lead[]; } catch { return seedLeads; }
}

export function saveLeads(leads: Lead[]) {
  if (typeof window !== "undefined") window.localStorage.setItem("cleancheck_leads", JSON.stringify(leads));
}

async function fetchLeads(): Promise<Lead[]> {
  try {
    const response = await fetch("/api/leads", { cache: "no-store" });
    if (!response.ok) throw new Error("Leads konnten nicht geladen werden.");
    const leads = await response.json() as Lead[];
    saveLeads(leads);
    return leads;
  } catch {
    return getStoredLeads();
  }
}

export function LeadForm({ compact = false }: { compact?: boolean }) {
  const [done, setDone] = useState(false);
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>(["QR-Check-in", "Fotodokumentation"]);

  async function submit(formData: FormData) {
    const lead: Lead = {
      id: `lead-${Date.now()}`,
      name: String(formData.get("name") || ""),
      company: String(formData.get("company") || ""),
      email: String(formData.get("email") || ""),
      phone: String(formData.get("phone") || ""),
      industry: String(formData.get("industry") || ""),
      role: String(formData.get("role") || ""),
      objects: String(formData.get("objects") || ""),
      employees: String(formData.get("employees") || ""),
      features: selectedFeatures,
      message: String(formData.get("message") || ""),
      status: "Neu",
      createdAt: new Date().toISOString()
    };
    try {
      const response = await fetch("/api/leads", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...lead, privacyAccepted: true }) });
      const saved = response.ok ? await response.json() as Lead : lead;
      const next = [saved, ...getStoredLeads().filter((item) => item.id !== saved.id)];
      saveLeads(next);
    } catch {
      const next = [lead, ...getStoredLeads()];
      saveLeads(next);
    }
    setDone(true);
  }

  if (done) {
    return (
      <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-900">
        <p className="text-lg font-bold">Danke, Ihre Demo-Anfrage wurde gespeichert.</p>
        <p className="mt-2 text-sm leading-6">Der Lead erscheint im Adminbereich unter „Leads“. Im echten Betrieb würde zusätzlich eine E-Mail-Benachrichtigung an den Plattform-Admin ausgelöst.</p>
      </div>
    );
  }

  return (
    <form action={submit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input name="name" label="Name" required />
        <Input name="company" label="Firma" required />
        <Input name="email" label="E-Mail" type="email" required />
        <Input name="phone" label="Telefon" />
        <Select name="industry" label="Branche" options={["Reinigungsfirma", "Hausmeisterdienst", "Facility Service", "Hausverwaltung", "Ferienwohnungsservice", "Sonstiges"]} />
        <Select name="role" label="Rolle" options={["Inhaber", "Geschäftsführung", "Objektleitung", "Hausverwaltung", "Einkauf", "Sonstiges"]} />
        <Input name="objects" label="Anzahl Objekte" type="number" />
        <Input name="employees" label="Anzahl Mitarbeiter" type="number" />
      </div>
      {!compact && (
        <div>
          <label className="text-sm font-semibold text-slate-700">Gewünschte Funktionen</label>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {features.map((feature) => (
              <label key={feature} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700">
                <input type="checkbox" checked={selectedFeatures.includes(feature)} onChange={(e) => setSelectedFeatures((current) => e.target.checked ? [...current, feature] : current.filter((item) => item !== feature))} />
                {feature}
              </label>
            ))}
          </div>
        </div>
      )}
      <label className="grid gap-2 text-sm font-semibold text-slate-700">
        Nachricht
        <textarea name="message" rows={4} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none ring-sky-100 focus:ring-4" placeholder="Was möchten Sie zuerst digital dokumentieren?" />
      </label>
      <label className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
        <input required type="checkbox" className="mt-1" />
        Ich stimme zu, dass meine Angaben zur Bearbeitung der Demo-Anfrage gespeichert werden. Datenschutz-Hinweise werden im MVP vorbereitet.
      </label>
      <button type="submit" className="touch-target rounded-2xl bg-sky-500 px-5 py-3 font-bold text-white shadow-lg shadow-sky-500/20 transition hover:bg-sky-600">Demo anfragen</button>
    </form>
  );
}

export function useLeads() {
  const [leads, setLeads] = useState<Lead[]>(seedLeads);
  useEffect(() => { fetchLeads().then(setLeads); }, []);
  function updateLead(id: string, patch: Partial<Lead>) {
    setLeads((current) => {
      const next = current.map((lead) => lead.id === id ? { ...lead, ...patch } : lead);
      saveLeads(next);
      fetch("/api/leads", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, patch }) }).catch(() => undefined);
      return next;
    });
  }
  return { leads, updateLead };
}

function Input({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return <label className="grid gap-2 text-sm font-semibold text-slate-700">{label}<input {...props} className="touch-target rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none ring-sky-100 focus:ring-4" /></label>;
}

function Select({ label, options, name }: { label: string; options: string[]; name: string }) {
  return <label className="grid gap-2 text-sm font-semibold text-slate-700">{label}<select name={name} className="touch-target rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none ring-sky-100 focus:ring-4">{options.map((option) => <option key={option}>{option}</option>)}</select></label>;
}
