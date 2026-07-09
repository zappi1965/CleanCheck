import Link from "next/link";
import { appConfig } from "@/lib/config";
import { activities, checklist, defects } from "@/lib/demo-data";
import { AppViewport, BrowserFrame, PhoneFrame } from "./device-frame";
import { Badge, ButtonLink, Card, ProgressBar, Section } from "./ui";
import { LeadForm } from "./lead-form";
import { AnimatedCounter, ScrollProgress, ScrollReveal, StaggerReveal, TiltCard } from "./motion";
import { BeforeAfterSection, BuyerObjectionsSection, ConversionProofStrip, PilotOfferSection, ProductScreensSection } from "./conversion-sections";
import { ProductScreenshotsLandingSection } from "./pilot-experience";

export function LandingPage() {
  return (
    <div className="apple-landing">
      <ScrollProgress />
      <LandingNav />
      <Hero />
      <ConversionProofStrip />
      <LandingKpis />
      <ProofStory />
      <Problem />
      <BeforeAfterSection />
      <Solution />
      <ProductScreensSection />
      <ProductScreenshotsLandingSection />
      <Features />
      <TargetGroups />
      <EmployeeAppSection />
      <CustomerDashboardSection />
      <AiSection />
      <TrustSection />
      <Pricing />
      <PilotOfferSection />
      <ReportPreview />
      <BuyerObjectionsSection />
      <Faq />
      <FinalCta />
      <Footer />
    </div>
  );
}

function LandingNav() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/60 bg-white/78 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex min-w-0 items-center gap-3">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-sky-500 to-teal-500 font-black text-white shadow-lg shadow-sky-500/20 transition group-hover:scale-105">CC</div>
          <div className="min-w-0">
            <p className="truncate font-black text-slate-950">{appConfig.productName}</p>
            <p className="truncate text-xs text-slate-500">{appConfig.alternateName} · Proof of Service</p>
          </div>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-semibold text-slate-600 md:flex">
          <a className="transition hover:text-sky-700" href="#story">Ablauf</a>
          <a className="transition hover:text-sky-700" href="#funktionen">Funktionen</a>
          <a className="transition hover:text-sky-700" href="#preise">Preise</a>
          <a className="transition hover:text-sky-700" href="#kontakt">Demo</a>
          <Link className="transition hover:text-sky-700" href="/login">Login</Link>
        </nav>
        <ButtonLink href="/login" className="hidden sm:inline-flex">Demo öffnen</ButtonLink>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="hero-apple mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[.98fr_1.02fr] lg:px-8 lg:py-24">
      <ScrollReveal className="hero-copy-glow flex flex-col justify-center" direction="left">
        <Badge tone="success">Proof of Service für Reinigung & Objektbetreuung</Badge>
        <h1 className="hero-title-gradient mt-6 max-w-5xl text-5xl font-black tracking-[-0.045em] sm:text-6xl lg:text-7xl">
          Reinigungsqualität sichtbar machen. Ohne WhatsApp-Chaos.
        </h1>
        <p className="hero-subcopy mt-6 max-w-2xl text-lg leading-8 text-slate-600 sm:text-xl sm:leading-9">
          {appConfig.productName} führt Mitarbeitende vor Ort durch Einsätze, sammelt Nachweise, erkennt offene Punkte und erstellt professionelle Kundenberichte — mit QR-Code, Checkliste, Foto, Signatur und Audit-Trail.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/demo">Live-Demo ansehen</ButtonLink>
          <ButtonLink href="#kontakt" variant="secondary">Pilot anfragen</ButtonLink>
          <ButtonLink href="/customer/reports" variant="ghost">Beispielbericht</ButtonLink>
        </div>
        <StaggerReveal className="mt-7 flex flex-wrap gap-3 text-sm text-slate-500">
          <span className="metric-pill">QR-Check-in</span>
          <span className="metric-pill">Pflichtfotos</span>
          <span className="metric-pill">Kundenberichte</span>
          <span className="metric-pill">kein Dauertracking</span>
        </StaggerReveal>
      </ScrollReveal>
      <ScrollReveal direction="right" delay={120}>
        <HeroVisual />
      </ScrollReveal>
    </section>
  );
}

