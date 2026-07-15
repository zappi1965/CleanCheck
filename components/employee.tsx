"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { areas, checklist, serviceObjects } from "@/lib/demo-data";
import { resolveQrToken } from "@/lib/qr";
import { useDemoState } from "@/lib/demo-state";
import { proofIssueTone, validateShiftCompletion } from "@/lib/proof-rules";
import { AppViewport, PhoneFrame } from "./device-frame";
import { Badge, ButtonLink, Card, ProgressBar } from "./ui";

export function EmployeeHome() {
  const { state, resetDemo, syncQueue } = useDemoState();
  const object = serviceObjects.find((item) => item.id === "obj-buero")!;
  const shift = state.shifts.find((item) => item.id === "shift-today")!;
  const secondShift = state.shifts.find((item) => item.id === "shift-seeblick")!;
  const openDefects = state.defects.filter((item) => item.shiftId === "shift-today" && item.status !== "Erledigt").length;

  return (
    <MobilePage title="Heutige Einsätze" eyebrow="Mitarbeiter-App">
      <div className="rounded-[28px] bg-gradient-to-br from-sky-500 via-cyan-500 to-teal-500 p-5 text-white shadow-lg shadow-sky-500/20">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-white/80">Heute · Europe/Berlin</p>
            <h1 className="mt-2 text-3xl font-black">Heutige Einsätze</h1>
            <p className="mt-2 text-sm text-white/90">2 Einsätze geplant · {shift.status === "abgeschlossen" ? "1 abgeschlossen" : "1 gestartet"} · Offline-Sync vorbereitet</p>
          </div>
          <div className="rounded-2xl bg-white/15 px-3 py-2 text-right backdrop-blur">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-white/75">Schicht</p>
            <p className="text-xl font-black">08:00</p>
          </div>
        </div>
      </div>
      <NextActionCard
        title={shift.status === "gestartet" ? "Einsatz fortsetzen" : "Nächsten Einsatz starten"}
        detail={`${object.name} · ${shift.progress}% erledigt · ${state.syncStatus}`}
        primaryHref={shift.status === "gestartet" ? "/employee/object-check/shift-today" : "/employee/scan"}
        primaryLabel={shift.status === "gestartet" ? "Jetzt weiterarbeiten" : "QR scannen"}
      />
      <div className="mt-4 space-y-4">
        <ShiftCard objectName={object.name} address={object.address} time="08:00–09:15" status={labelStatus(shift.status)} progress={shift.progress} href="/employee/object-check/shift-today" />
        <ShiftCard objectName="Ferienwohnung Seeblick" address="Strandweg 8" time="11:00–12:30" status={labelStatus(secondShift.status)} progress={secondShift.progress} href="/employee/scan" />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <ButtonLink href="/employee/scan" className="w-full">QR scannen</ButtonLink>
        <ButtonLink href="/employee/guided/shift-today" variant="secondary" className="w-full">Geführter Modus</ButtonLink>
      </div>
      <ButtonLink href="/employee/defects/new" variant="secondary" className="mt-3 w-full">Problem melden</ButtonLink>
      <div className="mt-4 grid grid-cols-3 gap-3">
        <MiniStat label="Aufgaben" value={`${state.completedTaskIds.length}/${checklist.tasks.length}`} />
        <MiniStat label="Fotos" value={`${state.photos.length}`} />
        <MiniStat label="Mängel" value={`${openDefects}`} />
      </div>
      <OfflineStatus syncStatus={state.syncStatus} queueCount={state.offlineQueue.length} onSync={syncQueue} />
      <button onClick={resetDemo} className="mt-4 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-600 shadow-sm">Demo zurücksetzen</button>
    </MobilePage>
  );
}


function NextActionCard({ title, detail, primaryHref, primaryLabel }: { title: string; detail: string; primaryHref: string; primaryLabel: string }) {
  return (
    <Card className="mt-4 border-sky-100 bg-gradient-to-br from-white to-sky-50 p-5">
      <Badge tone="info">Was muss ich jetzt tun?</Badge>
      <h2 className="mt-3 text-2xl font-black tracking-tight text-slate-950">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">{detail}</p>
      <div className="mt-4 grid gap-3">
        <ButtonLink href={primaryHref} className="w-full text-base">{primaryLabel}</ButtonLink>
        <ButtonLink href="/employee/defects/new" variant="secondary" className="w-full">Problem melden</ButtonLink>
      </div>
    </Card>
  );
}

function labelStatus(status: string) {
  if (status === "wartet_auf_freigabe") return "wartet auf Freigabe";
  return status;
}

