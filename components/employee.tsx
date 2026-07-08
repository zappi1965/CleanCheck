"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { activities, checklist, serviceObjects, shifts } from "@/lib/demo-data";
import { resolveQrToken } from "@/lib/qr";
import { Badge, ButtonLink, Card, ProgressBar } from "./ui";

export function EmployeeHome() {
  const object = serviceObjects.find((item) => item.id === "obj-buero")!;
  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <MobileHeader />
      <main className="mx-auto max-w-md px-4 py-5">
        <div className="mb-5 rounded-3xl bg-gradient-to-br from-sky-500 to-teal-500 p-5 text-white shadow-soft">
          <p className="text-sm opacity-80">Heute · Europe/Berlin</p>
          <h1 className="mt-2 text-3xl font-black">Heutige Einsätze</h1>
          <p className="mt-2 text-sm opacity-90">2 Einsätze geplant · 1 gestartet · Offline-Sync vorbereitet</p>
        </div>
        <ShiftCard objectName={object.name} address={object.address} time="08:00–09:15" status="gestartet" progress={72} href="/employee/object-check/shift-today" />
        <ShiftCard objectName="Ferienwohnung Seeblick" address="Strandweg 8" time="11:00–12:30" status="geplant" progress={0} href="/employee/scan" />
        <div className="mt-5 grid grid-cols-2 gap-3">
          <ButtonLink href="/employee/scan" className="w-full">QR scannen</ButtonLink>
          <ButtonLink href="/employee/defects/new" variant="secondary" className="w-full">Mangel melden</ButtonLink>
        </div>
        <OfflineStatus />
      </main>
      <MobileBottomNav />
    </div>
  );
}

function ShiftCard({ objectName, address, time, status, progress, href }: { objectName: string; address: string; time: string; status: string; progress: number; href: string }) {
  return <Link href={href} className="mb-4 block rounded-3xl border border-slate-200 bg-white p-5 shadow-card"><div className="flex items-start justify-between gap-4"><div><p className="text-sm text-slate-500">{time}</p><h2 className="mt-1 text-xl font-black text-slate-950">{objectName}</h2><p className="mt-1 text-sm text-slate-500">{address}</p></div><Badge tone={status === "gestartet" ? "info" : "neutral"}>{status}</Badge></div><div className="mt-4"><ProgressBar value={progress} /></div></Link>;
}

export function QrScannerDemo() {
  const [token, setToken] = useState("");
  const result = useMemo(() => token ? resolveQrToken(token) : null, [token]);
  function simulate() { setToken("cc_obj_buero_muellergmbh"); }
  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <MobileHeader title="QR-Code scannen" />
      <main className="mx-auto max-w-md px-4 py-5">
        <Card className="p-5 text-center">
          <div className="mx-auto flex h-64 items-center justify-center rounded-[2rem] border-2 border-dashed border-sky-200 bg-sky-50 text-sky-600">
            <div><div className="mx-auto mb-3 grid h-28 w-28 grid-cols-3 gap-2">{Array.from({ length: 9 }).map((_, i) => <span key={i} className="rounded-md bg-sky-300" />)}</div><p className="font-bold">Kamera-Scanner vorbereitet</p><p className="mt-1 text-xs text-sky-700">Fallback für lokales Dev-Setup nutzen</p></div>
          </div>
          <button onClick={simulate} className="mt-5 w-full rounded-2xl bg-sky-500 py-4 font-bold text-white">Demo-QR simulieren</button>
          <input value={token} onChange={(e) => setToken(e.target.value)} placeholder="QR-Token manuell eingeben" className="mt-3 w-full rounded-2xl border border-slate-200 px-4 py-3" />
        </Card>
        {result && <Card className="mt-4 border-teal-200 bg-teal-50"><Badge tone="success">QR-Code erkannt</Badge><h2 className="mt-3 text-2xl font-black">Sie sind am richtigen Objekt.</h2><p className="mt-2 text-slate-600">{result.name}<br />{result.address}</p><ButtonLink href="/employee/object-check/shift-today" className="mt-5 w-full">Einsatz starten</ButtonLink></Card>}
        {token && !result && <Card className="mt-4 border-rose-200 bg-rose-50"><Badge tone="danger">Nicht berechtigt</Badge><p className="mt-3 font-semibold text-rose-900">Dieser QR-Code konnte keinem freigegebenen Objekt zugeordnet werden.</p></Card>}
      </main>
      <MobileBottomNav />
    </div>
  );
}

