export const cleanCheckRelease = {
  stage: "Stage 24",
  name: "Final Polish & Operating Model",
  buildLabel: "Stage 24 · Final Polish",
  releasedAt: "2026-07-09",
  summary: "Informationsarchitektur, Betriebsstart, UX-Prüfung und Release-Kommunikation für den Pilotbetrieb.",
  highlights: [
    "gefuehrte Startzentrale statt Funktionsfriedhof",
    "UX-/Accessibility-Review mit konkreten Fix-Hinweisen",
    "Release Notes im Adminbereich",
    "kompakte Hauptnavigation mit gruppierten Detailmodulen",
    "Landingpage und App-Shell mit mehr visueller Ruhe"
  ]
} as const;

export type ReleaseRiskTone = "success" | "warning" | "danger" | "info" | "neutral";

export const releaseReadinessItems: { label: string; status: string; tone: ReleaseRiskTone; href: string }[] = [
  { label: "Vercel/Railway Build-Konfiguration", status: "vorbereitet", tone: "success", href: "/admin/technical-ops" },
  { label: "Supabase/RLS Live-Abnahme", status: "extern pruefen", tone: "warning", href: "/admin/live-mode" },
  { label: "DSGVO-/AVV-Dokumente", status: "juristisch pruefen", tone: "warning", href: "/admin/privacy-center" },
  { label: "Pilot-Feedbackkanal", status: "aktiv", tone: "success", href: "/admin/feedback" },
  { label: "Hauptflows", status: "geskriptet", tone: "success", href: "/admin/launch-room" },
  { label: "Produktionsgates", status: "streng vorbereitet", tone: "success", href: "/admin/live-mode" }
];

export const releaseNotes = [
  {
    title: "Stage 24: Final Polish & Operating Model",
    date: "09.07.2026",
    items: [
      "neue Startzentrale fuer den ersten Arbeitstag",
      "navigationsarme Fuehrung fuer Pilotkunden",
      "UX-Review mit Text-/Abstands-/Button- und Empty-State-Checks",
      "Release Notes und Version sichtbar im Adminbereich",
      "Sidebar gruppiert, damit neue Nutzer nicht von zu vielen Modulen erschlagen werden"
    ]
  },
  {
    title: "Stage 23: Pilot Experience",
    date: "09.07.2026",
    items: ["Pilotmodus", "Feedbacksystem", "Onboarding-Wizard", "Formularzustandsmuster", "Produktansichten auf der Landingpage"]
  },
  {
    title: "Stage 22: Product Polish",
    date: "09.07.2026",
    items: ["verkaufsstaerkere Landingpage", "vereinfachte Mitarbeiter-App", "Kundenwert-Block", "Live-Modus Strict Check"]
  }
];
