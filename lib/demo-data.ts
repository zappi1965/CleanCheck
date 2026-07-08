import { ActivityItem, Checklist, Customer, Defect, Lead, ObjectArea, Organization, ServiceObject, Shift } from "./types";

export const organizations: Organization[] = [
  {
    id: "org-platform",
    name: "CleanCheck Betreiber",
    type: "platform",
    subscriptionPlan: "Premium",
    subscriptionStatus: "active",
    maxObjects: 9999,
    maxUsers: 9999,
    maxStorageMb: 999999,
    maxAiRequestsPerMonth: 999999,
    settings: {
      productName: "CleanCheck",
      accentColor: "#0ea5e9",
      language: "de",
      timezone: "Europe/Berlin",
      gpsMode: "optional",
      timeTracking: "with_breaks",
      photoVisibilityDefault: "approved_only",
      reportApproval: "internal_review",
      hideEmployeeRatings: true
    }
  },
  {
    id: "org-saubernord",
    name: "SauberNord GmbH",
    type: "cleaning_company",
    subscriptionPlan: "Pro",
    subscriptionStatus: "trial",
    maxObjects: 25,
    maxUsers: 25,
    maxStorageMb: 25000,
    maxAiRequestsPerMonth: 1000,
    settings: {
      productName: "ObjektCheck",
      accentColor: "#0ea5e9",
      language: "de",
      timezone: "Europe/Berlin",
      gpsMode: "required_checkin_checkout",
      timeTracking: "with_breaks",
      photoVisibilityDefault: "approved_only",
      reportApproval: "internal_review",
      hideEmployeeRatings: true
    }
  },
  {
    id: "org-property",
    name: "Hausverwaltung Mustermann GmbH",
    type: "property_manager",
    subscriptionPlan: "Premium",
    subscriptionStatus: "active",
    maxObjects: 100,
    maxUsers: 80,
    maxStorageMb: 100000,
    maxAiRequestsPerMonth: 5000,
    settings: {
      productName: "CleanCheck",
      accentColor: "#14b8a6",
      language: "de",
      timezone: "Europe/Berlin",
      gpsMode: "optional",
      timeTracking: "checkin_checkout",
      photoVisibilityDefault: "object_based",
      reportApproval: "manual",
      hideEmployeeRatings: true
    }
  }
];

export const customers: Customer[] = [
  { id: "c-mueller", organizationId: "org-saubernord", name: "Büro Müller GmbH", contact: "Mara Müller", email: "mara@mueller.demo", status: "aktiv" },
  { id: "c-meier", organizationId: "org-saubernord", name: "Ferienwohnungen Meier", contact: "Jens Meier", email: "jens@meier.demo", status: "aktiv" },
  { id: "c-praxis", organizationId: "org-saubernord", name: "Praxis Schmidt", contact: "Dr. Lea Schmidt", email: "praxis@schmidt.demo", status: "in_onboarding" },
  { id: "c-parkblick", organizationId: "org-property", name: "Wohnanlage Parkblick", contact: "Hausverwaltung Mustermann", email: "objekte@mustermann.demo", status: "aktiv" }
];

export const serviceObjects: ServiceObject[] = [
  { id: "obj-buero", organizationId: "org-saubernord", customerId: "c-mueller", name: "Büro Müller GmbH", address: "Bahnhofstraße 15, 80331 München", type: "Büro", active: true, qrCodeToken: "cc_obj_buero_muellergmbh", photoVisibilitySetting: "approved_only", gpsRequired: true, signatureRequired: false, qualityScore: 96 },
  { id: "obj-seeblick", organizationId: "org-saubernord", customerId: "c-meier", name: "Ferienwohnung Seeblick", address: "Strandweg 8, 23946 Ostseebad", type: "Ferienwohnung", active: true, qrCodeToken: "cc_obj_ferienwohnung_seeblick", photoVisibilitySetting: "reports_only", gpsRequired: false, signatureRequired: true, qualityScore: 91 },
  { id: "obj-praxis", organizationId: "org-saubernord", customerId: "c-praxis", name: "Praxis Schmidt", address: "Lindenstraße 4, 19053 Schwerin", type: "Praxis", active: true, qrCodeToken: "cc_obj_praxis_schmidt", photoVisibilitySetting: "approved_only", gpsRequired: true, signatureRequired: false, qualityScore: 88 },
  { id: "obj-parkblick", organizationId: "org-property", customerId: "c-parkblick", name: "Wohnanlage Parkblick", address: "Parkallee 22, 19061 Schwerin", type: "Wohnanlage", active: true, qrCodeToken: "cc_obj_wohnanlage_parkblick", photoVisibilitySetting: "object_based", gpsRequired: false, signatureRequired: false, qualityScore: 84 },
  { id: "obj-treppenhaus", organizationId: "org-saubernord", customerId: "c-mueller", name: "Treppenhaus Lindenstraße 12", address: "Lindenstraße 12, 19055 Schwerin", type: "Treppenhaus", active: true, qrCodeToken: "cc_obj_treppenhaus_linden12", photoVisibilitySetting: "all", gpsRequired: false, signatureRequired: false, qualityScore: 93 }
];

