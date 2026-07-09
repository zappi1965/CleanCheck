"use client";

import { useEffect, useState } from "react";
import { Badge, Card, PageHeader } from "./ui";

type NotificationLog = { id: string; channel: string; event: string; recipient: string; subject?: string; message: string; status: string; createdAt: string };
type Message = { id: string; type: string; visibility: string; subject: string; body: string; status: string; createdAt: string };

type ImportPreview = { fileName: string; headers: string[]; rows: Record<string, string>[]; errors: { row: string; message: string }[] } | null;

function time(iso: string) { return new Intl.DateTimeFormat("de-DE", { dateStyle: "short", timeStyle: "short" }).format(new Date(iso)); }

export function NotificationsOpsPage() {
  const [items, setItems] = useState<NotificationLog[]>([]);
  const [status, setStatus] = useState("Bereit");
  async function load() { const response = await fetch("/api/notifications/send", { cache: "no-store" }); const payload = await response.json(); setItems(payload.items || []); }
  useEffect(() => { load().catch(() => undefined); }, []);
  async function sendDemo() {
    setStatus("Sende Demo-Benachrichtigung …");
    await fetch("/api/notifications/send", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ channel: "email", event: "shift_completed", recipient: "mara@mueller.demo", subject: "Einsatz abgeschlossen", message: "Der Einsatz Büro Müller GmbH wurde abgeschlossen. Der Bericht wartet auf Freigabe." }) });
    await load(); setStatus("Demo-Benachrichtigung protokolliert.");
  }
  return <><PageHeader title="Benachrichtigungen" subtitle="Provider-Struktur für E-Mail, Push, WhatsApp, SMS und In-App. Im Demo-Modus werden Benachrichtigungen protokolliert." action={<button onClick={sendDemo} className="rounded-2xl bg-sky-500 px-5 py-3 text-sm font-bold text-white">Demo senden</button>} /><Card><div className="flex items-center justify-between"><h2 className="text-xl font-black">Notification-Log</h2><Badge tone="info">{status}</Badge></div><div className="mt-5 overflow-hidden rounded-2xl border border-slate-200"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">Zeit</th><th className="px-4 py-3">Kanal</th><th className="px-4 py-3">Event</th><th className="px-4 py-3">Empfänger</th><th className="px-4 py-3">Nachricht</th></tr></thead><tbody>{items.map((item)=><tr key={item.id} className="border-t border-slate-100"><td className="px-4 py-3">{time(item.createdAt)}</td><td className="px-4 py-3 font-bold">{item.channel}</td><td className="px-4 py-3">{item.event}</td><td className="px-4 py-3">{item.recipient}</td><td className="px-4 py-3 text-slate-500">{item.subject}: {item.message}</td></tr>)}</tbody></table></div></Card></>;
}

export function MessagesOpsPage() {
  const [items, setItems] = useState<Message[]>([]);
  async function load() { const response = await fetch("/api/messages", { cache: "no-store" }); const payload = await response.json(); setItems(payload.items || []); }
  useEffect(() => { load().catch(() => undefined); }, []);
  async function submit(formData: FormData) {
    await fetch("/api/messages", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(Object.fromEntries(formData)) });
    await load();
  }
  return <><PageHeader title="Nachrichten/Support" subtitle="Objekt-, Einsatz-, Mangel- und interne Kommunikation wird dokumentiert statt in WhatsApp zu verschwinden." /><div className="grid gap-6 xl:grid-cols-[1fr_26rem]"><Card><h2 className="text-xl font-black">Verlauf</h2><div className="mt-5 grid gap-3">{items.map((item)=><div key={item.id} className="rounded-2xl border border-slate-200 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-black">{item.subject}</h3><div className="flex gap-2"><Badge tone={item.visibility === "intern" ? "warning" : "info"}>{item.visibility}</Badge><Badge tone={item.status === "erledigt" ? "success" : "neutral"}>{item.status}</Badge></div></div><p className="mt-2 text-sm leading-6 text-slate-600">{item.body}</p><p className="mt-2 text-xs text-slate-400">{item.type} · {time(item.createdAt)}</p></div>)}</div></Card><Card><h2 className="text-xl font-black">Nachricht erstellen</h2><form action={submit} className="mt-4 grid gap-3"><select name="type" className="rounded-2xl border border-slate-200 px-4 py-3"><option value="allgemein">allgemeine Nachricht</option><option value="objekt">objektbezogen</option><option value="einsatz">einsatzbezogen</option><option value="mangel">mangelbezogen</option><option value="interne_notiz">interne Notiz</option><option value="support">Support-Ticket</option></select><select name="visibility" className="rounded-2xl border border-slate-200 px-4 py-3"><option value="intern">intern</option><option value="auftraggeber">sichtbar für Auftraggeber</option><option value="plattform_support">Plattform-Support</option><option value="objektleiter">Objektleiter</option></select><input name="subject" className="rounded-2xl border border-slate-200 px-4 py-3" placeholder="Betreff" /><textarea name="body" className="rounded-2xl border border-slate-200 px-4 py-3" rows={6} placeholder="Nachricht" /><input name="status" type="hidden" value="offen" /><button type="submit" className="rounded-2xl bg-sky-500 px-5 py-3 font-bold text-white">Speichern</button></form></Card></div></>;
}