function ShiftCard({ objectName, address, time, status, progress, href }: { objectName: string; address: string; time: string; status: string; progress: number; href: string }) {
  return (
    <Link href={href} className="block rounded-[28px] border border-slate-200 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">{time}</p>
          <h2 className="mt-1 text-2xl font-black text-slate-950">{objectName}</h2>
          <p className="mt-1 text-sm text-slate-500">{address}</p>
        </div>
        <Badge tone={status.includes("abgeschlossen") || status.includes("Freigabe") ? "success" : status === "gestartet" ? "info" : "neutral"}>{status}</Badge>
      </div>
      <div className="mt-4"><ProgressBar value={progress} /></div>
    </Link>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return <div className="rounded-2xl border border-slate-200 bg-white p-3 text-center shadow-sm"><p className="text-xs text-slate-500">{label}</p><p className="mt-1 text-2xl font-black text-slate-950">{value}</p></div>;
}

export function QrScannerDemo() {
  const searchParams = useSearchParams();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [token, setToken] = useState("");
  const [cameraStatus, setCameraStatus] = useState("Kamera noch nicht gestartet");
  const [cameraActive, setCameraActive] = useState(false);
  const { startShift } = useDemoState();
  const result = useMemo(() => token ? resolveQrToken(token) : null, [token]);

  useEffect(() => { const fromUrl = searchParams.get("token"); if (fromUrl) setToken(fromUrl); }, [searchParams]);
  useEffect(() => () => stopCamera(), []);

  function simulate() { setToken("cc_obj_buero_muellergmbh"); }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraActive(false);
  }

  async function startCamera() {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraStatus("Dieser Browser unterstützt keinen Kamerazugriff. Bitte Demo-QR oder manuelle Eingabe nutzen.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
      setCameraStatus("Kamera aktiv. QR-Code vor die Kamera halten.");
      scanFrame();
    } catch {
      setCameraStatus("Kamera konnte nicht gestartet werden. Bitte Demo-QR oder manuelle Eingabe nutzen.");
    }
  }

  async function scanFrame() {
    const Detector = (globalThis as unknown as { BarcodeDetector?: new (options?: { formats?: string[] }) => { detect(input: HTMLVideoElement): Promise<Array<{ rawValue: string }>> } }).BarcodeDetector;
    if (!Detector) {
      setCameraStatus("Kamera läuft. Automatische QR-Erkennung wird von diesem Browser nicht unterstützt; Token bitte manuell eingeben.");
      return;
    }
    const detector = new Detector({ formats: ["qr_code"] });
    const loop = async () => {
      if (!videoRef.current || !streamRef.current) return;
      try {
        const codes = await detector.detect(videoRef.current);
        const raw = codes[0]?.rawValue;
        if (raw) {
          const url = new URL(raw, window.location.origin);
          setToken(url.searchParams.get("token") || raw);
          setCameraStatus("QR-Code erkannt.");
          stopCamera();
          return;
        }
      } catch {}
      window.requestAnimationFrame(loop);
    };
    window.requestAnimationFrame(loop);
  }

  return (
    <MobilePage title="QR-Code scannen" eyebrow="Objektstart">
      <Card className="p-5 text-center">
        <div className="overflow-hidden rounded-[2rem] border-2 border-dashed border-sky-200 bg-sky-50">
          <video ref={videoRef} playsInline muted className={`${cameraActive ? "block" : "hidden"} h-72 w-full object-cover`} />
          {!cameraActive && <div className="flex h-72 items-center justify-center text-sky-600"><div><div className="mx-auto mb-3 grid h-28 w-28 grid-cols-3 gap-2">{Array.from({ length: 9 }).map((_, i) => <span key={i} className="rounded-md bg-sky-300" />)}</div><p className="font-bold">Browser-QR-Scanner</p><p className="mt-1 text-xs text-sky-700">Kamera, Demo-Fallback oder manuelle Eingabe</p></div></div>}
        </div>
        <p className="mt-3 rounded-2xl bg-slate-50 p-3 text-xs font-semibold text-slate-600">{cameraStatus}</p>
        <div className="mt-4 grid grid-cols-2 gap-3"><button onClick={cameraActive ? stopCamera : startCamera} className="rounded-2xl bg-gradient-to-r from-sky-500 to-cyan-500 py-4 font-bold text-white">{cameraActive ? "Kamera stoppen" : "Kamera starten"}</button><button onClick={simulate} className="rounded-2xl border border-slate-200 bg-white py-4 font-bold text-slate-700">Demo-QR</button></div>
        <input value={token} onChange={(e) => setToken(e.target.value)} placeholder="QR-Token oder QR-URL manuell eingeben" className="mt-3 w-full rounded-2xl border border-slate-200 px-4 py-3" />
      </Card>
      {result && <Card className="mt-4 border-teal-200 bg-teal-50"><Badge tone="success">QR-Code erkannt</Badge><h2 className="mt-3 text-2xl font-black">Sie sind am richtigen Objekt.</h2><p className="mt-2 text-slate-600">{result.name}<br />{result.address}</p><Link onClick={startShift} href="/employee/object-check/shift-today" className="mt-5 flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-sky-500 to-cyan-500 px-5 py-4 text-sm font-bold text-white">Einsatz starten</Link></Card>}
      {token && !result && <Card className="mt-4 border-rose-200 bg-rose-50"><Badge tone="danger">Nicht berechtigt</Badge><p className="mt-3 font-semibold text-rose-900">Dieser QR-Code konnte keinem freigegebenen Objekt zugeordnet werden.</p></Card>}
    </MobilePage>
  );
}