export const areas: ObjectArea[] = [
  { id: "area-entry", objectId: "obj-buero", name: "Eingangsbereich", order: 1, active: true },
  { id: "area-kitchen", objectId: "obj-buero", name: "Küche", order: 2, active: true },
  { id: "area-wc-d", objectId: "obj-buero", name: "Sanitärbereich – Damen WC", order: 3, active: true },
  { id: "area-wc-h", objectId: "obj-buero", name: "Sanitärbereich – Herren WC", order: 4, active: true },
  { id: "area-office", objectId: "obj-buero", name: "Bürofläche", order: 5, active: true },
  { id: "area-hall", objectId: "obj-parkblick", name: "Flur", order: 1, active: true },
  { id: "area-stairs", objectId: "obj-parkblick", name: "Treppenhaus EG–3. OG", order: 2, active: true },
  { id: "area-trash", objectId: "obj-parkblick", name: "Müllplatz", order: 3, active: true },
  { id: "area-bedroom", objectId: "obj-seeblick", name: "Schlafzimmer", order: 1, active: true },
  { id: "area-bath", objectId: "obj-seeblick", name: "Badezimmer", order: 2, active: true }
];

export const checklist: Checklist = {
  id: "cl-buero-daily",
  organizationId: "org-saubernord",
  objectId: "obj-buero",
  name: "Tägliche Büroreinigung",
  tasks: [
    { id: "task-entry", checklistId: "cl-buero-daily", areaId: "area-entry", title: "Eingangsbereich gewischt", description: "Boden feucht wischen, Fußmatte kontrollieren.", frequency: "täglich", estimatedMinutes: 8, required: true, photoMode: "min_one", minPhotos: 1, allowVoiceNote: true, allowDefect: true, order: 1, active: true },
    { id: "task-trash", checklistId: "cl-buero-daily", areaId: "area-office", title: "Mülleimer geleert", description: "Alle sichtbaren Mülleimer leeren und Müllbeutel ersetzen.", frequency: "täglich", estimatedMinutes: 10, required: true, photoMode: "optional", minPhotos: 0, allowVoiceNote: false, allowDefect: true, order: 2, active: true },
    { id: "task-wc", checklistId: "cl-buero-daily", areaId: "area-wc-d", title: "Sanitärbereich geprüft", description: "Damen- und Herren-WC reinigen, Spiegel prüfen, Geruchskontrolle.", frequency: "täglich", estimatedMinutes: 15, required: true, photoMode: "before_after", minPhotos: 2, allowVoiceNote: true, allowDefect: true, order: 3, active: true },
    { id: "task-soap", checklistId: "cl-buero-daily", areaId: "area-wc-d", title: "Seife/Papier kontrolliert", description: "Seife, Papierhandtücher und Toilettenpapier auffüllen.", frequency: "täglich", estimatedMinutes: 6, required: true, photoMode: "on_defect", minPhotos: 0, allowVoiceNote: false, allowDefect: true, order: 4, active: true },
    { id: "task-kitchen", checklistId: "cl-buero-daily", areaId: "area-kitchen", title: "Küche gereinigt", description: "Arbeitsflächen reinigen, Spülbereich prüfen, Boden wischen.", frequency: "täglich", estimatedMinutes: 12, required: true, photoMode: "after", minPhotos: 1, allowVoiceNote: true, allowDefect: true, order: 5, active: true }
  ]
};

export const shifts: Shift[] = [
  { id: "shift-today", objectId: "obj-buero", assignedEmployeeId: "u-employee", scheduledStart: "2026-07-07T08:00:00+02:00", scheduledEnd: "2026-07-07T09:15:00+02:00", actualStart: "2026-07-07T08:03:00+02:00", status: "gestartet", progress: 72, requiresGps: true, requiresSignature: false, checklistId: "cl-buero-daily", createdBy: "u-admin" },
  { id: "shift-seeblick", objectId: "obj-seeblick", assignedEmployeeId: "u-employee", scheduledStart: "2026-07-07T11:00:00+02:00", scheduledEnd: "2026-07-07T12:30:00+02:00", status: "geplant", progress: 0, requiresGps: false, requiresSignature: true, checklistId: "cl-buero-daily", createdBy: "u-admin" },
  { id: "shift-parkblick", objectId: "obj-parkblick", assignedEmployeeId: "u-lead", scheduledStart: "2026-07-07T07:00:00+02:00", scheduledEnd: "2026-07-07T08:15:00+02:00", actualStart: "2026-07-07T07:02:00+02:00", actualEnd: "2026-07-07T08:07:00+02:00", status: "abgeschlossen", progress: 100, requiresGps: false, requiresSignature: false, checklistId: "cl-buero-daily", createdBy: "u-admin" }
];

