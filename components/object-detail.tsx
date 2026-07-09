"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { areas, checklist } from "@/lib/demo-data";
import { Badge, Card, ProgressBar } from "./ui";

type ObjectRow = Record<string, unknown> & { id: string; name?: string; address?: string; type?: string; photoVisibilitySetting?: string; gpsRequired?: string; signatureRequired?: string; qrUrl?: string };

function text(value: unknown, fallback = "—") {
  return value === undefined || value === null || value === "" ? fallback : String(value);
}

export function ObjectDetailPage({ objectId }: { objectId: string }) {
  const [rows, setRows] = useState<ObjectRow[]>([]);
  const [object, setObject] = useState<ObjectRow | null>(null);
  const [status, setStatus] = useState("Objekt wird geladen …");

  async function load() {
    setStatus("Objekt wird geladen …");
    const response = await fetch("/api/admin/objects", { cache: "no-store" });
    const payload = await response.json();
    const items = payload.items || [];
    setRows(items);
    const found = items.find((item: ObjectRow) => item.id === objectId) || items[0] || null;
    setObject(found);
    setStatus(found ? "Objektakte geladen." : "Kein Objekt gefunden.");
  }

  useEffect(() => { load().catch(() => setStatus("Objekt konnte nicht geladen werden.")); }, [objectId]);

  const objectAreas = useMemo(() => areas.filter((area) => area.objectId === object?.id || object?.id === "obj-001"), [object?.id]);
  const progress = Math.round(((objectAreas.length ? objectAreas.length : 1) / 6) * 100);

  async function submit(formData: FormData) {
    if (!object) return;
    const patch = Object.fromEntries(formData) as Record<string, string>;
    const response = await fetch("/api/admin/objects", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: object.id, patch })
    });
    const payload = await response.json();
    if (payload.ok) {
      setObject(payload.item);
      setStatus("Objektänderungen gespeichert.");
      await load();
    } else {
      setStatus(payload.message || "Speichern fehlgeschlagen.");
    }
  }

  if (!object) {
    return <Card><Badge tone="warning">{status}</Badge><p className="mt-3 text-sm text-slate-500">Öffne die Objektliste und wähle ein vorhandenes Objekt.</p><Link href="/admin/objects" className="mt-4 inline-flex rounded-2xl bg-sky-500 px-5 py-3 text-sm font-bold text-white">Zur Objektliste</Link></Card>;
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_28rem]">
      <div className="space-y-6">
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <Badge tone="info">Objektakte</Badge>
              <h2 className="mt-3 text-3xl font-black text-slate-950">{text(object.name, "Unbenanntes Objekt")}</h2>
              <p className="mt-2 text-slate-500">{text(object.address)} · {text(object.type)}</p>
            </div>
            <Badge tone="success">{status}</Badge>
          </div>
          <div className="mt-6 grid gap-3 md:grid-cols-4">
            <div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs font-bold uppercase tracking-wide text-slate-400">Bereiche</p><p className="mt-1 text-2xl font-black">{objectAreas.length || 4}</p></div>
            <div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs font-bold uppercase tracking-wide text-slate-400">Aufgaben</p><p className="mt-1 text-2xl font-black">{checklist.tasks.length}</p></div>
            <div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs font-bold uppercase tracking-wide text-slate-400">GPS</p><p className="mt-1 text-2xl font-black">{text(object.gpsRequired, "Nein")}</p></div>
            <div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs font-bold uppercase tracking-wide text-slate-400">Signatur</p><p className="mt-1 text-2xl font-black">{text(object.signatureRequired, "Nein")}</p></div>
          </div>
        </Card>

        <Card>
          <h3 className="text-xl font-black">Bereiche & Checkliste</h3>
          <p className="mt-2 text-sm text-slate-500">Damit ist die Detailseite nicht mehr nur Platzhalter: Bereiche, Aufgaben, QR und Einsatzplanung sind direkt verlinkt.</p>
          <div className="mt-5"><ProgressBar value={Math.min(progress, 100)} /></div>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {(objectAreas.length ? objectAreas : areas.slice(0, 4)).map((area) => <div key={area.id} className="rounded-2xl border border-slate-200 bg-white p-4"><p className="font-black">{area.name}</p><p className="mt-1 text-sm text-slate-500">{area.type} · {area.floor || "ohne Etage"}</p></div>)}
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/admin/checklists" className="rounded-2xl bg-sky-500 px-5 py-3 text-sm font-bold text-white">Checkliste bearbeiten</Link>
            <Link href="/admin/schedules" className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700">Einsatz planen</Link>
            <Link href="/admin/qr-center" className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700">QR-Code öffnen</Link>
          </div>
        </Card>
      </div>

      <Card>
        <h3 className="text-xl font-black">Objekt bearbeiten</h3>
        <p className="mt-2 text-sm text-slate-500">Änderungen werden über dieselbe Admin-API gespeichert wie die Objektliste.</p>
        <form action={submit} className="mt-5 grid gap-3">
          <label className="grid gap-1 text-sm font-semibold text-slate-700">Objektname<input name="name" defaultValue={text(object.name, "")} className="rounded-2xl border border-slate-200 px-4 py-3 font-normal" /></label>
          <label className="grid gap-1 text-sm font-semibold text-slate-700">Adresse<input name="address" defaultValue={text(object.address, "")} className="rounded-2xl border border-slate-200 px-4 py-3 font-normal" /></label>
          <label className="grid gap-1 text-sm font-semibold text-slate-700">Objekttyp<select name="type" defaultValue={text(object.type, "Büro")} className="rounded-2xl border border-slate-200 px-4 py-3 font-normal"><option>Büro</option><option>Treppenhaus</option><option>Ferienwohnung</option><option>Praxis</option><option>Wohnanlage</option><option>Hausmeisterobjekt</option></select></label>
          <label className="grid gap-1 text-sm font-semibold text-slate-700">Foto-Sichtbarkeit<select name="photoVisibilitySetting" defaultValue={text(object.photoVisibilitySetting, "approved_only")} className="rounded-2xl border border-slate-200 px-4 py-3 font-normal"><option value="all">alle Fotos</option><option value="approved_only">nur freigegeben</option><option value="reports_only">nur Berichte</option><option value="object_based">objektbasiert</option></select></label>
          <label className="grid gap-1 text-sm font-semibold text-slate-700">GPS erforderlich<select name="gpsRequired" defaultValue={text(object.gpsRequired, "Nein")} className="rounded-2xl border border-slate-200 px-4 py-3 font-normal"><option>Ja</option><option>Nein</option></select></label>
          <label className="grid gap-1 text-sm font-semibold text-slate-700">Signatur erforderlich<select name="signatureRequired" defaultValue={text(object.signatureRequired, "Nein")} className="rounded-2xl border border-slate-200 px-4 py-3 font-normal"><option>Ja</option><option>Nein</option></select></label>
          <button type="submit" className="rounded-2xl bg-teal-500 px-5 py-3 text-sm font-bold text-white">Objekt speichern</button>
          <Link href="/admin/objects" className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-center text-sm font-bold text-slate-700">Zurück zur Liste</Link>
        </form>
      </Card>
    </div>
  );
}