export function ObjectCheckScreen() {
  const { state, toggleTask } = useDemoState();
  const done = state.completedTaskIds;
  const progress = Math.round((done.length / checklist.tasks.length) * 100);
  const object = serviceObjects[0];
  const shift = state.shifts.find((item) => item.id === "shift-today")!;
  const missingRequiredPhotos = checklist.tasks.filter((task) => task.minPhotos > 0 && !state.photos.some((photo) => photo.taskId === task.id || photo.area.includes(areaName(task.areaId)))).length;
  return (
    <MobilePage title="ObjektCheck" eyebrow="Einsatz vor Ort">
      <Card className="p-5">
        <div className="flex items-start gap-4"><div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-2xl">⌂</div><div><h1 className="text-2xl font-black">{object.name}</h1><p className="mt-1 text-sm text-slate-500">{object.address}</p><p className="mt-1 text-xs text-slate-400">07.07.2026 · {shift.actualStart ? "08:03 Check-in" : "noch kein Check-in"}</p></div></div>
        <div className="mt-5 flex items-center justify-between"><p className="text-sm font-semibold text-slate-600">Fortschritt</p><p className="text-sm font-bold text-sky-600">{progress}%</p></div>
        <div className="mt-2"><ProgressBar value={progress} /></div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs font-bold text-slate-600"><span className="rounded-2xl bg-slate-50 py-2">{done.length}/{checklist.tasks.length} Aufgaben</span><span className="rounded-2xl bg-slate-50 py-2">{state.photos.length} Fotos</span><span className="rounded-2xl bg-slate-50 py-2">{state.defects.filter((d)=>d.shiftId === "shift-today").length} Mängel</span></div>
      </Card>
      <Card className="mt-4 border-teal-100 bg-teal-50/80 p-4">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-teal-500 font-black text-white">!</span>
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-teal-700">Nächster Schritt</p>
            <h2 className="mt-1 text-xl font-black text-slate-950">Aufgaben abhaken oder Problem melden.</h2>
            <p className="mt-1 text-sm leading-6 text-teal-900">Große Touchflächen, klare Pflichtfotos und Check-out-Sperre bei fehlenden Nachweisen im Live-Modus.</p>
          </div>
        </div>
      </Card>
      <div className="mt-4 space-y-3">
        {checklist.tasks.map((task, index) => {
          const checked = done.includes(task.id);
          return <button key={task.id} onClick={() => toggleTask(task.id)} className="w-full rounded-[28px] border border-slate-200 bg-white p-5 text-left shadow-card transition active:scale-[0.99]"><div className="flex items-center gap-4"><span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl font-black ${checked ? "bg-teal-500 text-white" : "bg-slate-100 text-slate-400"}`}>{checked ? "✓" : index + 1}</span><div className="min-w-0 flex-1"><p className="font-bold text-slate-900">{task.title}</p><p className="mt-1 text-xs text-slate-500">{task.photoMode === "before_after" ? "Vorher- und Nachher-Foto Pflicht" : task.photoMode === "min_one" ? "mindestens 1 Foto" : task.photoMode === "after" ? "Nachher-Foto Pflicht" : "Foto optional / bei Mangel"}</p>{checked && <p className="mt-1 text-xs font-semibold text-teal-600">Erledigt · 08:{30 + index * 4}</p>}</div></div></button>;
        })}
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3"><ButtonLink href="/employee/photos" variant="secondary" className="w-full">Fotos</ButtonLink><ButtonLink href="/employee/defects/new" variant="secondary" className="w-full">Mangel</ButtonLink></div>
      <ButtonLink href="/employee/guided/shift-today" className="mt-3 w-full">Geführten Einsatzmodus öffnen</ButtonLink>
      <ButtonLink href="/employee/signature" variant="secondary" className="mt-3 w-full">Digitale Signatur</ButtonLink>
      <ButtonLink href="/employee/complete" className="mt-3 w-full text-base">Einsatz abschließen</ButtonLink>
      <div className={`mt-4 rounded-2xl p-4 text-sm ${missingRequiredPhotos > 0 ? "bg-amber-50 text-amber-900" : "bg-teal-50 text-teal-900"}`}>{missingRequiredPhotos > 0 ? `${missingRequiredPhotos} Foto-Nachweise sind noch offen. Der Abschluss bleibt bis zum vollständigen Nachweis gesperrt.` : "Pflichtfotos vollständig. Einsatz kann abgeschlossen werden."}</div>
    </MobilePage>
  );
}

function areaName(areaId: string) {
  return areas.find((item) => item.id === areaId)?.name || "";
}

export function PhotoDocumentation() {
  const { state, addPhoto } = useDemoState();
  const [uploading, setUploading] = useState<string | null>(null);
  const sections = ["Eingangsbereich", "Küche", "Sanitärbereich"];

  async function uploadFile(section: string, type: "before" | "after" | "general", file?: File | null) {
    if (!file) {
      addPhoto(section, type);
      return;
    }
    setUploading(section);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("bucket", "photos");
      form.append("shiftId", "shift-today");
      form.append("area", section);
      const response = await fetch("/api/storage/upload", { method: "POST", body: form });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload.ok || !payload.url) throw new Error(payload.message || "Upload fehlgeschlagen");
      addPhoto(section, type, { id: payload.photo?.id, url: payload.url, uploadMode: payload.mode, sizeBytes: payload.sizeBytes, note: `${section} · ${payload.fileName || "Foto"}` });
    } catch {
      window.dispatchEvent(new CustomEvent("cleancheck-toast", { detail: { tone: "danger", message: "Foto konnte nicht hochgeladen werden und zählt nicht als Nachweis." } }));
    } finally {
      setUploading(null);
    }
  }

  return <MobilePage title="Fotodokumentation" eyebrow="Fotos"><p className="text-sm leading-6 text-slate-600">Dokumentieren Sie die gereinigten Bereiche mit Fotos. Uploads werden lokal gespeichert oder – mit Supabase-Keys – in Supabase Storage abgelegt.</p><div className="mt-4 space-y-4">{sections.map((section, idx) => { const photos = state.photos.filter((photo) => photo.area.includes(section)); const type = idx === 2 ? "before" : "after"; return <Card key={section}><div className="flex items-center justify-between"><h2 className="font-black">{section}</h2><Badge tone={photos.length > 0 ? "success" : idx === 2 ? "warning" : "neutral"}>{photos.length > 0 ? `${photos.length} Foto${photos.length > 1 ? "s" : ""}` : "offen"}</Badge></div><div className="mt-4 grid grid-cols-3 gap-2">{photos.slice(0, 2).map((photo)=><div key={photo.id} className="flex h-20 items-end rounded-2xl bg-gradient-to-br from-sky-100 to-teal-100 p-2 text-[10px] font-bold text-slate-500">{new Intl.DateTimeFormat("de-DE", { hour:"2-digit", minute:"2-digit" }).format(new Date(photo.createdAt))}<br />{photo.uploadMode || "demo"}</div>)}<label className="flex h-20 cursor-pointer items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 px-2 text-center text-sm font-semibold text-slate-500"><input type="file" accept="image/*" capture="environment" className="hidden" onChange={(event) => uploadFile(section, type, event.target.files?.[0])} />{uploading === section ? "Upload …" : "Foto aufnehmen"}</label></div><button onClick={() => uploadFile(section, type)} className="mt-3 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-600">Demo-Foto ohne Kamera hinzufügen</button><input className="mt-4 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Notiz zum Bereich" defaultValue={photos[0]?.note || ""} /></Card>; })}</div></MobilePage>;
}

export function DefectForm() {
  const router = useRouter();
  const { addDefect } = useDemoState();
  const [submitted, setSubmitted] = useState(false);
  const [voiceNoteUrl, setVoiceNoteUrl] = useState("");
  const [aiStatus, setAiStatus] = useState("");
  const [suggestion, setSuggestion] = useState<{ title: string; areaId: string; priority: "Niedrig" | "Mittel" | "Hoch"; description: string } | null>(null);

  async function suggestFromText(text: string) {
    setAiStatus("KI-Vorschlag wird vorbereitet …");
    const response = await fetch("/api/ai/suggest-defect", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text }) });
    const payload = await response.json();
    setSuggestion(payload.suggestion);
    setAiStatus("Vorschlag erstellt. Bitte prüfen und dann speichern.");
  }

  function submit(formData: FormData) {
    const description = String(formData.get("description") || suggestion?.description || "Seifenspender an der Wand ist locker und wackelt.");
    addDefect({
      areaId: String(formData.get("areaId") || suggestion?.areaId || "area-wc-d"),
      title: String(formData.get("title") || suggestion?.title || "Seifenspender locker"),
      priority: String(formData.get("priority") || suggestion?.priority || "Mittel") as "Niedrig" | "Mittel" | "Hoch",
      description: voiceNoteUrl ? `${description}\n\nSprachnotiz: ${voiceNoteUrl}` : description,
      potentialExtraService: true
    });
    setSubmitted(true);
    setTimeout(() => router.push("/employee/object-check/shift-today"), 900);
  }
  return <MobilePage title="Mangel melden" eyebrow="Schneller Prozess">{submitted ? <Card className="border-teal-200 bg-teal-50"><Badge tone="success">Mangel gespeichert</Badge><h2 className="mt-3 text-2xl font-black">Der Mangel erscheint jetzt im Kunden- und Admin-Dashboard.</h2></Card> : <><div className="rounded-2xl bg-amber-50 p-4 text-sm font-semibold text-amber-900">Bitte beschreiben Sie den Mangel möglichst genau. KI-Vorschläge sind Assistenztexte und werden nie ungeprüft final übernommen.</div><form action={submit} className="mt-4 grid gap-4"><select name="areaId" defaultValue={suggestion?.areaId || "area-wc-d"} className="rounded-2xl border border-slate-200 px-4 py-3"><option value="area-wc-d">Sanitärbereich – Damen WC</option><option value="area-kitchen">Küche</option><option value="area-entry">Eingangsbereich</option></select><input name="title" className="rounded-2xl border border-slate-200 px-4 py-3" defaultValue={suggestion?.title || "Seifenspender locker"} placeholder="Mangelname" /><div className="grid grid-cols-3 gap-2">{["Niedrig", "Mittel", "Hoch"].map((p)=><label key={p} className="rounded-2xl border border-slate-200 bg-white p-3 text-center text-sm font-bold"><input type="radio" name="priority" value={p} defaultChecked={(suggestion?.priority || "Mittel")===p} className="mr-1" />{p}</label>)}</div><textarea name="description" className="rounded-2xl border border-slate-200 px-4 py-3" rows={5} defaultValue={suggestion?.description || "Seifenspender an der Wand ist locker und wackelt."} /><button type="button" onClick={() => suggestFromText("Seifenspender locker Damen WC wackelt")} className="rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 font-bold text-sky-700">KI-Vorschlag aus Text erzeugen</button>{aiStatus && <p className="rounded-2xl bg-slate-50 p-3 text-xs font-semibold text-slate-600">{aiStatus}</p>}<VoiceNoteRecorder onUploaded={setVoiceNoteUrl} /><button type="submit" className="rounded-2xl bg-gradient-to-r from-sky-500 to-cyan-500 px-4 py-4 font-bold text-white">Mangel melden</button></form></>}</MobilePage>;
}

function VoiceNoteRecorder({ onUploaded }: { onUploaded: (url: string) => void }) {
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const [status, setStatus] = useState("Sprachnotiz optional");
  const [recording, setRecording] = useState(false);

  async function start() {
    if (!navigator.mediaDevices?.getUserMedia) { setStatus("Audioaufnahme wird von diesem Browser nicht unterstützt."); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      chunksRef.current = [];
      recorder.ondataavailable = (event) => { if (event.data.size) chunksRef.current.push(event.data); };
      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        try {
          const form = new FormData();
          form.append("file", blob, `voice-${Date.now()}.webm`);
          form.append("bucket", "voice-notes");
          form.append("shiftId", "shift-today");
          form.append("area", "Mangelmeldung");
          const response = await fetch("/api/storage/upload", { method: "POST", body: form });
          const payload = await response.json().catch(() => ({}));
          if (!response.ok || !payload.ok || !payload.url) throw new Error(payload.message || "Sprachnotiz konnte nicht hochgeladen werden.");
          onUploaded(payload.url);
          setStatus(`Sprachnotiz gespeichert · ${(blob.size / 1024).toFixed(1)} KB`);
        } catch (error) {
          setStatus(error instanceof Error ? error.message : "Sprachnotiz konnte nicht hochgeladen werden.");
        }
      };
      recorder.start();
      setRecording(true);
      setStatus("Aufnahme läuft …");
    } catch {
      setStatus("Mikrofon konnte nicht gestartet werden.");
    }
  }
  function stop() { recorderRef.current?.stop(); setRecording(false); }
  return <div className="rounded-2xl border border-slate-200 bg-white p-3"><div className="flex items-center justify-between gap-3"><p className="text-sm font-semibold text-slate-600">{status}</p><button type="button" onClick={recording ? stop : start} className={`rounded-2xl px-4 py-3 text-sm font-bold ${recording ? "bg-rose-500 text-white" : "bg-white text-slate-700 ring-1 ring-slate-200"}`}>{recording ? "Stoppen" : "Sprachnotiz"}</button></div></div>;
}

export function SignatureScreen() {
  const { saveSignature, state } = useDemoState();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [signerName, setSignerName] = useState("Anna Kowalska");
  const [consent, setConsent] = useState(true);
  const [status, setStatus] = useState("Bereit zur Unterschrift auf diesem Gerät.");
  const [locationStatus, setLocationStatus] = useState<"not_requested" | "granted" | "denied" | "unavailable">("not_requested");
  const signature = state.signatures.find((item) => item.shiftId === "shift-today");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(36, 190);
    ctx.lineTo(canvas.width - 36, 190);
    ctx.stroke();
    ctx.fillStyle = "#94a3b8";
    ctx.font = "18px sans-serif";
    ctx.fillText("Bitte hier mit Finger oder Stift unterschreiben", 42, 174);
  }, []);

  function point(event: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * (canvas.width / rect.width), y: (event.clientY - rect.top) * (canvas.height / rect.height) };
  }
  function startDraw(event: React.PointerEvent<HTMLCanvasElement>) {
    drawingRef.current = true;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const p = point(event);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  }
  function draw(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const p = point(event);
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#0f172a";
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }
  function clear() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(36, 190);
      ctx.lineTo(canvas.width - 36, 190);
      ctx.stroke();
    }
    setStatus("Unterschrift geleert. Bitte erneut unterschreiben.");
  }
  async function requestLocation() {
    if (!navigator.geolocation) { setLocationStatus("unavailable"); return; }
    navigator.geolocation.getCurrentPosition(
      () => setLocationStatus("granted"),
      () => setLocationStatus("denied"),
      { enableHighAccuracy: false, timeout: 5000 }
    );
  }
  async function save() {
    if (!consent) { setStatus("Bitte Bestätigung aktivieren, bevor die Unterschrift gespeichert wird."); return; }
    const canvas = canvasRef.current;
    if (!canvas) return;
    setStatus("Unterschrift wird gespeichert …");
    const dataUrl = canvas.toDataURL("image/png");
    let url = dataUrl;
    try {
      const blob = await (await fetch(dataUrl)).blob();
      const form = new FormData();
      form.append("file", blob, `onsite-signature-${Date.now()}.png`);
      form.append("bucket", "signatures");
      form.append("shiftId", "shift-today");
      form.append("area", "Vor-Ort-Unterschrift");
      const response = await fetch("/api/storage/upload", { method: "POST", body: form });
      const upload = await response.json().catch(() => ({}));
      if (!response.ok || !upload.ok || !upload.url) throw new Error(upload.message || "Signaturbild konnte nicht gespeichert werden.");
      url = upload.url;
    } catch (error) {
      if (navigator.onLine) {
        setStatus(error instanceof Error ? error.message : "Signaturbild konnte nicht gespeichert werden.");
        return;
      }
    }
    const deviceLabel = `${navigator.platform || "Gerät"} · ${navigator.userAgent.slice(0, 80)}`;
    const payload = { shiftId: "shift-today", signerName, signerRole: "employee" as const, signatureMethod: "drawn_on_device" as const, imageUrl: url, deviceLabel, consentText: "Ich bestätige die dokumentierte Leistung / Abnahme auf diesem Gerät.", locationStatus, signedAt: new Date().toISOString() };
    if (!navigator.onLine) {
      saveSignature({ signedBy: signerName, ...payload }, false);
      setStatus("Unterschrift wurde offline gespeichert und wird später synchronisiert.");
      return;
    }
    const signatureResponse = await fetch("/api/signatures", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) }).catch(() => null);
    const signatureResult = await signatureResponse?.json().catch(() => ({}));
    if (!signatureResponse?.ok || !signatureResult?.ok) {
      setStatus(signatureResult?.message || "Unterschrift konnte nicht serverseitig gespeichert werden.");
      return;
    }
    saveSignature({ ...signatureResult.item, signedBy: signatureResult.item?.signedBy || signerName, ...payload }, true);
    setStatus("Vor-Ort-Unterschrift wurde gespeichert und dem Bericht/Audit-Log zugeordnet.");
  }

  return <MobilePage title="Auf Gerät unterschreiben" eyebrow="Vor-Ort-Abnahme"><Card><Badge tone="info">Finger / Stift / Touchscreen</Badge><h2 className="mt-3 text-2xl font-black">Unterschrift direkt auf diesem Gerät</h2><p className="mt-2 text-sm leading-6 text-slate-600">Mitarbeiter, Objektleiter oder Auftraggeber können direkt auf dem Smartphone oder Tablet unterschreiben. Die Signatur wird als Nachweisbild mit Gerätedaten gespeichert.</p><div className="mt-4 grid gap-3"><label className="text-sm font-bold text-slate-700">Name der unterschreibenden Person<input value={signerName} onChange={(event)=>setSignerName(event.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3" placeholder="Vor- und Nachname" /></label><p className="rounded-2xl bg-sky-50 p-3 text-xs font-semibold text-sky-800">Die Rolle wird aus der angemeldeten Sitzung übernommen und kann nicht im Browser geändert werden.</p></div><canvas ref={canvasRef} width={720} height={240} onPointerDown={startDraw} onPointerMove={draw} onPointerUp={() => { drawingRef.current = false; }} onPointerLeave={() => { drawingRef.current = false; }} className="mt-4 h-52 w-full touch-none rounded-3xl border-2 border-dashed border-slate-300 bg-white shadow-inner" /><label className="mt-4 flex gap-3 rounded-2xl bg-slate-50 p-3 text-sm font-semibold text-slate-700"><input type="checkbox" checked={consent} onChange={(event)=>setConsent(event.target.checked)} />Ich bestätige die dokumentierte Leistung / Abnahme auf diesem Gerät.</label>{signature && <p className="mt-3 rounded-2xl bg-teal-50 p-3 text-sm font-bold text-teal-700">Gespeichert: {signature.signerName || signature.signedBy} · {signature.signatureMethod === "drawn_on_device" ? "auf Gerät unterschrieben" : "digital bestätigt"}</p>}<p className="mt-3 rounded-2xl bg-white/70 p-3 text-xs font-semibold text-slate-600">Status: {status} · Standort: {locationStatus}</p><div className="mt-4 grid grid-cols-2 gap-3"><button onClick={clear} className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700">Leeren</button><button onClick={requestLocation} className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700">Standortstatus</button></div><button onClick={save} className="mt-3 w-full rounded-2xl bg-gradient-to-r from-sky-500 to-cyan-500 px-5 py-4 text-sm font-bold text-white">Unterschrift auf Gerät speichern</button><ButtonLink href="/employee/complete" variant="secondary" className="mt-3 w-full">Weiter zum Abschluss</ButtonLink></Card></MobilePage>;
}

export function CompleteShift() {
  const router = useRouter();
  const { state, completeShift } = useDemoState();
  const [status, setStatus] = useState("");
  const signature = state.signatures.find((item) => item.shiftId === "shift-today");
  const validation = validateShiftCompletion(state, "shift-today");
  const hardBlocked = validation.strictMode && validation.blockers.length > 0;

  async function finish(force = false) {
    setStatus("Abschluss wird geprüft …");
    if (!navigator.onLine) {
      if (validation.blockers.length > 0) {
        setStatus("Offline-Abschluss blockiert: Pflichtnachweise müssen zuerst vollständig lokal vorliegen.");
        return;
      }
      completeShift(true);
      setStatus("Abschluss wurde offline vorgemerkt und wird bei der nächsten Verbindung synchronisiert.");
      router.push("/employee");
      return;
    }
    const response = await fetch("/api/pilot/complete", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ shiftId: "shift-today", force }) }).catch(() => null);
    const result = await response?.json().catch(() => ({}));
    if (!response?.ok || !result?.ok) {
      setStatus(result?.message || "Abschluss konnte nicht gespeichert werden. Bitte erneut versuchen.");
      return;
    }
    completeShift(false);
    router.push("/customer");
  }

  return <MobilePage title="Einsatz abschließen" eyebrow="Finaler Check">
    <Card className={validation.blockers.length ? "border-amber-200 bg-amber-50" : "border-teal-200 bg-teal-50"}>
      <Badge tone={validation.blockers.length ? "warning" : "success"}>{validation.strictMode ? "strikte Prüfung" : "Soft-Prüfung"}</Badge>
      <h2 className="mt-3 text-2xl font-black">Nachweisprüfung vor Abschluss</h2>
      <p className="mt-2 text-slate-600">{validation.summary}</p>
      <div className="mt-4 space-y-2 text-sm text-slate-700"><p>✓ Check-in: {state.shifts.find((s)=>s.id === "shift-today")?.actualStart ? "erfasst" : "offen"}</p><p>✓ Aufgaben: {state.completedTaskIds.length}/{checklist.tasks.length}</p><p>✓ Fotos: {state.photos.length} gespeichert</p><p>✓ Mängel: {state.defects.filter((d)=>d.shiftId === "shift-today").length} gemeldet</p><p>{signature ? "✓" : "○"} Signatur: {signature ? "gespeichert" : "optional/offen"}</p><p>Nachweis-Score: {validation.score}%</p></div>
      {(validation.blockers.length || validation.warnings.length) && <div className="mt-4 space-y-2">{[...validation.blockers, ...validation.warnings].slice(0,6).map((issue)=><a key={issue.id} href={issue.actionHref || "#"} className="block rounded-2xl bg-white/80 p-3 text-sm"><Badge tone={proofIssueTone(issue)}>{issue.severity}</Badge><strong className="ml-2">{issue.title}</strong><p className="mt-1 text-slate-600">{issue.detail}</p></a>)}</div>}
      {status && <p className="mt-4 rounded-2xl bg-white/70 p-3 text-sm font-bold text-slate-700">{status}</p>}
      <button disabled={hardBlocked} onClick={() => finish(false)} className={`mt-5 w-full rounded-2xl px-5 py-4 text-sm font-bold text-white ${hardBlocked ? "bg-slate-300" : "bg-gradient-to-r from-sky-500 to-cyan-500"}`}>Abschluss bestätigen & Kundendashboard öffnen</button>
      {validation.blockers.length > 0 && !validation.strictMode && <button onClick={() => finish(true)} className="mt-3 w-full rounded-2xl border border-amber-200 bg-white px-5 py-4 text-sm font-bold text-amber-800">Demo-Override: mit Hinweisen abschließen</button>}
    </Card>
  </MobilePage>;
}

function MobileHeader({ title, eyebrow = "CleanCheck" }: { title: string; eyebrow?: string }) {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update); };
  }, []);
  return (
    <>
      <div className="phone-status-bar"><span>09:41</span><span>{online ? "5G" : "Offline"} · 88%</span></div>
      <header className="app-topbar">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-[11px] font-bold uppercase tracking-[0.18em] text-sky-600">{eyebrow}</p>
            <h1 className="mt-1 truncate text-xl font-black text-slate-950">{title}</h1>
          </div>
          <Badge tone={online ? "success" : "warning"}>{online ? "online" : "offline"}</Badge>
        </div>
      </header>
    </>
  );
}

function MobileBottomNav() {
  const pathname = usePathname();
  const items = [
    ["/employee", "◷", "Einsatz"],
    ["/employee/scan", "⌁", "Scan"],
    ["/employee/defects/new", "!", "Mängel"],
    ["/login", "◎", "Profil"]
  ] as const;
  return <nav aria-label="Mitarbeiter-Navigation" className="mobile-bottom-nav"><div className="mx-auto grid max-w-md grid-cols-4 gap-1">{items.map(([href, icon, label]) => {
    const active = href === "/employee" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
    return <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`rounded-2xl px-2 py-2.5 text-center text-xs font-bold transition ${active ? "bg-sky-50 text-sky-700" : "text-slate-500 hover:bg-slate-50"}`}><div className="text-base leading-none">{icon}</div><div className="mt-1 truncate">{label}</div></Link>;
  })}</div></nav>;
}

function MobilePage({ title, eyebrow, children }: { title: string; eyebrow?: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-100 px-0 py-0 sm:px-6 sm:py-8">
      <PhoneFrame>
        <AppViewport>
          <div className="min-h-[756px] pb-24">
            <MobileHeader title={title} eyebrow={eyebrow} />
            <main className="mx-auto max-w-md px-4 py-5">{children}</main>
            <MobileBottomNav />
          </div>
        </AppViewport>
      </PhoneFrame>
    </div>
  );
}

function OfflineStatus({ syncStatus, queueCount, onSync }: { syncStatus: string; queueCount: number; onSync: () => void }) {
  return <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600 shadow-sm"><div className="flex items-center justify-between"><span className="font-bold">Verbindung</span><Badge tone={syncStatus === "online" ? "success" : syncStatus.includes("fehlgeschlagen") ? "danger" : "warning"}>{syncStatus}</Badge></div><p className="mt-2">Offline-Queue aktiv: {queueCount} lokale Aktion{queueCount === 1 ? "" : "en"}. Aufgaben, Fotos, Mängel, Signaturen und Check-out können bei schlechtem Empfang zwischengespeichert werden.</p><button onClick={onSync} className="mt-3 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700">Queue synchronisieren</button></div>;
}
