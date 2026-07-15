import { areas, checklist, serviceObjects, templateLibrary } from "./demo-data";
import type { DemoState } from "./demo-state-shared";
import type { ChecklistTask, Defect } from "./types";

export type SmartSetupInput = {
  industry?: string;
  objectType?: string;
  objectName?: string;
  size?: string;
  frequency?: string;
  proofLevel?: "leicht" | "standard" | "streng";
};

export type SmartSetupPlan = {
  title: string;
  objectType: string;
  areas: string[];
  tasks: Array<{ title: string; area: string; frequency: string; photoMode: string; required: boolean }>;
  recommendedSettings: string[];
  nextSteps: string[];
  estimatedSetupMinutes: number;
};

const defaultAreasByType: Record<string, string[]> = {
  Büro: ["Eingangsbereich", "Küche", "Sanitärbereich", "Bürofläche", "Flur"],
  Praxis: ["Empfang", "Wartezimmer", "Behandlungsraum", "Sanitärbereich", "Personalbereich"],
  Treppenhaus: ["Eingang", "Treppenhaus EG–3. OG", "Geländer", "Briefkastenbereich", "Müllplatz"],
  Ferienwohnung: ["Schlafzimmer", "Badezimmer", "Küche", "Wohnbereich", "Terrasse/Balkon"],
  Hausmeister: ["Außenanlage", "Technikraum", "Müllplatz", "Treppenhaus", "Parkplatz"],
  Handwerk: ["Arbeitsbereich", "Anlage/Bauteil", "Material", "Sicherheitsprüfung", "Abnahme"]
};

const defaultTasksByType: Record<string, string[]> = {
  Büro: ["Eingangsbereich reinigen", "Mülleimer leeren", "Sanitärbereich prüfen", "Seife/Papier kontrollieren", "Küche reinigen"],
  Praxis: ["Empfang desinfizieren", "Behandlungsräume prüfen", "Sanitärbereich reinigen", "Verbrauchsmaterial kontrollieren", "Böden reinigen"],
  Treppenhaus: ["Treppenhaus fegen", "Treppenhaus wischen", "Geländer reinigen", "Eingang kontrollieren", "Müllplatz prüfen"],
  Ferienwohnung: ["Endreinigung durchführen", "Bettwäsche prüfen", "Bad dokumentieren", "Küche prüfen", "Gästeschäden melden"],
  Hausmeister: ["Außenbereich kontrollieren", "Müllplatz prüfen", "Leuchtmittel kontrollieren", "Schäden dokumentieren", "Sonderleistung markieren"],
  Handwerk: ["Arbeitsbereich vorbereiten", "Arbeitsschritt dokumentieren", "Materialverbrauch notieren", "Abweichung melden", "Abnahme einholen"]
};

function pickObjectType(input?: string) {
  const term = (input || "Büro").toLowerCase();
  if (term.includes("ferien")) return "Ferienwohnung";
  if (term.includes("treppen")) return "Treppenhaus";
  if (term.includes("praxis")) return "Praxis";
  if (term.includes("hausmeister")) return "Hausmeister";
  if (term.includes("handwerk") || term.includes("wartung") || term.includes("montage")) return "Handwerk";
  return "Büro";
}

export function generateSmartSetupPlan(input: SmartSetupInput): SmartSetupPlan {
  const objectType = pickObjectType(input.objectType || input.industry);
  const proofLevel = input.proofLevel || "standard";
  const taskPhotoMode = proofLevel === "streng" ? "Vorher/Nachher Pflicht" : proofLevel === "leicht" ? "Foto nur bei Mangel" : "mind. 1 Foto je kritischem Bereich";
  const areasForType = defaultAreasByType[objectType] || defaultAreasByType.Büro;
  const tasksForType = defaultTasksByType[objectType] || defaultTasksByType.Büro;
  return {
    title: input.objectName || `${objectType} Beispielobjekt`,
    objectType,
    areas: areasForType,
    tasks: tasksForType.map((title, index) => ({
      title,
      area: areasForType[Math.min(index, areasForType.length - 1)],
      frequency: input.frequency || (objectType === "Ferienwohnung" ? "nach Gästewechsel" : "täglich"),
      photoMode: index === 0 || title.toLowerCase().includes("bad") || title.toLowerCase().includes("sanitär") ? taskPhotoMode : "optional / bei Mangel",
      required: index < 4
    })),
    recommendedSettings: [
      "QR-Code am Objekt drucken",
      proofLevel === "streng" ? "Bericht vor Kundensichtbarkeit intern freigeben" : "Bericht automatisch erzeugen",
      "Mängel sofort intern an Objektleitung melden",
      "Auftraggeber sieht nur freigegebene Fotos",
      "GPS nur beim Check-in/Check-out erfassen"
    ],
    nextSteps: ["Objekt speichern", "QR-Schild drucken", "Mitarbeiter einladen", "ersten Einsatz planen", "Testbericht erzeugen"],
    estimatedSetupMinutes: proofLevel === "streng" ? 7 : 5
  };
}

