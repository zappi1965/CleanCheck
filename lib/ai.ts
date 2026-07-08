export type AiSuggestionType = "defect_photo" | "voice_note" | "report_summary" | "monthly_report" | "checklist_template" | "customer_reply";

export function createAiSuggestion(type: AiSuggestionType, context: string) {
  const now = new Date().toISOString();
  const suggestionByType: Record<AiSuggestionType, string> = {
    defect_photo: "Vorschlag: Sichtbarer Mangel im Sanitärbereich. Bitte Bereich, Priorität und Beschreibung vor dem Speichern prüfen.",
    voice_note: "Transkription erkannt. Vorschlag: Mangeltyp Ausstattung, Priorität Mittel, Beschreibung redaktionell prüfen.",
    report_summary: "Der Einsatz wurde vollständig dokumentiert. Pflichtaufgaben wurden erledigt; ein Mangel wartet auf Bearbeitung.",
    monthly_report: "Die Objektqualität ist stabil. Wiederkehrende Mängel treten vor allem im Sanitärbereich auf.",
    checklist_template: "Für diesen Objekttyp werden tägliche Sanitärkontrolle, Bodenreinigung, Müllentsorgung und wöchentliche Detailreinigung empfohlen.",
    customer_reply: "Danke für Ihren Hinweis. Wir prüfen den Punkt intern und ergänzen die nächste Kontrolle entsprechend."
  };
  return {
    id: `ai_${type}_${Date.now()}`,
    type,
    context,
    suggestion: suggestionByType[type],
    status: "needs_human_review",
    createdAt: now
  };
}
