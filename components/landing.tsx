import Link from "next/link";
import { appConfig } from "@/lib/config";
import { activities, checklist, defects } from "@/lib/demo-data";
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
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-teal-500 font-black text-white">CC</div>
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
        <p className="mt-6 text-sm text-slate-500">Keine versteckte Überwachung: GPS nur optional beim Check-in/Check-out.</p>
      </div>
      <HeroVisual />
    </section>
  );
}

function HeroVisual() {
  return (
    <div className="relative">
      <div className="absolute -right-4 -top-4 h-32 w-32 rounded-full bg-teal-200/60 blur-2xl" />
      <div className="absolute -bottom-4 -left-4 h-40 w-40 rounded-full bg-sky-200/60 blur-2xl" />
      <div className="relative grid gap-5 lg:grid-cols-[.72fr_1fr]">
        <div className="rounded-[2.2rem] border border-slate-200 bg-slate-950 p-3 shadow-soft">
          <div className="rounded-[1.7rem] bg-white p-4">
            <div className="mb-4 flex items-center justify-between">
              <p className="font-black">ObjektCheck</p><Badge tone="success">online</Badge>
            </div>
            <Card className="p-4 shadow-none">
              <p className="text-sm text-slate-500">Büro Müller GmbH</p>
              <p className="font-bold">Bahnhofstraße 15</p>
              <p className="mt-1 text-xs text-slate-500">Heute · 08:00–09:15</p>
            </Card>
            <div className="my-4"><ProgressBar value={72} /></div>
            <div className="space-y-2">
              {checklist.tasks.slice(0, 4).map((task, idx) => <div key={task.id} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3 text-sm"><span className={`flex h-6 w-6 items-center justify-center rounded-full ${idx < 3 ? "bg-teal-500 text-white" : "bg-white text-slate-400 ring-1 ring-slate-200"}`}>{idx < 3 ? "✓" : ""}</span>{task.title}</div>)}
            </div>
            <button className="mt-4 w-full rounded-2xl bg-sky-500 py-3 text-sm font-bold text-white">Einsatz abschließen</button>
          </div>
        </div>
        <div className="space-y-5 self-center">
          <Card>
            <div className="flex items-center justify-between"><div><p className="text-sm text-slate-500">Kunden-Dashboard</p><h3 className="text-xl font-bold">Leistung auf einen Blick</h3></div><Badge tone="info">PDF verfügbar</Badge></div>
            <div className="mt-5 grid grid-cols-3 gap-3">
              <MiniKpi label="Aufgaben" value="7/7" />
              <MiniKpi label="Fotos" value="3" />
              <MiniKpi label="Qualität" value="96%" />
            </div>
          </Card>
          <Card>
            <p className="text-sm font-semibold text-slate-500">Live-Aktivitäten</p>
            <div className="mt-4 space-y-3">
              {activities.slice(0, 4).map((activity) => <div key={activity.id} className="flex items-center gap-3 text-sm"><span className="h-2 w-2 rounded-full bg-teal-500" /><span className="font-semibold text-slate-700">{activity.timestamp}</span><span className="text-slate-500">{activity.label}</span></div>)}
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
  const steps = ["QR-Code am Objekt scannen", "Aufgaben abhaken", "Fotos und Mängel dokumentieren", "Einsatz abschließen", "Auftraggeber erhält Bericht"];
  return <Section eyebrow="Ablauf" title="Vom Check-in bis zum Kundenbericht in fünf Schritten."><div className="grid gap-4 md:grid-cols-5">{steps.map((step, idx) => <Card key={step} className="relative"><div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-50 font-black text-sky-600">{idx + 1}</div><p className="font-bold text-slate-950">{step}</p></Card>)}</div></Section>;
}

function Features() {
  const items = ["QR-Code Check-in", "digitale Checklisten", "Fotodokumentation", "Vorher-/Nachher-Fotos", "Mängelmanagement", "GPS Check-in/Check-out", "digitale Unterschrift", "Kunden-Dashboard", "PDF-Berichte", "KI-Zusammenfassungen", "mehrsprachige Mitarbeiter-App", "E-Mail, Push, WhatsApp, SMS und In-App vorbereitet"];
  return <Section id="funktionen" eyebrow="Funktionen" title="Alles, was aus Objektservice einen prüfbaren Nachweis macht."><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{items.map((item) => <Card key={item} className="flex items-start gap-4"><span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600">✓</span><p className="font-semibold text-slate-800">{item}</p></Card>)}</div></Section>;
}

function TargetGroups() {
  const groups = [
    ["Reinigungsfirmen", "Professionelle Berichte statt Diskussionen über erledigte Leistungen."],
    ["Hausmeisterdienste", "Kontrollen, Mängel und Sonderleistungen sauber dokumentieren."],
    ["Facility Services", "Mehrere Objekte, Teams und Auftraggeber zentral steuern."],
    ["Ferienwohnungsservices", "Vorher-/Nachher-Nachweise und Schäden direkt beim Wechsel erfassen."],
    ["Hausverwaltungen", "Objektübergreifende Transparenz und Dienstleistervergleich vorbereiten."],
    ["Objektbetreuer", "Freie Bereiche, Räume und Checklisten je Objekt konfigurieren."]
  ];
  return <Section title="Für alle, die Objektleistungen sichtbar machen müssen."><div className="grid gap-4 md:grid-cols-3">{groups.map(([title, text]) => <Card key={title}><h3 className="font-bold text-slate-950">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{text}</p></Card>)}</div></Section>;
}

function EmployeeAppSection() {
  return <Section title="Einfach genug für den Alltag vor Ort." subtitle="Die Mitarbeiter-App ist mobile-first, mit großen Touch-Flächen, klarer Checkliste, Foto-Upload, Mangelmeldung, Sprachnotiz und Offline-/Sync-Hinweisen."><div className="grid gap-6 lg:grid-cols-2"><Card className="p-5"><div className="rounded-[2rem] border border-slate-200 bg-slate-50 p-4"><div className="rounded-[1.5rem] bg-white p-5"><p className="text-sm font-bold text-sky-600">ObjektCheck</p><h3 className="mt-2 text-2xl font-black">Büro Müller GmbH</h3><p className="text-sm text-slate-500">Bahnhofstraße 15 · Heute 08:00</p><div className="my-5"><ProgressBar value={72} /></div>{checklist.tasks.map((task, idx) => <div key={task.id} className="mb-3 flex items-center justify-between rounded-2xl border border-slate-100 p-4"><span className="font-semibold">{task.title}</span><span className={idx < 3 ? "text-teal-600" : "text-slate-300"}>{idx < 3 ? "✓" : "○"}</span></div>)}<button className="mt-2 w-full rounded-2xl bg-sky-500 py-4 font-bold text-white">Einsatz abschließen</button></div></div></Card><Card><h3 className="text-xl font-bold">Mitarbeiter-Flow</h3><ul className="mt-4 space-y-3 text-sm text-slate-600">{["Heutige Einsätze sehen", "QR-Code scannen oder Demo-QR simulieren", "Check-in mit Zeitstempel und optional GPS", "Pflichtfotos, Vorher-/Nachher-Fotos und Mängel erfassen", "Sprachnotiz aufnehmen und Einsatz abschließen", "Synchronisationsstatus bei schlechtem Empfang anzeigen"].map((item) => <li key={item} className="flex gap-3"><span className="text-teal-600">✓</span>{item}</li>)}</ul></Card></div></Section>;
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