export type AttentionItem = {
  id: string;
  title: string;
  detail: string;
  severity: "info" | "warning" | "danger" | "success";
  owner: string;
  actionHref: string;
};

export function getAttentionItems(state: DemoState): AttentionItem[] {
  const shift = state.shifts.find((item) => item.id === "shift-today") || null;
  const openDefects = state.defects.filter((item) => item.status !== "Erledigt");
  const highDefects = openDefects.filter((item) => item.priority === "Hoch");
  const missingRequiredPhotos = checklist.tasks.filter((task) => task.minPhotos > 0 && !state.photos.some((photo) => photo.taskId === task.id || photo.area.includes(areaLabel(task.areaId))));
  const reportsWaiting = state.reports.filter((item) => item.status === "wartet auf Freigabe");
  const queueFailed = state.offlineQueue.filter((item) => item.status === "failed");
  const items: AttentionItem[] = [];
  if (shift && (shift.status === "geplant" || shift.status === "überfällig")) items.push({ id: "shift-not-started", title: "Einsatz noch nicht gestartet", detail: "Büro Müller GmbH sollte um 08:00 Uhr beginnen.", severity: "warning", owner: "Objektleitung", actionHref: "/admin/shifts" });
  if (missingRequiredPhotos.length) items.push({ id: "missing-photos", title: `${missingRequiredPhotos.length} Pflichtfoto-Nachweise fehlen`, detail: missingRequiredPhotos.map((task) => task.title).join(", "), severity: "warning", owner: "Anna Kowalska", actionHref: "/employee/photos" });
  if (highDefects.length) items.push({ id: "high-defects", title: `${highDefects.length} kritischer Mangel offen`, detail: highDefects.map((item) => item.title).join(", "), severity: "danger", owner: "Objektleitung", actionHref: "/admin/defects" });
  if (openDefects.length) items.push({ id: "open-defects", title: `${openDefects.length} Mängel offen`, detail: "Status prüfen, Maßnahme anlegen oder Zusatzleistung vorbereiten.", severity: "warning", owner: "Objektleitung", actionHref: "/admin/defects" });
  if (reportsWaiting.length) items.push({ id: "reports-waiting", title: `${reportsWaiting.length} Bericht wartet auf Freigabe`, detail: "Fotos prüfen, interne Notizen ausblenden und an Auftraggeber freigeben.", severity: "info", owner: "Nina Sauber", actionHref: "/admin/reports" });
  if (queueFailed.length) items.push({ id: "sync-failed", title: "Synchronisation fehlgeschlagen", detail: "Offline-Queue prüfen und erneut synchronisieren.", severity: "danger", owner: "System", actionHref: "/admin/escalations" });
  if (!items.length) items.push({ id: "all-good", title: "Keine kritischen Ausnahmen", detail: "Alle heutigen Kernprozesse laufen im grünen Bereich.", severity: "success", owner: "System", actionHref: "/admin" });
  return items;
}

export type Recommendation = {
  id: string;
  title: string;
  reason: string;
  impact: string;
  action: string;
  href: string;
};

