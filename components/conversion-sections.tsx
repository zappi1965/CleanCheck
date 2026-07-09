import Link from "next/link";
import { Badge, ButtonLink, Card, Section, ProgressBar } from "./ui";
import { AppViewport, BrowserFrame, PhoneFrame } from "./device-frame";
import { ScrollReveal, TiltCard } from "./motion";

const proofCards = [
  { label: "Vorher", title: "WhatsApp-Fotos, Rückfragen, unklare Zuständigkeit", text: "Fotos liegen im Chat, Berichte werden manuell gebaut und Mängel gehen zwischen Objektleiter, Kunde und Team verloren." },
  { label: "Nachher", title: "Checkliste, Nachweis, Bericht und Maßnahme in einem Flow", text: "Jeder Einsatz erzeugt strukturierte Aufgaben, Fotos, Mängel, Signatur, Audit-Log und einen freigabefähigen Kundenbericht." }
];

export function ConversionProofStrip() {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
      <ScrollReveal>
        <div className="grid gap-4 rounded-[36px] border border-white/70 bg-white/75 p-4 shadow-card backdrop-blur md:grid-cols-4">
          {[["Pilotstart", "in 1 Objekt"], ["Nachweise", "Foto · Signatur · Audit"], ["Auftraggeber", "Bericht statt Bauchgefühl"], ["Datenschutz", "kein Dauertracking"]].map(([label, value]) => (
            <div key={label} className="rounded-[28px] bg-slate-50 px-5 py-4">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">{label}</p>
              <p className="mt-2 text-lg font-black text-slate-950">{value}</p>
            </div>
          ))}
        </div>
      </ScrollReveal>
    </section>
  );
}

