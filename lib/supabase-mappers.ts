import type { Defect, DefectPriority, DefectStatus, Shift, ShiftStatus } from "./types";
import type { DemoPhoto, DemoReport, DemoSignature } from "./demo-state-shared";

export type DbRecord = Record<string, unknown>;

function asString(value: unknown, fallback = "") {
  return typeof value === "string" && value.length > 0 ? value : fallback;
}

function asBool(value: unknown, fallback = false) {
  return typeof value === "boolean" ? value : fallback;
}

function asNumber(value: unknown, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function publicId(row: DbRecord, fallbackPrefix: string) {
  return asString(row.external_id, asString(row.id, `${fallbackPrefix}-${Date.now()}`));
}

const shiftStatusFromDb: Record<string, ShiftStatus> = {
  planned: "geplant",
  started: "gestartet",
  paused: "pausiert",
  completed: "abgeschlossen",
  waiting_approval: "wartet_auf_freigabe",
  overdue: "überfällig",
  cancelled: "geplant"
};

export const shiftStatusToDb: Record<ShiftStatus, string> = {
  geplant: "planned",
  gestartet: "started",
  pausiert: "paused",
  abgeschlossen: "completed",
  wartet_auf_freigabe: "waiting_approval",
  überfällig: "overdue"
};

const priorityFromDb: Record<string, DefectPriority> = {
  low: "Niedrig",
  medium: "Mittel",
  high: "Hoch"
};

export const priorityToDb: Record<DefectPriority, string> = {
  Niedrig: "low",
  Mittel: "medium",
  Hoch: "high"
};

const defectStatusFromDb: Record<string, DefectStatus> = {
  new: "Neu",
  seen: "Gesehen",
  in_progress: "In Bearbeitung",
  question: "Rückfrage",
  done: "Erledigt",
  rejected: "Abgelehnt"
};

export const defectStatusToDb: Record<DefectStatus, string> = {
  Neu: "new",
  Gesehen: "seen",
  "In Bearbeitung": "in_progress",
  Rückfrage: "question",
  Erledigt: "done",
  Abgelehnt: "rejected"
};

const reportStatusFromDb: Record<string, DemoReport["status"]> = {
  draft: "Entwurf",
  created: "wartet auf Freigabe",
  waiting_approval: "wartet auf Freigabe",
  approved: "freigegeben",
  sent: "gesendet",
  archived: "gesendet"
};

export const reportStatusToDb: Record<DemoReport["status"], string> = {
  Entwurf: "draft",
  "wartet auf Freigabe": "waiting_approval",
  freigegeben: "approved",
  gesendet: "sent"
};

export function mapDbShift(row: DbRecord): Shift {
  return {
    id: publicId(row, "shift"),
    objectId: asString(row.object_external_id, asString(row.object_id, "obj-buero")),
    assignedEmployeeId: asString(row.employee_external_id, asString(row.assigned_employee_id, "u-employee")),
    scheduledStart: asString(row.scheduled_start, new Date().toISOString()),
    scheduledEnd: asString(row.scheduled_end, new Date().toISOString()),
    actualStart: asString(row.actual_start, undefined as unknown as string) || undefined,
    actualEnd: asString(row.actual_end, undefined as unknown as string) || undefined,
    status: shiftStatusFromDb[asString(row.status, "planned")] || "geplant",
    progress: asNumber(row.progress, 0),
    requiresGps: asBool(row.requires_gps, false),
    requiresSignature: asBool(row.requires_signature, false),
    checklistId: asString(row.checklist_external_id, asString(row.checklist_id, "cl-buero-daily")),
    createdBy: asString(row.created_by_external_id, asString(row.created_by, "u-admin"))
  };
}

export function mapDbDefect(row: DbRecord): Defect {
  return {
    id: publicId(row, "def"),
    shiftId: asString(row.shift_external_id, asString(row.shift_id, "shift-today")),
    objectId: asString(row.object_external_id, asString(row.object_id, "obj-buero")),
    areaId: asString(row.area_external_id, asString(row.area_id, "area-wc-d")),
    title: asString(row.title, "Mangel prüfen"),
    description: asString(row.description, ""),
    priority: priorityFromDb[asString(row.priority, "medium")] || "Mittel",
    status: defectStatusFromDb[asString(row.status, "new")] || "Neu",
    reportedBy: asString(row.reported_by_external_id, asString(row.reported_by, "u-employee")),
    visibleToCustomer: asBool(row.visible_to_customer, true),
    potentialExtraService: asBool(row.potential_extra_service, false),
    createdAt: asString(row.created_at, new Date().toISOString()),
    updatedAt: asString(row.updated_at, new Date().toISOString())
  };
}

export function mapDbPhoto(row: DbRecord): DemoPhoto {
  return {
    id: publicId(row, "photo"),
    shiftId: asString(row.shift_external_id, asString(row.shift_id, "shift-today")),
    taskId: asString(row.task_external_id, undefined as unknown as string) || undefined,
    area: asString(row.area_name, asString(row.area_external_id, "Objekt")),
    type: asString(row.type, "general") as DemoPhoto["type"],
    url: asString(row.url, undefined as unknown as string) || undefined,
    createdAt: asString(row.timestamp, asString(row.created_at, new Date().toISOString())),
    visibleToCustomer: asBool(row.visible_to_customer, false),
    note: asString(row.ai_description, undefined as unknown as string) || undefined,
    uploadMode: "supabase-storage",
    sizeBytes: asNumber(row.size_bytes, 0)
  };
}

export function mapDbReport(row: DbRecord): DemoReport {
  return {
    id: publicId(row, "report"),
    shiftId: asString(row.shift_external_id, asString(row.shift_id, "shift-today")),
    status: reportStatusFromDb[asString(row.status, "draft")] || "Entwurf",
    summary: asString(row.summary, "Bericht wird aus echten Einsatzdaten erzeugt."),
    createdAt: asString(row.created_at, undefined as unknown as string) || undefined,
    approvedAt: asString(row.approved_at, undefined as unknown as string) || undefined
  };
}

export function mapDbSignature(row: DbRecord): DemoSignature {
  return {
    shiftId: asString(row.shift_external_id, asString(row.shift_id, "shift-today")),
    signedBy: asString(row.signed_by_name, asString(row.signed_by, "Unbekannt")),
    createdAt: asString(row.signed_at, new Date().toISOString()),
    imageUrl: asString(row.url, undefined as unknown as string) || undefined
  };
}