export function getRecommendations(state: DemoState): Recommendation[] {
  const recommendations: Recommendation[] = [];
  const wcDefects = state.defects.filter((item) => item.areaId.includes("wc"));
  const missingPhotos = checklist.tasks.filter((task) => task.minPhotos > 0 && !state.photos.some((photo) => photo.taskId === task.id || photo.area.includes(areaLabel(task.areaId))));
  if (wcDefects.length) recommendations.push({ id: "wc-checklist", title: "Sanitär-Checkliste verschärfen", reason: "Im Sanitärbereich liegen wiederkehrende Hinweise vor.", impact: "Weniger Reklamationen und klarere Nachweise für den Auftraggeber.", action: "Pflichtfoto nach Sanitärprüfung aktiv lassen und Seife/Papier als separaten Kontrollpunkt markieren.", href: "/admin/checklists" });
  if (missingPhotos.length) recommendations.push({ id: "photo-rule", title: "Pflichtfoto-Regel erklären", reason: "Mindestens ein verpflichtender Fotopunkt ist noch offen.", impact: "Weniger unvollständige Berichte und weniger Nachfragen.", action: "Geführten Einsatzmodus nutzen, damit Kamera automatisch an der richtigen Aufgabe erscheint.", href: "/employee/guided/shift-today" });
  recommendations.push({ id: "qr-label", title: "QR-Schild vor Pilot drucken", reason: "Der QR-Code ist der physische Einstiegspunkt in den digitalen Nachweis.", impact: "Schnellerer Check-in und weniger falsche Objektzuordnung.", action: "QR-Druckcenter öffnen und Schild für Büro Müller GmbH herunterladen.", href: "/admin/qr-center" });
  recommendations.push({ id: "month-report", title: "Monatsbericht automatisieren", reason: "Auftraggeber wollen keine Einzelmeldungen zusammensuchen.", impact: "Professioneller Monatsnachweis mit Qualität, Mängeln und Trends.", action: "Berichtsfreigabe auf intern prüfen + automatisch senden konfigurieren.", href: "/admin/reports" });
  return recommendations;
}

export type CustomerActionItem = {
  id: string;
  title: string;
  description: string;
  due: string;
  href: string;
  tone: "info" | "warning" | "success";
};

export function getCustomerActions(state: DemoState): CustomerActionItem[] {
  const report = state.reports.find((item) => item.shiftId === "shift-today");
  const visibleDefects = state.defects.filter((item) => item.visibleToCustomer && item.status !== "Erledigt");
  const actions: CustomerActionItem[] = [];
  if (report) actions.push({ id: "report", title: "Neuen Einsatzbericht prüfen", description: `Berichtstatus: ${report.status}. PDF und Checkliste sind verfügbar.`, due: "heute", href: "/customer/reports", tone: report.status === "freigegeben" ? "success" : "info" });
  visibleDefects.slice(0, 2).forEach((defect) => actions.push({ id: defect.id, title: `Mangel bestätigen: ${defect.title}`, description: defect.description, due: defect.priority === "Hoch" ? "dringend" : "diese Woche", href: "/customer/defects", tone: defect.priority === "Hoch" ? "warning" : "info" }));
  actions.push({ id: "rating", title: "Einsatz bewerten", description: "Bewertung ist intern sichtbar und nicht für Reinigungskräfte freigegeben.", due: "optional", href: "/customer", tone: "info" });
  return actions;
}

export type DefectAction = {
  id: string;
  defectId: string;
  label: string;
  description: string;
  nextStatus: string;
  extraRevenue?: string;
};

export function getDefectActions(defect: Defect): DefectAction[] {
  const base: DefectAction[] = [
    { id: `${defect.id}-assign`, defectId: defect.id, label: "Maßnahme zuweisen", description: "Objektleiter oder Mitarbeiter mit Frist hinterlegen.", nextStatus: "In Bearbeitung" },
    { id: `${defect.id}-customer`, defectId: defect.id, label: "Kunde informieren", description: "Kurze geprüfte Antwort im Kundenportal vorbereiten.", nextStatus: "Rückfrage" },
    { id: `${defect.id}-resolve`, defectId: defect.id, label: "Erledigung mit Foto verlangen", description: "Nachweisfoto erforderlich, bevor der Mangel geschlossen wird.", nextStatus: "Erledigt" }
  ];
  if (defect.potentialExtraService) base.splice(1, 0, { id: `${defect.id}-extra`, defectId: defect.id, label: "Zusatzleistung vorbereiten", description: "Aus dem Mangel eine optionale Zusatzleistung/Anfrage erstellen.", nextStatus: "Angebot vorbereiten", extraRevenue: "ca. 39–149 €" });
  return base;
}