function HeroVisual() {
  return (
    <div className="hero-visual-stage relative">
      <div className="hero-orb hero-orb-1" />
      <div className="hero-orb hero-orb-2" />
      <div className="hero-orb hero-orb-3" />
      <div className="relative grid items-center gap-6 lg:grid-cols-[.95fr_1.05fr]">
        <PhoneFrame className="hero-phone-premium lg:-rotate-2">
          <AppViewport>
            <div className="phone-status-bar"><span>09:41</span><span>5G · 100%</span></div>
            <div className="app-topbar">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0"><p className="text-xs font-bold uppercase tracking-wide text-sky-600">CleanCheck</p><h3 className="truncate text-lg font-black text-slate-950">Heutige Einsätze</h3></div>
                <Badge tone="success">online</Badge>
              </div>
            </div>
            <div className="px-4 py-4">
              <div className="rounded-[30px] bg-gradient-to-r from-sky-500 to-teal-500 p-5 text-white shadow-lg shadow-sky-500/20">
                <p className="text-sm text-white/80">Heute · 08:00–09:15</p>
                <h4 className="mt-2 text-3xl font-black leading-tight">Büro Müller GmbH</h4>
                <p className="mt-1 text-sm text-white/90">Bahnhofstraße 15 · 5 Bereiche</p>
              </div>
              <div className="mt-4 rounded-[30px] border border-slate-200 bg-white p-4 shadow-card">
                <div className="flex items-center justify-between gap-3"><p className="text-sm font-semibold text-slate-500">Fortschritt</p><Badge tone="info">3 / 5</Badge></div>
                <div className="mt-3"><ProgressBar value={64} /></div>
                <div className="mt-4 space-y-2">
                  {checklist.tasks.slice(0, 4).map((task, idx) => (
                    <div key={task.id} className="flex items-center gap-3 rounded-2xl bg-slate-50 px-3 py-3 text-sm">
                      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-2xl font-black ${idx < 2 ? "bg-teal-500 text-white" : "bg-white text-slate-400 ring-1 ring-slate-200"}`}>{idx < 2 ? "✓" : idx + 1}</span>
                      <span className="min-w-0 font-semibold text-slate-700">{task.title}</span>
                    </div>
                  ))}
                </div>
                <Link href="/employee/guided/shift-today" className="mt-4 flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-sky-500 to-cyan-500 px-4 py-3.5 text-center text-sm font-bold text-white shadow-lg shadow-sky-500/20 transition hover:scale-[1.01]">Geführten Modus öffnen</Link>
              </div>
            </div>
          </AppViewport>
        </PhoneFrame>
        <div className="hidden space-y-5 self-center lg:block">
          <TiltCard className="rounded-[28px]">
            <Card className="glass-panel">
              <div className="flex items-center justify-between gap-3"><div className="min-w-0"><p className="text-sm text-slate-500">Kunden-Dashboard</p><h3 className="text-xl font-black">Leistung auf einen Blick</h3></div><Badge tone="info">PDF verfügbar</Badge></div>
              <div className="mt-5 grid grid-cols-3 gap-3">
                <MiniKpi label="Aufgaben" value="7/7" />
                <MiniKpi label="Fotos" value="3" />
                <MiniKpi label="Qualität" value="96%" />
              </div>
            </Card>
          </TiltCard>
          <TiltCard className="rounded-[28px]">
            <Card>
              <p className="text-sm font-semibold text-slate-500">Live-Aktivitäten</p>
              <div className="mt-4 space-y-3">
                {activities.slice(0, 4).map((activity) => (
                  <div key={activity.id} className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3 text-sm">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-teal-500" />
                    <span className="font-semibold text-slate-700">{activity.timestamp}</span>
                    <span className="min-w-0 text-slate-500">{activity.label}</span>
                  </div>
                ))}
              </div>
            </Card>
          </TiltCard>
        </div>
      </div>
    </div>
  );
}

function LandingKpis() {
  const kpis = [
    { label: "Aufgaben im Flow", value: 105, suffix: "+" },
    { label: "Pilot-Routen", value: 80, suffix: "+" },
    { label: "Nachweis-Score", value: 96, suffix: "%" }
  ];
  return (
    <ScrollReveal className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8" direction="up">
      <div className="landing-kpi-strip">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-[30px] border border-white/70 bg-white/78 p-6 shadow-card backdrop-blur">
            <p className="text-sm font-bold text-slate-500">{kpi.label}</p>
            <p className="mt-2 text-4xl font-black tracking-tight text-slate-950"><AnimatedCounter value={kpi.value} suffix={kpi.suffix} /></p>
          </div>
        ))}
      </div>
    </ScrollReveal>
  );
}

function ProofStory() {
  const steps = [
    { title: "Einsatz starten", text: "QR-Code scannen oder zugewiesenen Einsatz wählen. Check-in wird sauber protokolliert.", href: "/employee/scan" },
    { title: "Nachweise erfassen", text: "Checkliste, Pflichtfotos, Mängel, Sprachnotiz und Signatur direkt im geführten Flow.", href: "/employee/guided/shift-today" },
    { title: "Bericht freigeben", text: "Snapshot, Qualitätswert, Fotoanhänge und Kundenportal machen Leistung nachvollziehbar.", href: "/customer/reports" }
  ];
  return (
    <section id="story" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
      <div className="grid gap-8 lg:grid-cols-[.84fr_1.16fr]">
        <ScrollReveal className="story-step" direction="left">
          <Badge tone="info">Apple-artiger Produktflow</Badge>
          <h2 className="mt-5 max-w-xl text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">Ein ruhiger Ablauf. Von der Arbeit vor Ort bis zum Kundenbericht.</h2>
          <p className="mt-5 max-w-lg text-lg leading-8 text-slate-600">Die Landingpage erklärt das Produkt jetzt als geführte Story statt als starre Kartenwand. Jede Stufe verlinkt direkt in eine testbare App-Ansicht.</p>
        </ScrollReveal>
        <div className="space-y-5">
          {steps.map((step, index) => (
            <ScrollReveal key={step.title} delay={index * 120} direction="up">
              <Link href={step.href} className="story-card group block p-7 transition hover:-translate-y-1 hover:shadow-xl">
                <div className="flex items-start justify-between gap-4">
                  <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-slate-950 text-xl font-black text-white shadow-lg">{index + 1}</div>
                  <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-black uppercase tracking-wide text-sky-700 transition group-hover:bg-sky-100">öffnen</span>
                </div>
                <h3 className="mt-6 text-2xl font-black text-slate-950">{step.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">{step.text}</p>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function MiniKpi({ label, value }: { label: string; value: string }) {
  return <div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs text-slate-500">{label}</p><p className="mt-1 text-xl font-black text-slate-950">{value}</p></div>;
}

function Problem() {
  const items = ["Kunden reklamieren ohne klare Nachweise", "Fotos landen unstrukturiert in WhatsApp", "Mängel werden zu spät erkannt", "Objektleiter verlieren den Überblick", "Sonderleistungen werden nicht sauber dokumentiert", "Kleine Firmen wirken ohne digitale Berichte weniger professionell"];
  return <ScrollReveal><Section title="Schluss mit unklaren Absprachen, WhatsApp-Fotos und fehlenden Nachweisen." subtitle="CleanCheck strukturiert die Dokumentation direkt am Objekt und macht Leistung nachvollziehbar."><div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{items.map((item, i) => <ScrollReveal key={item} delay={i * 70}><Card><p className="font-semibold text-slate-800">{item}</p></Card></ScrollReveal>)}</div></Section></ScrollReveal>;
}

function Solution() {
  const columns = [
    { title: "Vor Ort", items: ["QR-Check-in oder Einsatzauswahl", "Checklisten mit Pflichtaufgaben", "Foto-, Audio- und Signaturnachweise"] },
    { title: "Im Team", items: ["Mängel- und Maßnahmenprozess", "Eskalationen und Freigaben", "Offline-Queue und Nachweisscore"] },
    { title: "Für Auftraggeber", items: ["Kundenportal", "professionelle PDF-Berichte", "objektbezogene Transparenz"] }
  ];
  return <Section eyebrow="Lösung" title="Vom Objekt bis zum Bericht in einem System."><div className="grid gap-5 lg:grid-cols-3">{columns.map((column, i)=><ScrollReveal key={column.title} delay={i*110}><Card><h3 className="text-xl font-black text-slate-950">{column.title}</h3><ul className="mt-4 space-y-3 text-sm text-slate-600">{column.items.map((item)=><li key={item} className="flex gap-3"><span className="shrink-0 text-teal-600">✓</span><span>{item}</span></li>)}</ul></Card></ScrollReveal>)}</div></Section>;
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
  return <Section id="funktionen" title="Die wichtigsten Funktionen für den operativen Alltag."><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{featureCards.map(([title, text], i) => <ScrollReveal key={title} delay={(i%4)*80}><TiltCard className="h-full rounded-[28px]"><Card className="h-full"><h3 className="font-black text-slate-950">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{text}</p></Card></TiltCard></ScrollReveal>)}</div></Section>;
}

function TargetGroups() {
  const groups = ["Reinigungsfirmen", "Hausmeisterdienste", "Facility Management", "Ferienwohnungen", "Objektbetreuung", "später Handwerk/Wartung"];
  return <Section title="Start in der Reinigung. Erweiterbar für weitere Vor-Ort-Dienstleistungen."><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{groups.map((group, i) => <ScrollReveal key={group} delay={i*70}><Card><Badge tone="info">Zielgruppe</Badge><h3 className="mt-3 text-xl font-black text-slate-950">{group}</h3></Card></ScrollReveal>)}</div></Section>;
}

function EmployeeAppSection() {
  return <Section title="Eine App, die während der Arbeit funktioniert — nicht nur im Büro." subtitle="Mobile-first, große Touch-Flächen, klare Checkliste, Foto-Upload, Mangelmeldung, Sprachnotiz und Offline-/Sync-Hinweise."><div className="grid items-center gap-8 lg:grid-cols-[.88fr_1.12fr]"><ScrollReveal direction="left"><PhoneFrame><AppViewport><div className="phone-status-bar"><span>09:41</span><span>5G · 91%</span></div><div className="app-topbar"><div className="flex items-center justify-between gap-3"><div className="min-w-0"><p className="text-xs font-bold uppercase tracking-wide text-sky-600">Geführter Einsatzmodus</p><h3 className="truncate text-lg font-black">Schritt 3 von 5</h3></div><Badge tone="warning">Nachweis fehlt</Badge></div></div><div className="px-4 py-4"><div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-card"><h4 className="text-2xl font-black">Waschbecken reinigen</h4><p className="mt-1 text-sm text-slate-500">Sanitärbereich · ca. 3 Minuten</p><p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">Armaturen und Waschbecken reinigen und trocken nachwischen. Nachher-Foto Pflicht.</p><div className="mt-4 rounded-2xl bg-amber-50 p-3 text-sm font-bold text-amber-800">Nachher-Foto Pflicht · 0 / 1 vorhanden</div><Link href="/employee/photos" className="mt-4 flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-sky-500 to-cyan-500 px-4 py-3.5 text-center font-bold text-white">Foto hinzufügen</Link><Link href="/employee/object-check/shift-today" className="mt-3 flex w-full items-center justify-center rounded-2xl bg-teal-500 px-4 py-3.5 text-center font-bold text-white">Erledigt & weiter</Link><div className="mt-4 grid grid-cols-2 gap-2">{["Defekt","Fehlt","Verschmutzt","Zusatzleistung"].map((item)=><Link href="/employee/complete" key={item} className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 text-center text-xs font-bold text-slate-600">{item}</Link>)}</div></div></div></AppViewport></PhoneFrame></ScrollReveal><ScrollReveal direction="right"><Card><h3 className="text-xl font-black">Mitarbeiter-Flow</h3><ul className="mt-4 space-y-3 text-sm text-slate-600">{["Heutige Einsätze sehen", "QR-Code scannen oder Objekt ohne QR aus zugewiesenem Einsatz öffnen", "Check-in mit Zeitstempel und optional GPS", "Pflichtfotos, Vorher-/Nachher-Fotos und Mängel erfassen", "Sprachnotiz aufnehmen und Einsatz abschließen", "Synchronisationsstatus bei schlechtem Empfang anzeigen"].map((item) => <li key={item} className="flex gap-3"><span className="shrink-0 text-teal-600">✓</span><span>{item}</span></li>)}</ul></Card></ScrollReveal></div></Section>;
}

function CustomerDashboardSection() {
  return <Section title="Transparenz für Ihre Kunden — ohne zusätzlichen Aufwand." subtitle="Auftraggeber sehen nur freigegebene Daten: abgeschlossene Einsätze, Fotos, Mängel, Aktivitäten, Bewertungen und PDF-Berichte."><ScrollReveal><BrowserFrame><div className="grid gap-5 p-5 lg:grid-cols-3"><Card className="lg:col-span-2"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm text-slate-500">Kunden-Dashboard</p><h3 className="text-2xl font-black">Übersicht Ihrer Objekte</h3></div><Badge tone="success">7/7 Aufgaben erledigt</Badge></div><div className="mt-5 grid gap-3 sm:grid-cols-4"><MiniKpi label="Objekte" value="4"/><MiniKpi label="Einsätze" value="28"/><MiniKpi label="Mängel" value="3"/><MiniKpi label="Qualität" value="94%"/></div><div className="mt-6 grid gap-4 md:grid-cols-2"><div className="rounded-2xl bg-slate-50 p-4"><p className="font-bold">Fotodokumentation</p><div className="mt-3 grid grid-cols-3 gap-2"><div className="h-20 rounded-2xl bg-sky-100"/><div className="h-20 rounded-2xl bg-teal-100"/><div className="h-20 rounded-2xl bg-slate-200"/></div></div><div className="rounded-2xl bg-slate-50 p-4"><p className="font-bold">Gemeldete Mängel</p>{defects.slice(0,2).map((d)=><p key={d.id} className="mt-2 text-sm text-slate-600">• {d.title} · {d.priority}</p>)}</div></div></Card><Card><h3 className="font-bold">Qualitätsverlauf</h3><div className="mt-5 flex h-44 items-end gap-2 rounded-2xl bg-slate-50 p-4">{[62,76,70,82,88,84,94].map((h,i)=><div key={i} className="flex-1 rounded-t-xl bg-gradient-to-t from-sky-500 to-teal-400" style={{height:`${h}%`}} />)}</div></Card></div></BrowserFrame></ScrollReveal></Section>;
}

function AiSection() {
  const items = ["Mängelbeschreibung aus Foto oder Sprachnotiz", "automatische Berichtszusammenfassung", "Monatsberichte", "Qualitätsanalyse", "Checklisten-Vorschläge je Objekt", "Formulierung von Kundenantworten"];
  return <Section title="KI unterstützt dort, wo Dokumentation sonst Zeit kostet." subtitle="KI ist als Assistenz gedacht. Menschen prüfen und freigeben Mängel, Berichte und Nachrichten."><div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{items.map((item, i) => <ScrollReveal key={item} delay={i*70}><Card><Badge tone="info">Assistenz</Badge><p className="mt-3 font-semibold">{item}</p></Card></ScrollReveal>)}</div></Section>;
}

function TrustSection() {
  const items = ["kein Dauertracking", "GPS nur beim Check-in/Check-out", "klare Rollen und Rechte", "Auftraggeber sehen nur freigegebene Daten", "Fotos je Objekt/Kunde steuerbar", "Bewertungen intern, nicht für Reinigungskräfte sichtbar", "mandantenfähige Datenstruktur", "DSGVO-bewusste Konfiguration"];
  return <Section title="Transparenz ohne Überwachung." subtitle="CleanCheck ist als Nachweisplattform gebaut, nicht als versteckte Mitarbeiterüberwachung."><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{items.map((item, i) => <ScrollReveal key={item} delay={i*45}><div className="rounded-2xl border border-teal-100 bg-teal-50 px-4 py-3 text-sm font-semibold text-teal-900">{item}</div></ScrollReveal>)}</div></Section>;
}

function Pricing() {
  return <Section id="preise" title="Beispielpreise für die MVP-Positionierung." subtitle="Preise sind zentral konfigurierbar. Einrichtung, QR-Codes und Checklisten-Konfiguration ab 799 €."><div className="grid gap-5 lg:grid-cols-3">{appConfig.pricing.map((plan, i) => <ScrollReveal key={plan.name} delay={i*120}><Card className={plan.featured ? "border-sky-300 ring-4 ring-sky-100" : ""}><div className="flex items-center justify-between gap-3"><h3 className="text-2xl font-black">{plan.name}</h3>{plan.featured && <Badge tone="info">Beliebt</Badge>}</div><p className="mt-2 text-slate-500">{plan.note}</p><p className="mt-6 text-4xl font-black">{plan.price}<span className="text-base font-semibold text-slate-500"> / Monat</span></p><ul className="mt-6 space-y-3 text-sm text-slate-600">{plan.features.map((feature) => <li key={feature} className="flex gap-3"><span className="shrink-0 text-teal-600">✓</span><span>{feature}</span></li>)}</ul><ButtonLink href="#kontakt" className="mt-6 w-full">Demo anfragen</ButtonLink></Card></ScrollReveal>)}</div></Section>;
}

function ReportPreview() {
  return <Section title="Beispielbericht: sauber, prüfbar, downloadbar."><ScrollReveal><Card><div className="grid gap-6 lg:grid-cols-[1fr_.8fr]"><div><Badge tone="info">PDF-Bericht</Badge><h3 className="mt-3 text-2xl font-black">Leistungsnachweis Büro Müller GmbH</h3><p className="mt-2 text-slate-500">Einsatzzeit 08:03–09:04 · 7/7 Aufgaben · 3 Fotos · 1 Mangel · Bericht-ID SHIFT-TODAY</p><div className="mt-5 grid gap-3 sm:grid-cols-2">{["Objekt", "Einsatzzeit", "erledigte Aufgaben", "Fotos", "Mängel", "Bewertung"].map((item) => <div key={item} className="rounded-2xl bg-slate-50 p-4 font-semibold">{item}</div>)}</div><ButtonLink href="/customer/reports" className="mt-6">Bericht öffnen</ButtonLink></div><div className="rounded-3xl bg-slate-50 p-5"><p className="font-bold">Vorschau</p><div className="mt-4 space-y-3">{checklist.tasks.map((t)=><div key={t.id} className="flex justify-between gap-3 rounded-2xl bg-white p-3 text-sm"><span>{t.title}</span><span className="shrink-0 text-teal-600">✓</span></div>)}</div></div></div></Card></ScrollReveal></Section>;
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
  return <Section title="Häufige Fragen"><div className="grid gap-4 md:grid-cols-2">{faqs.map(([q,a], i)=><ScrollReveal key={q} delay={(i%2)*90}><Card><h3 className="font-bold">{q}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{a}</p></Card></ScrollReveal>)}</div></Section>;
}

function FinalCta() {
  return <Section title="Machen Sie Ihre Objektbetreuung sichtbar." subtitle="Starten Sie mit digitalen Nachweisen, klaren Checklisten und professionellen Berichten für Ihre Auftraggeber."><div id="kontakt" className="grid gap-6 lg:grid-cols-[.8fr_1fr]"><ScrollReveal direction="left"><Card><h3 className="text-2xl font-black">Demo anfragen</h3><p className="mt-3 text-slate-600">Das Formular speichert Leads im Adminbereich. Im echten Betrieb wird daraus CRM-Light inklusive Status, Notizen und Demo-Termin.</p><div className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm font-semibold text-slate-600">Pilot-Empfehlung: 799 € Setup + 299 €/Monat für 3 Monate.</div></Card></ScrollReveal><ScrollReveal direction="right"><Card><LeadForm /></Card></ScrollReveal></div></Section>;
}

function Footer() {
  return <footer className="border-t border-slate-200 bg-white"><div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-slate-500 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8"><p>© 2026 {appConfig.productName}. Arbeitstitel, Markenprüfung vor Launch nötig.</p><div className="flex flex-wrap gap-5"><Link href="/privacy">Datenschutz</Link><Link href="/imprint">Impressum</Link><Link href="/contact">Kontakt</Link><Link href="/login">Login</Link></div></div></footer>;
}