export function ImportExportOpsPage() {
  const [preview, setPreview] = useState<ImportPreview>(null);
  const [status, setStatus] = useState("CSV-Datei wählen, um Spaltenmapping und Fehlerprüfung zu testen.");
  async function previewFile(file?: File | null) {
    if (!file) return;
    const form = new FormData(); form.append("file", file);
    const response = await fetch("/api/import-preview", { method: "POST", body: form });
    const payload = await response.json();
    setPreview(payload.ok ? payload : null);
    setStatus(payload.ok ? `${payload.rows.length} Zeilen erkannt · ${payload.errors.length} Hinweise` : payload.message);
  }
  function confirmImport() {
    if (!preview) { setStatus("Bitte zuerst eine CSV-Datei auswählen."); return; }
    if (preview.errors.length > 0) { setStatus(`Import geprüft: ${preview.errors.length} Hinweis(e) müssen vor Live-Import kontrolliert werden.`); return; }
    setStatus(`${preview.rows.length} Zeilen als Demo-Import bestätigt. Im Supabase-Pilot wird daraus ein Import-Job.`);
  }
  return <><PageHeader title="Import/Export" subtitle="CSV-Import mit Upload, Spaltenvorschau, Fehlerhinweisen und Export-Vorbereitung für rollenbasierte Daten." /><div className="grid gap-6 xl:grid-cols-[26rem_1fr]"><Card><h2 className="text-xl font-black">CSV importieren</h2><p className="mt-2 text-sm leading-6 text-slate-500">Unterstützt Mitarbeiter, Objekte, Bereiche, Kunden und Checklisten. Der Import ist im MVP als Vorschau mit Validierung vorbereitet.</p><label className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm font-bold text-slate-600"><input type="file" accept=".csv,text/csv" className="hidden" onChange={(event)=>previewFile(event.target.files?.[0])} />CSV-Datei auswählen</label><p className="mt-4 rounded-2xl bg-slate-50 p-3 text-sm font-semibold text-slate-600">{status}</p></Card><Card><h2 className="text-xl font-black">Vorschau & Mapping</h2>{preview ? <><div className="mt-3 flex flex-wrap gap-2">{preview.headers.map((header)=><Badge key={header} tone="neutral">{header}</Badge>)}</div><div className="mt-5 overflow-auto rounded-2xl border border-slate-200"><table className="w-full min-w-[680px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr>{preview.headers.map((h)=><th key={h} className="px-4 py-3">{h}</th>)}</tr></thead><tbody>{preview.rows.map((row)=><tr key={row._row} className="border-t border-slate-100">{preview.headers.map((h)=><td key={h} className="px-4 py-3">{row[h]}</td>)}</tr>)}</tbody></table></div>{preview.errors.length > 0 && <div className="mt-4 rounded-2xl bg-amber-50 p-4 text-sm font-semibold text-amber-800">{preview.errors.map((e)=>`${e.row}: ${e.message}`).join(" · ")}</div>}<button type="button" onClick={confirmImport} className="mt-4 rounded-2xl bg-teal-500 px-5 py-3 text-sm font-bold text-white">Import bestätigen</button></> : <p className="mt-3 text-sm text-slate-500">Noch keine Datei geladen.</p>}</Card></div></>;
}
