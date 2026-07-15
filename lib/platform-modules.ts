export type ModuleKey = "cleancheck" | "foodcheck" | "facilitycheck" | "safetycheck" | "hospitalitycheck" | "sitecheck";
export type Severity = "Hinweis" | "Gering" | "Mittel" | "Hoch" | "Kritisch" | "Unmittelbare Gefahr";
export type ActionStatus = "Neu" | "Geprüft" | "Zugewiesen" | "In Bearbeitung" | "Wartet auf Material" | "Wartet auf externe Firma" | "Zur Nachkontrolle" | "Zurückgewiesen" | "Abgeschlossen" | "Storniert";

export interface PlatformModule {
  key: ModuleKey;
  name: string;
  shortName: string;
  description: string;
  accent: string;
  icon: string;
  enabled: boolean;
  targetGroups: string[];
  navigation: string[];
  features: string[];
  templates: string[];
  legalNotice?: string;
}

export interface UniversalResource {
  id: string;
  tenantId: string;
  module: ModuleKey;
  type: "site" | "building" | "floor" | "room" | "area" | "asset" | "equipment" | "vehicle" | "machine" | "project" | "project_section" | "measurement_point";
  name: string;
  parentId?: string;
  status: "Aktiv" | "Prüfung fällig" | "Gesperrt" | "Außer Betrieb" | "Abgeschlossen";
  code: string;
  metadata: Record<string, string | number | boolean>;
}

export interface InspectionTemplate {
  id: string;
  module: ModuleKey;
  name: string;
  inspectionType: string;
  cadence: string;
  qualification?: string;
  sections: number;
  fields: number;
  automation: string[];
}

export interface PlatformFinding {
  id: string;
  module: ModuleKey;
  resourceId: string;
  title: string;
  severity: Severity;
  status: "Offen" | "In Bearbeitung" | "Nachkontrolle" | "Geschlossen";
  dueAt: string;
  responsible: string;
  customerVisible: boolean;
}

export interface CorrectiveAction {
  id: string;
  module: ModuleKey;
  title: string;
  source: string;
  severity: Severity;
  priority: "Niedrig" | "Normal" | "Hoch" | "Sofort";
  status: ActionStatus;
  dueAt: string;
  responsible: string;
  evidenceRequired: boolean;
  verificationRequired: boolean;
}

const legalNotice = "Die Plattform unterstützt bei Durchführung und Dokumentation betrieblicher Kontrollen. Fachliche Bewertung, gesetzlich erforderliche Prüfung und Freigabe bleiben bei der verantwortlichen beziehungsweise qualifizierten Person.";

