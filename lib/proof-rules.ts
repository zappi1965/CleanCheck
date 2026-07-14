import { areas, checklist, serviceObjects } from "./demo-data";
import type { ChecklistTask } from "./types";
import { getCompletedTaskIds, type DemoPhoto, type DemoSignature, type DemoState } from "./demo-state-shared";

export type ProofSeverity = "blocker" | "warning" | "info";

export type ProofIssue = {
  id: string;
  severity: ProofSeverity;
  title: string;
  detail: string;
  entityType: "task" | "photo" | "gps" | "signature" | "sync" | "defect" | "report";
  entityId?: string;
  actionHref?: string;
};

export type CompletionValidation = {
  canComplete: boolean;
  strictMode: boolean;
  score: number;
  blockers: ProofIssue[];
  warnings: ProofIssue[];
  infos: ProofIssue[];
  missingRequiredTaskIds: string[];
  missingPhotoTaskIds: string[];
  summary: string;
};

export type RuleConfig = {
  strictMode?: boolean;
  requireAllRequiredTasks?: boolean;
  requireRequiredPhotos?: boolean;
  requireSignatureWhenConfigured?: boolean;
  requireGpsWhenConfigured?: boolean;
  blockOnFailedSync?: boolean;
  warnOnOpenHighDefects?: boolean;
};

export const defaultRuleConfig: Required<RuleConfig> = {
  strictMode: process.env.NEXT_PUBLIC_PROOF_ENFORCEMENT_MODE === "strict" || process.env.PROOF_ENFORCEMENT_MODE === "strict",
  requireAllRequiredTasks: true,
  requireRequiredPhotos: true,
  requireSignatureWhenConfigured: true,
  requireGpsWhenConfigured: true,
  blockOnFailedSync: true,
  warnOnOpenHighDefects: true
};

function areaName(areaId: string) {
  return areas.find((area) => area.id === areaId)?.name || "Bereich";
}

function photosForTask(task: ChecklistTask, photos: DemoPhoto[]) {
  const area = areaName(task.areaId);
  return photos.filter((photo) => photo.taskId === task.id || photo.area.includes(area));
}

function hasRequiredPhotos(task: ChecklistTask, photos: DemoPhoto[]) {
  const taskPhotos = photosForTask(task, photos);
  if (task.photoMode === "none" || task.photoMode === "optional" || task.photoMode === "on_defect") return true;
  if (task.photoMode === "before_after") {
    return taskPhotos.some((photo) => photo.type === "before") && taskPhotos.some((photo) => photo.type === "after");
  }
  if (task.photoMode === "before") return taskPhotos.some((photo) => photo.type === "before");
  if (task.photoMode === "after") return taskPhotos.some((photo) => photo.type === "after");
  return taskPhotos.length >= Math.max(1, task.minPhotos || 0);
}

function signatureForShift(shiftId: string, signatures: DemoSignature[]) {
  return signatures.find((signature) => signature.shiftId === shiftId);
}