export function ObjectCheckScreen() {
  const [done, setDone] = useState<string[]>(["task-entry", "task-trash", "task-wc"]);
  const progress = Math.round((done.length / checklist.tasks.length) * 100);
  const object = serviceObjects[0];
  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <MobileHeader title="ObjektCheck" />
      <main className="mx-auto max-w-md px-4 py-5">
        <Card className="p-5">
          <div className="flex items-start gap-4"><div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-2xl">⌂</div><div><h1 className="text-2xl font-black">{object.name}</h1><p className="mt-1 text-sm text-slate-500">{object.address}</p><p className="mt-1 text-xs text-slate-400">07.07.2026 · 08:03 Check-in</p></div></div>
          <div className="mt-5 flex items-center justify-between"><p className="text-sm font-semibold text-slate-600">Fortschritt</p><p className="text-sm font-bold text-sky-600">{progress}%</p></div>
          <div className="mt-2"><ProgressBar value={progress} /></div>
        </Card>
        <div className="mt-4 space-y-3">
          {checklist.tasks.map((task, index) => {
            const checked = done.includes(task.id);
            return <button key={task.id} onClick={() => setDone((current) => checked ? current.filter((id) => id !== task.id) : [...current, task.id])} className="w-full rounded-3xl border border-slate-200 bg-white p-4 text-left shadow-card"><div className="flex items-center gap-4"><span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl font-black ${checked ? "bg-teal-500 text-white" : "bg-slate-100 text-slate-400"}`}>{checked ? "✓" : index + 1}</span><div className="min-w-0 flex-1"><p className="font-bold text-slate-900">{task.title}</p><p className="mt-1 text-xs text-slate-500">{task.photoMode === "before_after" ? "Vorher- und Nachher-Foto Pflicht" : task.photoMode === "min_one" ? "mindestens 1 Foto" : task.photoMode === "after" ? "Nachher-Foto Pflicht" : "Foto optional / bei Mangel"}</p>{checked && <p className="mt-1 text-xs font-semibold text-teal-600">Erledigt · 08:{30 + index * 4}</p>}</div></div></button>;
          })}
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3"><ButtonLink href="/employee/photos" variant="secondary" className="w-full">Fotos</ButtonLink><ButtonLink href="/employee/defects/new" variant="secondary" className="w-full">Mangel</ButtonLink></div>
        <ButtonLink href="/employee/complete" className="mt-3 w-full">Einsatz abschließen</ButtonLink>
        <div className="mt-4 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">Pflichtfotos werden vor Abschluss geprüft. Fehlende Nachweise erzeugen eine Eskalation.</div>
      </main>
      <MobileBottomNav />
    </div>
  );
}

export function PhotoDocumentation() {
  const sections = ["Eingangsbereich", "Küche", "Sanitärbereich"];
  return <MobilePage title="Fotodokumentation"><p className="text-slate-600">Dokumentieren Sie die gereinigten Bereiche mit Fotos.</p><div className="mt-4 space-y-4">{sections.map((section, idx) => <Card key={section}><div className="flex items-center justify-between"><h2 className="font-black">{section}</h2><Badge tone={idx < 2 ? "success" : "warning"}>{idx < 2 ? "vollständig" : "offen"}</Badge></div><div className="mt-4 grid grid-cols-3 gap-2"><div className="h-20 rounded-2xl bg-sky-100"/><div className="h-20 rounded-2xl bg-teal-100"/><button className="h-20 rounded-2xl border-2 border-dashed border-slate-300 text-sm font-semibold text-slate-500">Foto hinzufügen</button></div><input className="mt-4 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Notiz zum Bereich" /></Card>)}</div></MobilePage>;
}

export function DefectForm() {
  return <MobilePage title="Mangel melden"><div className="rounded-2xl bg-amber-50 p-4 text-sm font-semibold text-amber-900">Bitte beschreiben Sie den Mangel möglichst genau.</div><form className="mt-4 grid gap-4"><select className="rounded-2xl border border-slate-200 px-4 py-3"><option>Sanitärbereich – Damen WC</option><option>Küche</option><option>Eingangsbereich</option></select><select className="rounded-2xl border border-slate-200 px-4 py-3"><option>Seifenspender locker</option><option>Mülleimer Deckel beschädigt</option><option>Lampe defekt</option><option>Sonstiges</option></select><div className="grid grid-cols-3 gap-2">{["Niedrig", "Mittel", "Hoch"].map((p)=><label key={p} className="rounded-2xl border border-slate-200 bg-white p-3 text-center text-sm font-bold"><input type="radio" name="priority" defaultChecked={p==="Mittel"} className="sr-only" />{p}</label>)}</div><textarea className="rounded-2xl border border-slate-200 px-4 py-3" rows={5} defaultValue="Seifenspender an der Wand ist locker und wackelt." /><button type="button" className="rounded-2xl border border-slate-200 bg-white px-4 py-3 font-bold">Sprachnotiz aufnehmen</button><button type="button" className="rounded-2xl bg-sky-500 px-4 py-4 font-bold text-white">Mangel melden</button></form></MobilePage>;
}

export function SignatureScreen() { return <MobilePage title="Digitale Unterschrift"><Card><p className="text-sm text-slate-600">Optional je Einsatz aktivierbar. Signatur wird im Bericht gespeichert.</p><div className="mt-4 flex h-48 items-center justify-center rounded-3xl border-2 border-dashed border-slate-300 bg-slate-50 text-slate-400">Unterschriftenfeld</div><ButtonLink href="/employee/complete" className="mt-4 w-full">Signatur speichern</ButtonLink></Card></MobilePage>; }

export function CompleteShift() { return <MobilePage title="Einsatz abschließen"><Card className="border-teal-200 bg-teal-50"><Badge tone="success">Bereit zum Abschluss</Badge><h2 className="mt-3 text-2xl font-black">Alle Pflichtaufgaben erledigt.</h2><p className="mt-2 text-slate-600">Check-out-Zeit, GPS-Hinweis und Bericht werden erzeugt. Der Bericht wartet auf interne Freigabe.</p><div className="mt-4 space-y-2 text-sm text-slate-700"><p>✓ Check-in: 08:03</p><p>✓ Pflichtfotos: vollständig</p><p>✓ Mängel: 1 gemeldet</p><p>✓ Synchronisation: online</p></div><ButtonLink href="/employee" className="mt-5 w-full">Abschluss bestätigen</ButtonLink></Card></MobilePage>; }

function MobileHeader({ title = "CleanCheck" }: { title?: string }) { return <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 px-4 py-4 backdrop-blur"><div className="mx-auto flex max-w-md items-center justify-between"><Link href="/employee" className="font-black text-slate-950">{title}</Link><Badge tone="success">online</Badge></div></header>; }
function MobileBottomNav() { const items = [["/employee", "Einsatz"], ["/employee/defects/new", "Mängel"], ["/customer/messages", "Nachrichten"], ["/login", "Profil"]]; return <nav className="fixed bottom-0 left-0 right-0 z-20 border-t border-slate-200 bg-white/95 backdrop-blur"><div className="mx-auto grid max-w-md grid-cols-4 px-2 py-2">{items.map(([href,label])=><Link key={href} href={href} className="rounded-2xl px-2 py-2 text-center text-xs font-bold text-slate-600 hover:bg-slate-50">{label}</Link>)}</div></nav>; }
function MobilePage({ title, children }: { title: string; children: React.ReactNode }) { return <div className="min-h-screen bg-slate-50 pb-24"><MobileHeader title={title} /><main className="mx-auto max-w-md px-4 py-5">{children}</main><MobileBottomNav /></div>; }
function OfflineStatus() { return <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600"><div className="flex items-center justify-between"><span className="font-bold">Verbindung</span><Badge tone="success">online</Badge></div><p className="mt-2">Offline-Queue, lokale Speicherung und Konfliktprüfung sind vorbereitet.</p></div>; }
