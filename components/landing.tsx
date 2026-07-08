import Link from "next/link";
import { appConfig } from "@/lib/config";
import { activities, checklist, defects } from "@/lib/demo-data";
import { AppViewport, PhoneFrame } from "./device-frame";
import { Badge, ButtonLink, Card, ProgressBar, Section } from "./ui";
import { LeadForm } from "./lead-form";

export function LandingPage() {
  return (
    <div className="soft-gradient">
      <LandingNav />
      <Hero />
      <Problem />
      <Solution />
      <Features />
      <TargetGroups />
      <EmployeeAppSection />
      <CustomerDashboardSection />
      <AiSection />
      <TrustSection />
      <Pricing />
      <ReportPreview />
      <Faq />
      <FinalCta />
      <Footer />
    </div>
  );
}

function LandingNav() {
  return (
    <header className="sticky top-0 z-30 border-b border-white/60 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-teal-500 font-black text-white shadow-lg shadow-sky-500/20">CC</div>
          <div>
            <p className="font-black text-slate-950">{appConfig.productName}</p>
            <p className="text-xs text-slate-500">{appConfig.alternateName} ready</p>
          </div>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-semibold text-slate-600 md:flex">
          <a href="#funktionen">Funktionen</a>
          <a href="#preise">Preise</a>
          <a href="#kontakt">Demo</a>
          <Link href="/login">Login</Link>
        </nav>
        <ButtonLink href="/login" className="hidden sm:inline-flex">Demo öffnen</ButtonLink>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.02fr_.98fr] lg:px-8 lg:py-24">
      <div className="flex flex-col justify-center">
        <Badge tone="success">Proof of Service für Dienstleistungen vor Ort</Badge>
        <h1 className="mt-6 max-w-4xl text-5xl font-black tracking-tight text-slate-950 sm:text-6xl">Der digitale Nachweis für jede Reinigung.</h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">{appConfig.productName} hilft Reinigungsfirmen, Hausmeisterdiensten und Objektbetreuern dabei, Einsätze transparent mit QR-Code, Checkliste, Foto, Zeitstempel und automatischem Bericht zu dokumentieren.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/demo">Demo ansehen</ButtonLink>
          <ButtonLink href="#kontakt" variant="secondary">Kostenloses Erstgespräch</ButtonLink>
          <ButtonLink href="/customer/reports" variant="ghost">Beispielbericht ansehen</ButtonLink>
        </div>
        <div className="mt-6 flex flex-wrap gap-3 text-sm text-slate-500">
          <span className="metric-pill">QR-Check-in</span>
          <span className="metric-pill">Pflichtfotos</span>
          <span className="metric-pill">Kundenberichte</span>
          <span className="metric-pill">ohne Dauertracking</span>
        </div>
      </div>
      <HeroVisual />
    </section>
  );
}