export function validateShiftCompletion(state: DemoState, shiftId = "shift-today", inputConfig: RuleConfig = {}): CompletionValidation {
  const config = { ...defaultRuleConfig, ...inputConfig };
  const shift = state.shifts.find((item) => item.id === shiftId);
  const object = shift ? serviceObjects.find((item) => item.id === shift.objectId) : undefined;
  const blockers: ProofIssue[] = [];
  const warnings: ProofIssue[] = [];
  const infos: ProofIssue[] = [];

  if (!shift) {
    blockers.push({ id: "shift-missing", severity: "blocker", title: "Einsatz nicht gefunden", detail: "Der Einsatz konnte nicht geladen werden.", entityType: "task" });
  }

  const requiredTasks = checklist.tasks.filter((task) => task.required && task.active);
  const completedTaskIds = getCompletedTaskIds(state, shiftId);
  const missingRequired = requiredTasks.filter((task) => !completedTaskIds.includes(task.id));
  if (config.requireAllRequiredTasks) {
    missingRequired.forEach((task) => blockers.push({
      id: `task-${task.id}`,
      severity: "blocker",
      title: `Pflichtaufgabe offen: ${task.title}`,
      detail: `${areaName(task.areaId)} muss vor Abschluss erledigt werden.`,
      entityType: "task",
      entityId: task.id,
      actionHref: "/employee/guided/shift-today"
    }));
  }

  const photoTasks = checklist.tasks.filter((task) => task.active && (task.minPhotos > 0 || ["before", "after", "before_after", "min_one"].includes(task.photoMode)));
  const shiftPhotos = state.photos.filter((photo) => photo.shiftId === shiftId);
  const missingPhotos = photoTasks.filter((task) => !hasRequiredPhotos(task, shiftPhotos));
  if (config.requireRequiredPhotos) {
    missingPhotos.forEach((task) => blockers.push({
      id: `photo-${task.id}`,
      severity: "blocker",
      title: `Pflichtfoto fehlt: ${task.title}`,
      detail: `${areaName(task.areaId)} benötigt den konfigurierten Foto-Nachweis.`,
      entityType: "photo",
      entityId: task.id,
      actionHref: "/employee/photos"
    }));
  }

  if (shift?.requiresSignature && config.requireSignatureWhenConfigured && !signatureForShift(shift.id, state.signatures)) {
    blockers.push({ id: "signature-missing", severity: "blocker", title: "Digitale Signatur fehlt", detail: "Für diesen Einsatz ist eine Signatur erforderlich.", entityType: "signature", entityId: shift.id, actionHref: "/employee/signature" });
  }

  if (shift?.requiresGps && config.requireGpsWhenConfigured && !shift.actualStart) {
    blockers.push({ id: "gps-checkin-missing", severity: "blocker", title: "Check-in fehlt", detail: "Für den GPS-/QR-Nachweis muss der Einsatz gestartet sein.", entityType: "gps", entityId: shift.id, actionHref: "/employee/scan" });
  }

  if (config.blockOnFailedSync && state.offlineQueue.some((item) => item.status === "failed")) {
    blockers.push({ id: "sync-failed", severity: "blocker", title: "Synchronisation fehlgeschlagen", detail: "Mindestens eine lokale Aktion konnte nicht synchronisiert werden.", entityType: "sync", actionHref: "/employee" });
  }

  const pendingUploads = state.offlineQueue.filter((item) => item.status === "pending" || item.status === "syncing");
  if (pendingUploads.length) warnings.push({ id: "sync-pending", severity: "warning", title: "Offline-Daten noch nicht synchronisiert", detail: `${pendingUploads.length} Aktion(en) liegen noch in der Sync-Queue.`, entityType: "sync", actionHref: "/employee" });

  const highDefects = state.defects.filter((defect) => defect.shiftId === shiftId && defect.priority === "Hoch" && defect.status !== "Erledigt");
  if (config.warnOnOpenHighDefects && highDefects.length) warnings.push({ id: "high-defects", severity: "warning", title: "Hoch priorisierte Mängel offen", detail: highDefects.map((defect) => defect.title).join(", "), entityType: "defect", actionHref: "/admin/defects" });

  if (object?.gpsRequired) infos.push({ id: "gps-transparent", severity: "info", title: "GPS transparent", detail: "GPS wird nur beim Check-in/Check-out genutzt, kein Dauertracking.", entityType: "gps" });
  infos.push({ id: "ratings-hidden", severity: "info", title: "Bewertungen geschützt", detail: "Auftraggeberbewertungen bleiben intern und sind nicht für Reinigungskräfte sichtbar.", entityType: "report" });

  const totalChecks = Math.max(1, requiredTasks.length + photoTasks.length + (shift?.requiresSignature ? 1 : 0) + (shift?.requiresGps ? 1 : 0));
  const missingCount = missingRequired.length + missingPhotos.length + (shift?.requiresSignature && !signatureForShift(shift.id, state.signatures) ? 1 : 0) + (shift?.requiresGps && !shift.actualStart ? 1 : 0);
  const score = Math.max(0, Math.round(((totalChecks - missingCount) / totalChecks) * 100));
  const strictBlockers = config.strictMode ? blockers : blockers.filter((issue) => issue.entityType === "sync");
  const canComplete = strictBlockers.length === 0;
  const summary = blockers.length
    ? `${blockers.length} Pflichtnachweis(e) offen. ${config.strictMode ? "Abschluss ist blockiert." : "Im Demo-/Soft-Modus ist ein Abschluss mit Hinweis möglich."}`
    : "Alle Pflichtnachweise sind erfüllt. Der Einsatz kann abgeschlossen werden.";

  return {
    canComplete,
    strictMode: config.strictMode,
    score,
    blockers,
    warnings,
    infos,
    missingRequiredTaskIds: missingRequired.map((task) => task.id),
    missingPhotoTaskIds: missingPhotos.map((task) => task.id),
    summary
  };
}

export function proofIssueTone(issue: Pick<ProofIssue, "severity">) {
  if (issue.severity === "blocker") return "danger";
  if (issue.severity === "warning") return "warning";
  return "info";
}