export function BeforeAfterSection() {
  return (
    <Section eyebrow="Vorher / Nachher" title="CleanCheck verkauft nicht nur Software — es verkauft Nachweisbarkeit." subtitle="Der Nutzen muss für Reinigungsfirmen und Auftraggeber sofort sichtbar sein: weniger Diskussionen, bessere Dokumentation, schnellere Maßnahmen.">
      <div className="grid gap-5 lg:grid-cols-2">
        {proofCards.map((card, index) => (
          <ScrollReveal key={card.label} delay={index * 120} direction={index === 0 ? "left" : "right"}>
            <TiltCard className="h-full rounded-[32px]">
              <Card className={index === 0 ? "h-full border-rose-100 bg-rose-50/50" : "h-full border-teal-100 bg-teal-50/50"}>
                <Badge tone={index === 0 ? "danger" : "success"}>{card.label}</Badge>
                <h3 className="mt-4 text-2xl font-black tracking-tight text-slate-950">{card.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{card.text}</p>
                <div className="mt-6 grid gap-3">
                  {(index === 0 ? ["Chatverlauf suchen", "Fotos manuell zuordnen", "Kunde fragt nach Nachweisen"] : ["Einsatz prüfen", "Bericht freigeben", "Mangel als Maßnahme verfolgen"]).map((item) => (
                    <div key={item} className="flex items-center gap-3 rounded-2xl bg-white/80 px-4 py-3 text-sm font-bold text-slate-700 ring-1 ring-white/80">
                      <span className={index === 0 ? "text-rose-500" : "text-teal-600"}>{index === 0 ? "×" : "✓"}</span><span>{item}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </TiltCard>
          </ScrollReveal>
        ))}
      </div>
    </Section>
  );
}

export function ProductScreensSection() {
  return (
    <Section eyebrow="Produktansichten" title="Drei Oberflächen, ein sauberer Arbeitsablauf." subtitle="Mitarbeitende brauchen wenige große Aktionen. Admins brauchen Tagessteuerung. Auftraggeber brauchen Nachweise statt Fließtext.">
      <div className="grid items-center gap-8 xl:grid-cols-[.8fr_1.2fr]">
        <ScrollReveal direction="left">
          <PhoneFrame className="hero-phone-wide">
            <AppViewport>
              <div className="phone-status-bar"><span>09:41</span><span>5G</span></div>
              <div className="px-4 pt-16">
                <Badge tone="info">Arbeitsmodus</Badge>
                <h3 className="mt-4 text-3xl font-black tracking-tight text-slate-950">Was muss ich jetzt tun?</h3>
                <div className="mt-5 rounded-[30px] bg-gradient-to-br from-sky-500 to-teal-500 p-5 text-white shadow-lg shadow-sky-500/20">
                  <p className="text-sm text-white/80">Büro Müller · 08:00</p><h4 className="mt-2 text-2xl font-black">Einsatz starten</h4><p className="mt-1 text-sm text-white/90">QR scannen oder zugewiesenen Einsatz öffnen.</p>
                </div>
                <div className="mt-4 grid gap-3">
                  <Link href="/employee/scan" className="rounded-2xl bg-slate-950 px-5 py-4 text-center font-black text-white">QR scannen</Link>
                  <Link href="/employee/defects/new" className="rounded-2xl bg-amber-50 px-5 py-4 text-center font-black text-amber-900">Problem melden</Link>
                  <div className="rounded-2xl bg-teal-50 px-5 py-4 text-sm font-bold text-teal-800">Alles synchronisiert · Offline bereit</div>
                </div>
              </div>
            </AppViewport>
          </PhoneFrame>
        </ScrollReveal>
        <ScrollReveal direction="right">
          <BrowserFrame>
            <div className="grid gap-4 p-5 lg:grid-cols-3">
              <Card className="lg:col-span-2"><Badge tone="warning">Tagesleitstand</Badge><h3 className="mt-3 text-2xl font-black">Heute sofort prüfen</h3><div className="mt-5 space-y-3">{["3 Einsätze überfällig", "2 Berichte warten auf Freigabe", "1 Kunde hat Rückfrage", "4 Pflichtfotos fehlen"].map((item) => <div key={item} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 text-sm font-bold"><span>{item}</span><span className="text-sky-600">öffnen</span></div>)}</div></Card>
              <Card><Badge tone="success">Kunde</Badge><h3 className="mt-3 text-xl font-black">Dafür wurde bezahlt</h3><p className="mt-3 text-sm leading-6 text-slate-500">28 Einsätze, 94 % Qualität, 412 Fotobelege, 14 Mängel gelöst.</p><div className="mt-5"><ProgressBar value={94} /></div></Card>
            </div>
          </BrowserFrame>
        </ScrollReveal>
      </div>
    </Section>
  );
}

export function PilotOfferSection() {
  return (
    <Section id="pilot" eyebrow="Pilotpaket" title="Ein klarer Einstieg statt endloser Software-Einführung." subtitle="Für die erste Testphase sollte CleanCheck schnell in einem echten Objekt laufen und messbare Ergebnisse liefern.">
      <ScrollReveal>
        <div className="grid gap-5 xl:grid-cols-[1fr_.9fr]">
          <Card className="border-sky-100 bg-gradient-to-br from-sky-50 via-white to-teal-50 p-7"><Badge tone="success">Empfohlen für erste Pilotkunden</Badge><h3 className="mt-4 text-4xl font-black tracking-tight text-slate-950">799 € Setup + 299 €/Monat</h3><p className="mt-3 text-sm leading-7 text-slate-600">3 Monate Pilot, bis 5 Objekte, bis 10 Nutzer, inkl. Einrichtung, Checklisten, QR-Bogen, Kundenportal, Monatsbericht und Feedbackterminen.</p><div className="mt-6 grid gap-3 sm:grid-cols-2">{["Objekt & Räume einrichten", "Checkliste + Pflichtfotos", "Mitarbeiter-Testflow", "Kundenbericht + Monatsübersicht"].map((item) => <div key={item} className="rounded-2xl bg-white/80 px-4 py-3 text-sm font-bold text-slate-700 ring-1 ring-white">✓ {item}</div>)}</div><div className="mt-6 flex flex-wrap gap-3"><ButtonLink href="#kontakt">Pilot anfragen</ButtonLink><ButtonLink href="/admin/go-live" variant="secondary">Go-Live Flow ansehen</ButtonLink></div></Card>
          <Card><h3 className="text-2xl font-black">Für sehr kleine Betriebe</h3><p className="mt-3 text-sm leading-7 text-slate-600">Als Referenzdeal möglich: 399 € Setup + 199 €/Monat, aber nur mit Feedbacktermin, Testimonial-Option und echter Nutzung im Objekt.</p><div className="mt-5 space-y-3">{["nicht kostenlos starten", "klarer Pilotzeitraum", "Ergebnisse dokumentieren", "Referenz sichern"].map((item) => <div key={item} className="rounded-2xl bg-slate-50 px-4 py-3 text-sm font-bold text-slate-700">{item}</div>)}</div></Card>
        </div>
      </ScrollReveal>
    </Section>
  );
}

export function BuyerObjectionsSection() {
  const objections = [["Ist das Mitarbeiterüberwachung?", "Nein. CleanCheck ist als Nachweis- und Qualitätsprozess gebaut. Kein Dauertracking, GPS nur punktuell beim Check-in/Check-out."], ["Müssen Reinigungskräfte viel tippen?", "Nein. Die Mitarbeiter-App arbeitet mit großen Buttons, klaren Schritten, Fotos, Schnellmängeln und Offline-Sync."], ["Was sieht der Auftraggeber?", "Nur freigegebene Berichte, Nachweise, offene Maßnahmen und objektbezogene Qualitätsdaten."], ["Wie schnell ist der Pilot startklar?", "Ein erstes Objekt kann mit Vorlage, QR-Code, Checkliste und Testeinsatz innerhalb kurzer Zeit eingerichtet werden."]];
  return <Section title="Einwände, die Reinigungsfirmen wirklich haben." subtitle="Die Landingpage beantwortet die wichtigsten Bedenken direkt — Datenschutz, Bedienbarkeit, Kundensicht und Einstiegshürde."><div className="grid gap-4 lg:grid-cols-2">{objections.map(([q, a], index) => <ScrollReveal key={q} delay={index * 70}><Card><h3 className="text-lg font-black text-slate-950">{q}</h3><p className="mt-3 text-sm leading-7 text-slate-600">{a}</p></Card></ScrollReveal>)}</div></Section>;
}