export const platformModules: PlatformModule[] = [
  { key: "cleancheck", name: "CleanCheck", shortName: "Reinigung", description: "Reinigungs-, Objekt- und Hausmeisterkontrollen mit Nachweisen und Kundenfreigabe.", accent: "#0ea5e9", icon: "✦", enabled: true, targetGroups: ["Gebäudereinigung", "Hausmeisterdienste"], navigation: ["Objekte", "Einsätze", "Qualität"], features: ["Geführter Mitarbeiterflow", "Pflichtfotos", "Kundenberichte", "QR-Check-in"], templates: ["Büroreinigung", "Treppenhaus", "Sanitärkontrolle"] },
  { key: "foodcheck", name: "FoodCheck", shortName: "Lebensmittel", description: "Betriebliche Eigenkontrollen, Temperaturen, Hygiene und Wareneingang.", accent: "#f59e0b", icon: "◒", enabled: true, targetGroups: ["Restaurants", "Hotels", "Bäckereien", "Kantinen"], navigation: ["Temperaturen", "Hygiene", "Wareneingang"], features: ["Grenzwertprüfung", "Sofortmaßnahmen", "Kontrollpläne", "Allergenpunkte"], templates: ["Tägliche Kühlhauskontrolle", "Wareneingang", "Küchenöffnung", "Küchenschließung", "Personalhygiene", "Schädlingskontrolle", "Allergenprüfung", "Monatsinspektion Großküche"], legalNotice },
  { key: "facilitycheck", name: "FacilityCheck", shortName: "Gebäudebetrieb", description: "Gebäuderundgänge, Anlagenregister, Betreiberkontrollen und Fristen.", accent: "#14b8a6", icon: "⌂", enabled: true, targetGroups: ["Hausverwaltungen", "Facility Management", "Gebäudebetreiber"], navigation: ["Gebäude", "Anlagen", "Prüfkalender"], features: ["Anlagenregister", "Prüfarten", "Dienstleisterkontrolle", "Fristen"], templates: ["Gebäuderundgang", "Treppenhauskontrolle", "Fluchtwegkontrolle", "Brandschutztür-Sichtkontrolle", "Außenanlagen", "Winterdienst", "Wohnungsübergabe", "Technische Monatsbegehung", "Feuchtigkeitsmeldung", "Spielplatz-Sichtkontrolle"], legalNotice },
  { key: "safetycheck", name: "SafetyCheck", shortName: "Arbeitssicherheit", description: "Mobile Sicherheitsmeldungen, Arbeitsmittelkontrollen und Stop-Work-Prozesse.", accent: "#ef4444", icon: "▲", enabled: true, targetGroups: ["Werkstätten", "Logistik", "Produktion", "Fuhrparks"], navigation: ["Sicherheitsmeldungen", "Arbeitsmittel", "Unterweisungen"], features: ["Schnellmeldung", "Sofortalarm", "Stop Work", "Qualifikationsprüfung"], templates: ["Gabelstaplerkontrolle", "Werkstattöffnung", "Maschinen-Sichtkontrolle", "Lagerbegehung", "Regalkontrolle", "Leiterkontrolle", "PSA-Kontrolle", "Brandschutzrundgang", "Erste-Hilfe-Kontrolle", "Sicherheitsbegehung"], legalNotice },
  { key: "hospitalitycheck", name: "HospitalityCheck", shortName: "Hospitality", description: "Zimmerfreigabe, Housekeeping, Gästemängel, Wellness und Technik.", accent: "#8b5cf6", icon: "◇", enabled: true, targetGroups: ["Hotels", "Hostels", "Wellness", "Fitness"], navigation: ["Zimmerstatus", "Housekeeping", "Gästemeldungen"], features: ["Zimmerfreigabe", "Service Recovery", "Poolmesswerte", "Techniksperre"], templates: ["Zimmerreinigung", "Zimmerfreigabe", "Öffentliche Bereiche", "Frühstücksbereich", "Hotelküche", "Poolöffnung", "Saunakontrolle", "Fitnessgeräte", "Technische Nachtrunde", "Hotelbegehung"] },
  { key: "sitecheck", name: "SiteCheck", shortName: "Baustelle", description: "Bautagesberichte, Fortschritt, verdeckte Leistungen, Mängel und Abnahmen.", accent: "#f97316", icon: "▰", enabled: true, targetGroups: ["Bauunternehmen", "Handwerk", "Generalunternehmer"], navigation: ["Baustellen", "Bautagesberichte", "Abnahmen", "Nachunternehmer"], features: ["Bautagesbericht", "Verdeckte Leistungen", "Mängelworkflow", "Teilabnahmen"], templates: ["Bautagesbericht", "Baustellenbegehung", "Vorher-Nachher", "Verdeckte Leistung", "Mängelaufnahme", "Nachkontrolle", "Teilabnahme", "Kundenabnahme", "Nachunternehmerkontrolle", "Gewährleistungsprüfung"], legalNotice }
];

export const resources: UniversalResource[] = [
  { id: "res-kitchen", tenantId: "org-saubernord", module: "foodcheck", type: "site", name: "Hafenblick Hotelküche", status: "Aktiv", code: "FC-HH-01", metadata: { city: "Rostock", controlRate: 94 } },
  { id: "res-coldroom", tenantId: "org-saubernord", module: "foodcheck", type: "room", parentId: "res-kitchen", name: "Kühlraum 1", status: "Prüfung fällig", code: "FC-KR-01", metadata: { targetMin: 2, targetMax: 7, lastValue: 9.2 } },
  { id: "res-building", tenantId: "org-saubernord", module: "facilitycheck", type: "building", name: "Wohnpark Am See", status: "Prüfung fällig", code: "FAC-WAS", metadata: { units: 48, qualityScore: 81 } },
  { id: "res-firedoor", tenantId: "org-saubernord", module: "facilitycheck", type: "asset", parentId: "res-building", name: "Brandschutztür Haus B", status: "Prüfung fällig", code: "FAC-BST-B", metadata: { manufacturer: "Hörmann", nextInspection: "2026-07-10" } },
  { id: "res-workshop", tenantId: "org-saubernord", module: "safetycheck", type: "site", name: "Werkstatt Nord", status: "Aktiv", code: "SAF-WN", metadata: { openCritical: 1 } },
  { id: "res-forklift", tenantId: "org-saubernord", module: "safetycheck", type: "vehicle", parentId: "res-workshop", name: "Gabelstapler 03", status: "Gesperrt", code: "SAF-GS-03", metadata: { serial: "GS-2024-8803", stopWork: true } },
  { id: "res-hotel", tenantId: "org-saubernord", module: "hospitalitycheck", type: "building", name: "Hotel Seebrise", status: "Aktiv", code: "HOS-HS", metadata: { rooms: 86, ready: 63 } },
  { id: "res-room214", tenantId: "org-saubernord", module: "hospitalitycheck", type: "room", parentId: "res-hotel", name: "Zimmer 214", status: "Gesperrt", code: "HOS-214", metadata: { floor: 2, roomStatus: "Technisch gesperrt" } },
  { id: "res-site", tenantId: "org-saubernord", module: "sitecheck", type: "project", name: "Neubau Ärztehaus Schwerin", status: "Aktiv", code: "SITE-NAS", metadata: { progress: 64, contractors: 7 } },
  { id: "res-section", tenantId: "org-saubernord", module: "sitecheck", type: "project_section", parentId: "res-site", name: "2. OG – Sanitär", status: "Aktiv", code: "SITE-NAS-2OG-SAN", metadata: { openDefects: 4 } }
];

