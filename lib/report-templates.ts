export type ReportTemplate = {
  id: string;
  name: string;
  audience: "customer" | "internal" | "management";
  sections: string[];
  branding: string;
  default: boolean;
};

export const reportTemplates: ReportTemplate[] = [
  { id: "tpl-standard", name: "Standard-Leistungsnachweis", audience: "customer", branding: "Logo + Akzentfarbe der Reinigungsfirma", default: true, sections: ["Deckblatt", "Management-Zusammenfassung", "Einsatzzeit", "Checkliste", "Fotobelege", "Mängel", "Signatur", "Freigabehistorie"] },
  { id: "tpl-monthly", name: "Monatsbericht Auftraggeber", audience: "management", branding: "White-Label möglich", default: false, sections: ["Monats-KPIs", "Qualitätsverlauf", "Pünktlichkeit", "Mängelquote", "Wiederholungsmängel", "Zusatzleistungen", "Nachweise"] },
  { id: "tpl-internal", name: "Interner Qualitätsbericht", audience: "internal", branding: "CleanCheck intern", default: false, sections: ["Risikohinweise", "fehlende Nachweise", "Mitarbeiter-/Team-Auslastung", "Audit-Log", "Eskalationen"] }
];

export function buildMonthlyReportSummary() {
  return {
    id: `monthly-${new Date().toISOString().slice(0, 7)}`,
    month: new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric" }).format(new Date()),
    completedShifts: 128,
    onTimeRate: 97,
    qualityScore: 94,
    defectsDetected: 17,
    defectsResolved: 14,
    openDefects: 3,
    photos: 412,
    signatures: 23,
    suggestedText: "Im aktuellen Monat wurden 128 Einsätze durchgeführt. 97 % der Einsätze wurden fristgerecht abgeschlossen. Der durchschnittliche Qualitätsscore liegt bei 94 %. Von 17 erkannten Mängeln wurden 14 bereits gelöst; 3 Maßnahmen sind noch offen."
  };
}