export type QualityInsight = { label: string; value: string; explanation: string; trend: "up" | "down" | "flat" };

export function getQualityInsights(state: DemoState): QualityInsight[] {
  const completedRatio = Math.round((state.completedTaskIds.length / checklist.tasks.length) * 100);
  const missingRequired = checklist.tasks.filter((task) => task.minPhotos > 0 && !state.photos.some((photo) => photo.taskId === task.id || photo.area.includes(areaLabel(task.areaId)))).length;
  const openDefects = state.defects.filter((item) => item.status !== "Erledigt").length;
  return [
    { label: "Dokumentationsgrad", value: `${Math.max(0, completedRatio - missingRequired * 8)}%`, explanation: "Checkliste, Pflichtfotos und Signatur fließen zusammen – nicht auf einzelne Mitarbeiter bezogen.", trend: missingRequired ? "down" : "up" },
    { label: "Offene Mängel", value: `${openDefects}`, explanation: "Fokus liegt auf Objektqualität und Prozess, nicht auf Sanktionierung.", trend: openDefects > 1 ? "down" : "flat" },
    { label: "Nachweisstärke", value: state.photos.length >= 3 ? "hoch" : "mittel", explanation: "Je Objekt und Auftraggeber kann gesteuert werden, welche Fotos sichtbar sind.", trend: state.photos.length >= 3 ? "up" : "flat" }
  ];
}

export const branchProfiles = [
  { name: "Reinigung", labels: ["Einsatz", "Checkliste", "Mangel", "Reinigungsbericht"], templates: ["Büro", "Praxis", "Treppenhaus", "Ferienwohnung"], extraFields: ["Fotopflicht", "Verbrauchsmittel", "Kundenbewertung"] },
  { name: "Hausmeister", labels: ["Objektkontrolle", "Kontrollpunkt", "Schaden", "Maßnahmenbericht"], templates: ["Wohnanlage", "Müllplatz", "Außenanlage", "Technikraum"], extraFields: ["Frist", "Zuständigkeit", "Folgekontrolle"] },
  { name: "Ferienwohnung", labels: ["Wechselreinigung", "Inventarprüfung", "Gästeschaden", "Übergabebericht"], templates: ["Bad", "Küche", "Schlafzimmer", "Terrasse"], extraFields: ["Gästewechsel", "Inventar", "Schäden"] },
  { name: "Handwerk/Wartung", labels: ["Auftrag", "Arbeitsschritt", "Abweichung", "Servicebericht"], templates: ["Wartung", "Montage", "Prüfung", "Abnahme"], extraFields: ["Material", "Arbeitszeit", "Kundenabnahme"] }
];

export function getQrPrintData(objectId = "obj-buero") {
  const object = serviceObjects.find((item) => item.id === objectId);
  if (!object) throw new Error("Objekt nicht gefunden.");
  return {
    object,
    title: "ObjektCheck",
    instruction: "Bitte vor Arbeitsbeginn scannen.",
    footer: "GPS wird nur beim Check-in/Check-out erfasst. Keine Dauerüberwachung.",
    scanUrl: `/employee/scan?token=${encodeURIComponent(object.qrCodeToken)}`,
    qrImageUrl: `/api/qr/${encodeURIComponent(object.id)}`
  };
}

function areaLabel(areaId: string) {
  return areas.find((item) => item.id === areaId)?.name || "Bereich";
}

export function taskProofLabel(task: ChecklistTask) {
  if (task.photoMode === "before_after") return "Vorher- und Nachher-Foto erforderlich";
  if (task.photoMode === "min_one") return "mindestens 1 Foto erforderlich";
  if (task.photoMode === "after") return "Nachher-Foto erforderlich";
  if (task.photoMode === "on_defect") return "Foto nur bei Mangel erforderlich";
  return "Foto optional";
}

export function templateNames() {
  return templateLibrary.map((item) => item.name);
}