export const inspectionTemplates: InspectionTemplate[] = platformModules.flatMap((module) => module.templates.slice(0, 5).map((name, index) => ({
  id: `${module.key}-template-${index + 1}`,
  module: module.key,
  name,
  inspectionType: module.key === "facilitycheck" ? (index === 1 ? "Interne Sichtkontrolle" : "Dokumentierte Betreiberkontrolle") : module.key === "sitecheck" ? "Leistungsdokumentation" : "Betriebliche Kontrolle",
  cadence: ["Täglich", "Wöchentlich", "Monatlich", "Ereignisbasiert", "Benutzerdefiniert"][index],
  qualification: module.key === "safetycheck" ? "Unterwiesene Person" : module.key === "facilitycheck" && index > 2 ? "Befähigte Person" : undefined,
  sections: 3 + index,
  fields: 8 + index * 3,
  automation: index % 2 === 0 ? ["Foto bei Abweichung", "Maßnahme erzeugen"] : ["Zweitfreigabe", "Erinnerung"]
})));

export const findings: PlatformFinding[] = [
  { id: "f-food-1", module: "foodcheck", resourceId: "res-coldroom", title: "Kühltemperatur 9,2 °C", severity: "Hoch", status: "In Bearbeitung", dueAt: "Heute, 16:30", responsible: "Küchenleitung", customerVisible: true },
  { id: "f-fac-1", module: "facilitycheck", resourceId: "res-firedoor", title: "Tür schließt nicht vollständig", severity: "Hoch", status: "Offen", dueAt: "15.07.2026", responsible: "Facility Team", customerVisible: true },
  { id: "f-safe-1", module: "safetycheck", resourceId: "res-forklift", title: "Hydraulikleitung beschädigt", severity: "Unmittelbare Gefahr", status: "Nachkontrolle", dueAt: "Sofort", responsible: "Werkstattleitung", customerVisible: false },
  { id: "f-hos-1", module: "hospitalitycheck", resourceId: "res-room214", title: "Klimaanlage ohne Funktion", severity: "Hoch", status: "In Bearbeitung", dueAt: "Heute, 17:00", responsible: "Haustechnik", customerVisible: false },
  { id: "f-site-1", module: "sitecheck", resourceId: "res-section", title: "Abdichtung nicht vollständig dokumentiert", severity: "Mittel", status: "Offen", dueAt: "16.07.2026", responsible: "Bauleitung", customerVisible: true }
];

export const correctiveActions: CorrectiveAction[] = findings.map((finding, index) => ({
  id: `action-${index + 1}`,
  module: finding.module,
  title: index === 0 ? "Ware umlagern und Kühlung prüfen" : index === 2 ? "Gabelstapler gesperrt halten und Leitung tauschen" : `Maßnahme: ${finding.title}`,
  source: finding.title,
  severity: finding.severity,
  priority: finding.severity === "Unmittelbare Gefahr" ? "Sofort" : finding.severity === "Hoch" ? "Hoch" : "Normal",
  status: index === 2 ? "Zur Nachkontrolle" : index === 4 ? "Zugewiesen" : "In Bearbeitung",
  dueAt: finding.dueAt,
  responsible: finding.responsible,
  evidenceRequired: true,
  verificationRequired: finding.severity === "Hoch" || finding.severity === "Kritisch" || finding.severity === "Unmittelbare Gefahr"
}));

export const moduleByKey = (key: ModuleKey) => platformModules.find((module) => module.key === key)!;
export const isModuleKey = (value: string): value is ModuleKey => platformModules.some((module) => module.key === value);