export const defects: Defect[] = [
  { id: "def-soap", shiftId: "shift-today", objectId: "obj-buero", areaId: "area-wc-d", title: "Seifenspender locker", description: "Seifenspender an der Wand ist locker und wackelt.", priority: "Mittel", status: "In Bearbeitung", reportedBy: "u-employee", visibleToCustomer: true, potentialExtraService: true, createdAt: "2026-07-07T08:41:00+02:00", updatedAt: "2026-07-07T09:05:00+02:00" },
  { id: "def-trash", shiftId: "shift-parkblick", objectId: "obj-parkblick", areaId: "area-trash", title: "Mülleimer Deckel beschädigt", description: "Deckel schließt nicht vollständig.", priority: "Hoch", status: "Neu", reportedBy: "u-lead", visibleToCustomer: true, potentialExtraService: true, createdAt: "2026-07-07T07:52:00+02:00", updatedAt: "2026-07-07T07:52:00+02:00" },
  { id: "def-wall", shiftId: "shift-parkblick", objectId: "obj-parkblick", areaId: "area-hall", title: "Wandabnutzung neben Lichtschalter", description: "Sichtbare dunkle Spuren neben dem Lichtschalter im EG.", priority: "Niedrig", status: "Gesehen", reportedBy: "u-lead", visibleToCustomer: true, potentialExtraService: false, createdAt: "2026-07-06T17:24:00+02:00", updatedAt: "2026-07-07T08:00:00+02:00" }
];

export const activities: ActivityItem[] = [
  { id: "act-qr", label: "QR-Check-in bestätigt", timestamp: "08:03", tone: "success" },
  { id: "act-gps", label: "Standort beim Check-in erfasst", timestamp: "08:03", tone: "info" },
  { id: "act-photo", label: "3 Fotos zur Fotodokumentation hochgeladen", timestamp: "08:34", tone: "success" },
  { id: "act-defect", label: "Mangel gemeldet: Seifenspender locker", timestamp: "08:41", tone: "warning" },
  { id: "act-list", label: "Reinigungs-Checkliste abgeschlossen", timestamp: "09:02", tone: "success" },
  { id: "act-report", label: "Bericht wartet auf interne Freigabe", timestamp: "09:04", tone: "info" }
];

export const seedLeads: Lead[] = [
  { id: "lead-1", name: "Jan Behrens", company: "KlarGlanz Reinigung", email: "jan@klarglanz.demo", phone: "+49 385 000000", industry: "Reinigungsfirma", role: "Inhaber", objects: "18", employees: "12", features: ["QR-Check-in", "Fotodokumentation", "PDF-Berichte"], message: "Wir möchten Reklamationen besser dokumentieren.", status: "Demo geplant", createdAt: "2026-07-07T10:12:00+02:00", notes: "Demo für Freitag vorbereiten", demoDate: "2026-07-10" },
  { id: "lead-2", name: "Sophie Krüger", company: "Ferienservice Küste", email: "sophie@kueste.demo", phone: "+49 381 000000", industry: "Ferienwohnungsservice", role: "Betriebsleitung", objects: "32", employees: "9", features: ["Vorher-/Nachher-Fotos", "Kunden-Dashboard", "Mängelmanagement"], message: "Wichtig ist mobile Nutzung in Ferienwohnungen.", status: "Neu", createdAt: "2026-07-07T11:48:00+02:00" }
];

export const templateLibrary = [
  { name: "Büro", areas: ["Eingang", "Küche", "WC", "Bürofläche"], tasks: ["Böden reinigen", "Müll leeren", "Oberflächen desinfizieren"], recommendedPhotoMode: "nachher" },
  { name: "Praxis", areas: ["Empfang", "Behandlungsraum", "Sanitär", "Wartezimmer"], tasks: ["Desinfektion", "Sanitärreinigung", "Papier auffüllen"], recommendedPhotoMode: "vorher/nachher" },
  { name: "Treppenhaus", areas: ["EG", "Etagen", "Geländer", "Müllplatz"], tasks: ["Fegen", "Wischen", "Geländer reinigen", "Müllplatz kontrollieren"], recommendedPhotoMode: "mind. 1 Foto" },
  { name: "Ferienwohnung", areas: ["Schlafzimmer", "Bad", "Küche", "Wohnbereich"], tasks: ["Endreinigung", "Bettwäsche prüfen", "Schäden melden", "Inventar prüfen"], recommendedPhotoMode: "vorher/nachher" }
];
