import { Card, PageHeader } from "@/components/ui";

export default function OfflinePage() {
  return <main className="min-h-screen bg-slate-50 p-6"><div className="mx-auto max-w-xl"><PageHeader eyebrow="Offline" title="CleanCheck ist gerade offline" subtitle="Die Mitarbeiter-App kann vorbereitete Einsätze lokal zwischenspeichern. Sobald wieder Internet verfügbar ist, werden Aktionen synchronisiert." /><Card><p className="text-sm text-slate-600">Öffnen Sie den Einsatz erneut oder prüfen Sie den Sync-Status in der Mitarbeiter-App. Fotos und Mängel bleiben lokal vorgemerkt, bis die Verbindung wiederhergestellt ist.</p></Card></div></main>;
}