function HeroVisual() {
  return (
    <div className="relative">
      <div className="absolute -right-6 -top-6 h-36 w-36 rounded-full bg-teal-200/70 blur-3xl" />
      <div className="absolute -bottom-6 -left-6 h-40 w-40 rounded-full bg-sky-200/70 blur-3xl" />
      <div className="relative grid items-center gap-6 lg:grid-cols-[.95fr_1.05fr]">
        <PhoneFrame className="hero-phone-wide lg:-rotate-3">
          <AppViewport>
            <div className="phone-status-bar"><span>09:41</span><span>5G · 100%</span></div>
            <div className="app-topbar"><div className="flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-wide text-sky-600">CleanCheck</p><h3 className="text-lg font-black text-slate-950">Heutige Einsätze</h3></div><Badge tone="success">online</Badge></div></div>
            <div className="px-4 py-4">
              <div className="rounded-[28px] bg-gradient-to-r from-sky-500 to-teal-500 p-5 text-white shadow-lg shadow-sky-500/20">
                <p className="text-sm text-white/80">Heute · Europe/Berlin</p>
                <h4 className="mt-2 text-3xl font-black">Büro Müller GmbH</h4>
                <p className="mt-1 text-sm text-white/90">08:00–09:15 · Bahnhofstraße 15</p>
              </div>
              <div className="mt-4 rounded-[28px] border border-slate-200 bg-white p-4 shadow-card">
                <div className="flex items-center justify-between"><p className="text-sm font-semibold text-slate-500">Fortschritt</p><Badge tone="info">3 / 5</Badge></div>
                <div className="mt-3"><ProgressBar value={64} /></div>
                <div className="mt-4 space-y-2">
                  {checklist.tasks.slice(0, 4).map((task, idx) => (
                    <div key={task.id} className="flex items-center gap-3 rounded-2xl bg-slate-50 px-3 py-3 text-sm">
                      <span className={`grid h-8 w-8 place-items-center rounded-2xl font-black ${idx < 2 ? "bg-teal-500 text-white" : "bg-white text-slate-400 ring-1 ring-slate-200"}`}>{idx < 2 ? "✓" : idx + 1}</span>
                      <span className="font-semibold text-slate-700">{task.title}</span>
                    </div>
                  ))}
                </div>
                <button className="mt-4 w-full rounded-2xl bg-gradient-to-r from-sky-500 to-cyan-500 py-3.5 text-sm font-bold text-white">Geführten Modus öffnen</button>
              </div>
            </div>
          </AppViewport>
        </PhoneFrame>
        <div className="space-y-5 self-center">
          <Card className="glass-panel">
            <div className="flex items-center justify-between gap-3"><div><p className="text-sm text-slate-500">Kunden-Dashboard</p><h3 className="text-xl font-black">Leistung auf einen Blick</h3></div><Badge tone="info">PDF verfügbar</Badge></div>
            <div className="mt-5 grid grid-cols-3 gap-3">
              <MiniKpi label="Aufgaben" value="7/7" />
              <MiniKpi label="Fotos" value="3" />
              <MiniKpi label="Qualität" value="96%" />
            </div>
          </Card>
          <Card>
            <p className="text-sm font-semibold text-slate-500">Live-Aktivitäten</p>
            <div className="mt-4 space-y-3">
              {activities.slice(0, 4).map((activity) => (
                <div key={activity.id} className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3 text-sm">
                  <span className="h-2 w-2 rounded-full bg-teal-500" />
                  <span className="font-semibold text-slate-700">{activity.timestamp}</span>
                  <span className="text-slate-500">{activity.label}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function MiniKpi({ label, value }: { label: string; value: string }) { return <div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs text-slate-500">{label}</p><p className="mt-1 text-xl font-black text-slate-950">{value}</p></div>; }

function Problem() {
  const items = ["Kunden reklamieren ohne klare Nachweise", "Fotos landen unstrukturiert in WhatsApp", "Mängel werden zu spät erkannt", "Objektleiter verlieren den Überblick", "Sonderleistungen werden nicht sauber dokumentiert", "Kleine Firmen wirken ohne digitale Berichte weniger professionell"];
  return <Section title="Schluss mit unklaren Absprachen, WhatsApp-Fotos und fehlenden Nachweisen." subtitle="CleanCheck strukturiert die Dokumentation direkt am Objekt und macht Leistung nachvollziehbar."><div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{items.map((item) => <Card key={item}><p className="font-semibold text-slate-800">{item}</p></Card>)}</div></Section>;
}

function Solution() {
  const columns = [
    { title: "Vor Ort", items: ["QR-Check-in oder Einsatzauswahl", "Checklisten mit Pflichtaufgaben", "Foto-, Audio- und Signaturnachweise"] },
    { title: "Im Team", items: ["Mängel- und Maßnahmenprozess", "Eskalationen und Freigaben", "Offline-Queue und Nachweisscore"] },
    { title: "Für Auftraggeber", items: ["Kundenportal", "professionelle PDF-Berichte", "objektbezogene Transparenz"] }
  ];
  return <Section eyebrow="Lösung" title="Vom Objekt bis zum Bericht in einem System."><div className="grid gap-5 lg:grid-cols-3">{columns.map((column)=><Card key={column.title}><h3 className="text-xl font-black text-slate-950">{column.title}</h3><ul className="mt-4 space-y-3 text-sm text-slate-600">{column.items.map((item)=><li key={item} className="flex gap-3"><span className="text-teal-600">✓</span>{item}</li>)}</ul></Card>)}</div></Section>;
}

function Features() {
  const featureCards = [
    ["QR-Check-in", "Objekt starten per QR-Code oder zugewiesenem Einsatz."],
    ["Guided Flow", "Mitarbeiter werden Schritt für Schritt durch den Einsatz geführt."],
    ["Pflichtnachweise", "Fotos, Signatur und Aufgabenabschluss können strikt geprüft werden."],
    ["Mängelmanagement", "Mängel werden zu Maßnahmen, Fristen und Zusatzleistungen."],
    ["Kundenportal", "Berichte, Mängel und offene Aktionen für Auftraggeber."],
    ["PDF & Snapshots", "Berichte werden sauber als Nachweis und Snapshot gespeichert."],
    ["Offline-Queue", "Aktionen bleiben bei schlechtem Empfang nicht hängen."],
    ["Produktionsreife", "Readiness-Checks, Security Matrix und RLS-Testplan vorbereitet."]
  ];
  return <Section id="funktionen" title="Die wichtigsten Funktionen für den operativen Alltag."><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{featureCards.map(([title, text]) => <Card key={title}><h3 className="font-black text-slate-950">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{text}</p></Card>)}</div></Section>;
}

function TargetGroups() {
  const groups = [
    ["Reinigungsfirmen", "Leistung objektbezogen nachweisen und professioneller auftreten."],
    ["Hausmeisterdienste", "Kontrollen, Mängel und Sonderleistungen sauber dokumentieren."],
    ["Facility Services", "Mehrere Objekte, Teams und Auftraggeber zentral steuern."],
    ["Ferienwohnungsservices", "Vorher-/Nachher-Nachweise und Schäden direkt beim Wechsel erfassen."],
    ["Hausverwaltungen", "Objektübergreifende Transparenz und Dienstleistervergleich vorbereiten."],
    ["Objektbetreuer", "Freie Bereiche, Räume und Checklisten je Objekt konfigurieren."]
  ];
  return <Section title="Für alle, die Objektleistungen sichtbar machen müssen."><div className="grid gap-4 md:grid-cols-3">{groups.map(([title, text]) => <Card key={title}><h3 className="font-bold text-slate-950">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{text}</p></Card>)}</div></Section>;
}

function EmployeeAppSection() {
  return <Section title="Einfach genug für den Alltag vor Ort." subtitle="Die Mitarbeiter-App ist mobile-first, mit großen Touch-Flächen, klarer Checkliste, Foto-Upload, Mangelmeldung, Sprachnotiz und Offline-/Sync-Hinweisen."><div className="grid items-center gap-8 lg:grid-cols-[.88fr_1.12fr]"><PhoneFrame><AppViewport><div className="phone-status-bar"><span>09:41</span><span>5G · 91%</span></div><div className="app-topbar"><div className="flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-wide text-sky-600">Geführter Einsatzmodus</p><h3 className="text-lg font-black">Schritt 3 von 5</h3></div><Badge tone="warning">Nachweis fehlt</Badge></div></div><div className="px-4 py-4"><div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-card"><h4 className="text-2xl font-black">Waschbecken reinigen</h4><p className="mt-1 text-sm text-slate-500">Sanitärbereich · ca. 3 Minuten</p><p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">Armaturen und Waschbecken reinigen und trocken nachwischen. Nachher-Foto Pflicht.</p><div className="mt-4 rounded-2xl bg-amber-50 p-3 text-sm font-bold text-amber-800">Nachher-Foto Pflicht · 0 / 1 vorhanden</div><button className="mt-4 w-full rounded-2xl bg-gradient-to-r from-sky-500 to-cyan-500 py-3.5 font-bold text-white">Foto hinzufügen</button><button className="mt-3 w-full rounded-2xl bg-teal-500 py-3.5 font-bold text-white">Erledigt & weiter</button><div className="mt-4 grid grid-cols-2 gap-2">{["Defekt","Fehlt","Verschmutzt","Zusatzleistung"].map((item)=><div key={item} className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 text-center text-xs font-bold text-slate-600">{item}</div>)}</div></div></div></AppViewport></PhoneFrame><Card><h3 className="text-xl font-black">Mitarbeiter-Flow</h3><ul className="mt-4 space-y-3 text-sm text-slate-600">{["Heutige Einsätze sehen", "QR-Code scannen oder Objekt ohne QR aus zugewiesenem Einsatz öffnen", "Check-in mit Zeitstempel und optional GPS", "Pflichtfotos, Vorher-/Nachher-Fotos und Mängel erfassen", "Sprachnotiz aufnehmen und Einsatz abschließen", "Synchronisationsstatus bei schlechtem Empfang anzeigen"].map((item) => <li key={item} className="flex gap-3"><span className="text-teal-600">✓</span>{item}</li>)}</ul></Card></div></Section>;
}

function CustomerDashboardSection() {
  return <Section title="Transparenz für Ihre Kunden — ohne zusätzlichen Aufwand." subtitle="Auftraggeber sehen nur freigegebene Daten: abgeschlossene Einsätze, Fotos, Mängel, Aktivitäten, Bewertungen und PDF-Berichte."><div className="grid gap-5 lg:grid-cols-3"><Card className="lg:col-span-2"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm text-slate-500">Kunden-Dashboard</p><h3 className="text-2xl font-black">Übersicht Ihrer Objekte</h3></div><Badge tone="success">7/7 Aufgaben erledigt</Badge></div><div className="mt-5 grid gap-3 sm:grid-cols-4"><MiniKpi label="Objekte" value="4"/><MiniKpi label="Einsätze" value="28"/><MiniKpi label="Mängel" value="3"/><MiniKpi label="Qualität" value="94%"/></div><div className="mt-6 grid gap-4 md:grid-cols-2"><div className="rounded-2xl bg-slate-50 p-4"><p className="font-bold">Fotodokumentation</p><div className="mt-3 grid grid-cols-3 gap-2"><div className="h-20 rounded-2xl bg-sky-100"/><div className="h-20 rounded-2xl bg-teal-100"/><div className="h-20 rounded-2xl bg-slate-200"/></div></div><div className="rounded-2xl bg-slate-50 p-4"><p className="font-bold">Gemeldete Mängel</p>{defects.slice(0,2).map((d)=><p key={d.id} className="mt-2 text-sm text-slate-600">• {d.title} · {d.priority}</p>)}</div></div></Card><Card><h3 className="font-bold">Qualitätsverlauf</h3><div className="mt-5 flex h-44 items-end gap-2 rounded-2xl bg-slate-50 p-4">{[62,76,70,82,88,84,94].map((h,i)=><div key={i} className="flex-1 rounded-t-xl bg-gradient-to-t from-sky-500 to-teal-400" style={{height:`${h}%`}} />)}</div></Card></div></Section>;
}

function AiSection() {
  const items = ["Mängelbeschreibung aus Foto oder Sprachnotiz", "automatische Berichtszusammenfassung", "Monatsberichte", "Qualitätsanalyse", "Checklisten-Vorschläge je Objekt", "Formulierung von Kundenantworten"];
  return <Section title="KI unterstützt dort, wo Dokumentation sonst Zeit kostet." subtitle="KI ist als Assistenz gedacht. Menschen prüfen und freigeben Mängel, Berichte und Nachrichten."><div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{items.map((item) => <Card key={item}><Badge tone="info">Assistenz</Badge><p className="mt-3 font-semibold">{item}</p></Card>)}</div></Section>;
}

function TrustSection() {
  const items = ["kein Dauertracking", "GPS nur beim Check-in/Check-out", "klare Rollen und Rechte", "Auftraggeber sehen nur freigegebene Daten", "Fotos je Objekt/Kunde steuerbar", "Bewertungen intern, nicht für Reinigungskräfte sichtbar", "mandantenfähige Datenstruktur", "DSGVO-bewusste Konfiguration"];
  return <Section title="Transparenz ohne Überwachung." subtitle="CleanCheck ist als Nachweisplattform gebaut, nicht als versteckte Mitarbeiterüberwachung."><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{items.map((item) => <div key={item} className="rounded-2xl border border-teal-100 bg-teal-50 px-4 py-3 text-sm font-semibold text-teal-900">{item}</div>)}</div></Section>;
}

function Pricing() {
  return <Section id="preise" title="Beispielpreise für die MVP-Positionierung." subtitle="Preise sind zentral konfigurierbar. Einrichtung, QR-Codes und Checklisten-Konfiguration ab 799 €."><div className="grid gap-5 lg:grid-cols-3">{appConfig.pricing.map((plan) => <Card key={plan.name} className={plan.featured ? "border-sky-300 ring-4 ring-sky-100" : ""}><div className="flex items-center justify-between"><h3 className="text-2xl font-black">{plan.name}</h3>{plan.featured && <Badge tone="info">Beliebt</Badge>}</div><p className="mt-2 text-slate-500">{plan.note}</p><p className="mt-6 text-4xl font-black">{plan.price}<span className="text-base font-semibold text-slate-500"> / Monat</span></p><ul className="mt-6 space-y-3 text-sm text-slate-600">{plan.features.map((feature) => <li key={feature} className="flex gap-3"><span className="text-teal-600">✓</span>{feature}</li>)}</ul><ButtonLink href="#kontakt" className="mt-6 w-full">Demo anfragen</ButtonLink></Card>)}</div></Section>;
}

function ReportPreview() {
  return <Section title="Beispielbericht: sauber, prüfbar, downloadbar."><Card><div className="grid gap-6 lg:grid-cols-[1fr_.8fr]"><div><Badge tone="info">PDF-Bericht</Badge><h3 className="mt-3 text-2xl font-black">Leistungsnachweis Büro Müller GmbH</h3><p className="mt-2 text-slate-500">Einsatzzeit 08:03–09:04 · 7/7 Aufgaben · 3 Fotos · 1 Mangel · Bericht-ID SHIFT-TODAY</p><div className="mt-5 grid gap-3 sm:grid-cols-2">{["Objekt", "Einsatzzeit", "erledigte Aufgaben", "Fotos", "Mängel", "Bewertung"].map((item) => <div key={item} className="rounded-2xl bg-slate-50 p-4 font-semibold">{item}</div>)}</div><ButtonLink href="/customer/reports" className="mt-6">Bericht öffnen</ButtonLink></div><div className="rounded-3xl bg-slate-50 p-5"><p className="font-bold">Vorschau</p><div className="mt-4 space-y-3">{checklist.tasks.map((t)=><div key={t.id} className="flex justify-between rounded-2xl bg-white p-3 text-sm"><span>{t.title}</span><span className="text-teal-600">✓</span></div>)}</div></div></div></Card></Section>;
}

function Faq() {
  const faqs = [
    ["Ersetzt CleanCheck eine Zeiterfassung?", "Nein, es kann Check-in/Check-out optional abbilden. Eine vollwertige Zeiterfassung ist pro Organisation konfigurierbar und rechtlich separat zu prüfen."],
    ["Können Fotos verpflichtend gemacht werden?", "Ja, je Aufgabe: kein Foto, optional, mindestens ein Foto, Vorher, Nachher, Vorher/Nachher oder nur bei Mangel."],
    ["Sieht der Auftraggeber alle Fotos?", "Nur nach Einstellung: alle, freigegeben, nur im Bericht oder objektbasiert."],
    ["Gibt es GPS-Tracking?", "Kein Dauertracking. GPS ist nur optional beim Check-in und Check-out vorgesehen."],
    ["Funktioniert die App auf dem Smartphone?", "Ja, die Mitarbeiter-App ist mobile-first als Web-App konzipiert."],
    ["Können Mitarbeiter mehrere Sprachen nutzen?", "Deutsch ist primär, Englisch, Polnisch, Russisch und Ukrainisch sind vorbereitet."],
    ["Können PDF-Berichte automatisch verschickt werden?", "Ja, technisch vorbereitet – sofort, nach interner Prüfung oder manuell freigegeben."],
    ["Kann ich mit wenigen Objekten testen?", "Ja, Starter und Trial-Struktur sind vorbereitet."]
  ];
  return <Section title="Häufige Fragen"><div className="grid gap-4 md:grid-cols-2">{faqs.map(([q,a])=><Card key={q}><h3 className="font-bold">{q}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{a}</p></Card>)}</div></Section>;
}

function FinalCta() { return <Section title="Machen Sie Ihre Objektbetreuung sichtbar." subtitle="Starten Sie mit digitalen Nachweisen, klaren Checklisten und professionellen Berichten für Ihre Auftraggeber."><div id="kontakt" className="grid gap-6 lg:grid-cols-[.8fr_1fr]"><Card><h3 className="text-2xl font-black">Demo anfragen</h3><p className="mt-3 text-slate-600">Das Formular speichert Leads im Adminbereich. Im echten Betrieb wird daraus CRM-Light inklusive Status, Notizen und Demo-Termin.</p></Card><Card><LeadForm /></Card></div></Section>; }

function Footer() { return <footer className="border-t border-slate-200 bg-white"><div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-slate-500 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8"><p>© 2026 {appConfig.productName}. Arbeitstitel, Markenprüfung vor Launch nötig.</p><div className="flex gap-5"><Link href="/privacy">Datenschutz</Link><Link href="/imprint">Impressum</Link><Link href="/contact">Kontakt</Link><Link href="/login">Login</Link></div></div></footer>; }
