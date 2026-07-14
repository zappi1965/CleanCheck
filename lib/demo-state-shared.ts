import { activities as seedActivities, checklist, defects as seedDefects, shifts as seedShifts } from "./demo-data";
import type { ActivityItem, Defect, DefectPriority, Shift } from "./types";

export type DemoPhoto = {
  id: string;
  shiftId: string;
  taskId?: string;
  area: string;
  type: "general" | "before" | "after" | "defect";
  createdAt: string;
  visibleToCustomer: boolean;
  note?: string;
  url?: string;
  uploadMode?: "demo" | "local-public" | "supabase-storage";
  sizeBytes?: number;
};

export type DemoReport = {
  id: string;
  shiftId: string;
  status: "Entwurf" | "wartet auf Freigabe" | "freigegeben" | "gesendet";
  summary: string;
  createdAt?: string;
  approvedAt?: string;
};

export type DemoAudit = {
  id: string;
  actor: string;
  action: string;
  entity: string;
  timestamp: string;
  detail: string;
};

export type DemoRating = {
  shiftId: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export type DemoSignature = {
  id?: string;
  shiftId: string;
  signedBy: string;
  signerName?: string;
  signerRole?: "employee" | "customer" | "team_lead" | "service_admin" | "property_manager";
  signatureMethod?: "drawn_on_device" | "typed_confirmation";
  createdAt: string;
  signedAt?: string;
  imageUrl?: string;
  deviceLabel?: string;
  consentText?: string;
  locationStatus?: "not_requested" | "granted" | "denied" | "unavailable";
  signatureHash?: string;
  reportId?: string;
  snapshotId?: string;
};

export type OfflineQueueItem = {
  id: string;
  type: "checkin" | "task" | "photo" | "defect" | "signature" | "checkout";
  entityId: string;
  status: "pending" | "syncing" | "failed";
  createdAt: string;
  lastError?: string;
  payload?: Record<string, unknown>;
};

export type DemoState = {
  shifts: Shift[];
  completedTaskIds: string[];
  completedTaskIdsByShift?: Record<string, string[]>;
  photos: DemoPhoto[];
  defects: Defect[];
  activities: ActivityItem[];
  reports: DemoReport[];
  auditLogs: DemoAudit[];
  ratings: DemoRating[];
  signatures: DemoSignature[];
  offlineQueue: OfflineQueueItem[];
  syncStatus: "online" | "offline" | "wird synchronisiert" | "Synchronisation fehlgeschlagen";
  lastUpdated: string;
};

export function nowIso() {
  return new Date().toISOString();
}

export function shortTime(iso = nowIso()) {
  return new Intl.DateTimeFormat("de-DE", { hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
}

export function makeAudit(action: string, entity: string, detail: string, actor = "Anna Kowalska"): DemoAudit {
  return { id: `audit-${Date.now()}-${Math.random().toString(16).slice(2)}`, actor, action, entity, timestamp: nowIso(), detail };
}

export function makeActivity(label: string, tone: ActivityItem["tone"] = "info"): ActivityItem {
  return { id: `act-${Date.now()}-${Math.random().toString(16).slice(2)}`, label, timestamp: shortTime(), tone };
}

export function createInitialDemoState(): DemoState {
  return {
    shifts: seedShifts,
    completedTaskIds: ["task-entry", "task-trash", "task-wc"],
    completedTaskIdsByShift: { "shift-today": ["task-entry", "task-trash", "task-wc"] },
    photos: [
      { id: "photo-entry-1", shiftId: "shift-today", taskId: "task-entry", area: "Eingangsbereich", type: "after", createdAt: "2026-07-07T08:34:00+02:00", visibleToCustomer: true, note: "Eingang sauber dokumentiert", uploadMode: "demo" },
      { id: "photo-kitchen-1", shiftId: "shift-today", taskId: "task-kitchen", area: "Küche", type: "after", createdAt: "2026-07-07T08:42:00+02:00", visibleToCustomer: true, note: "Arbeitsflächen gereinigt", uploadMode: "demo" }
    ],
    defects: seedDefects,
    activities: seedActivities,
    reports: [
      {
        id: "report-shift-today",
        shiftId: "shift-today",
        status: "wartet auf Freigabe",
        summary: "Der Einsatz wurde begonnen. Dokumentation, Pflichtfotos und interne Freigabe werden im Demo-Flow fortgeschrieben.",
        createdAt: "2026-07-07T09:04:00+02:00"
      }
    ],
    auditLogs: [
      makeAudit("QR-Check-in", "shift-today", "QR-Code für Büro Müller GmbH bestätigt"),
      makeAudit("Foto hochgeladen", "photo-entry-1", "Foto Eingangsbereich für Auftraggeber freigegeben"),
      makeAudit("Mangel erstellt", "def-soap", "Seifenspender locker mit Priorität Mittel gemeldet")
    ],
    ratings: [],
    signatures: [],
    offlineQueue: [],
    syncStatus: "online",
    lastUpdated: nowIso()
  };
}

export function getCompletedTaskIds(state: Pick<DemoState, "completedTaskIds" | "completedTaskIdsByShift">, shiftId = "shift-today") {
  return shiftId === "shift-today" ? state.completedTaskIds : (state.completedTaskIdsByShift?.[shiftId] || []);
}

export function normalizeDemoState(state: DemoState): DemoState {
  const byShift = state.completedTaskIdsByShift || { "shift-today": state.completedTaskIds || [] };
  return {
    ...state,
    completedTaskIds: byShift["shift-today"] || [],
    completedTaskIdsByShift: byShift,
    offlineQueue: state.offlineQueue || [],
    shifts: state.shifts.map((shift) => {
      const completedCount = getCompletedTaskIds({ ...state, completedTaskIdsByShift: byShift }, shift.id).filter((id) => checklist.tasks.some((task) => task.id === id)).length;
      const progress = Math.round((completedCount / checklist.tasks.length) * 100);
      return shift.status === "abgeschlossen" ? shift : { ...shift, progress };
    }),
    lastUpdated: nowIso()
  };
}

export type { DefectPriority };
