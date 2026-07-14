import { createInitialDemoState, makeActivity, makeAudit, normalizeDemoState, nowIso, type DemoPhoto, type DemoReport, type DemoState } from "./demo-state-shared";
import type { CleanCheckSession } from "./session";
import type { Defect, Shift } from "./types";
import { getSupabaseConfig, supabaseUserRest } from "./supabase-rest";
import { shouldFailInsteadOfFallback } from "./runtime-mode";
import { defectStatusToDb, mapDbDefect, mapDbPhoto, mapDbReport, mapDbShift, priorityToDb, reportStatusToDb, shiftStatusToDb } from "./supabase-mappers";
import { readJsonFile, writeJsonFile } from "./server-store";

const STORE = "demo-state.json";
export type PilotContext = Pick<CleanCheckSession, "mode" | "accessToken" | "organizationId" | "userId" | "role" | "name">;

function canUseUserSupabase(context?: PilotContext): context is PilotContext & { accessToken: string } {
  const mode = process.env.NEXT_PUBLIC_BACKEND_MODE || process.env.BACKEND_MODE || "demo";
  return Boolean(context?.mode === "supabase" && context.accessToken && getSupabaseConfig()?.anonKey && (mode === "supabase" || mode === "supabase-pilot" || mode === "live"));
}

/** Legacy service-role pilot writes are intentionally disabled. */
export function isSupabasePilotEnabled(context?: PilotContext) {
  return canUseUserSupabase(context);
}

async function userRest<T>(context: PilotContext & { accessToken: string }, path: string, init: RequestInit = {}) {
  return supabaseUserRest<T>(path, context.accessToken, init);
}

function orgQuery(context: PilotContext) {
  return `organization_id=eq.${encodeURIComponent(context.organizationId)}`;
}

async function resolveByExternalId(context: PilotContext & { accessToken: string }, table: string, externalId: string, select = "id,organization_id") {
  const rows = await userRest<Array<Record<string, unknown>>>(context, `/rest/v1/${table}?${orgQuery(context)}&or=(external_id.eq.${encodeURIComponent(externalId)},id.eq.${encodeURIComponent(externalId)})&select=${select}&limit=1`);
  return rows[0] || null;
}

export async function readPilotState(context?: PilotContext): Promise<DemoState> {
  if (canUseUserSupabase(context)) {
    try {
      return await readSupabasePilotState(context);
    } catch (error) {
      if (shouldFailInsteadOfFallback()) throw error;
      console.warn("Supabase user pilot state failed, using local demo fallback", error);
    }
  }
  return readJsonFile<DemoState>(STORE, createInitialDemoState());
}

export async function writePilotState(state: DemoState, context?: PilotContext): Promise<DemoState> {
  if (canUseUserSupabase(context)) throw new Error("Komplette Zustands-Snapshots dürfen im Live-Modus nicht geschrieben werden.");
  const next = normalizeDemoState(state);
  await writeJsonFile(STORE, next);
  return next;
}

async function readSupabasePilotState(context: PilotContext & { accessToken: string }): Promise<DemoState> {
  const filter = `${orgQuery(context)}`;
  const [shifts, defects, photos, reports, completedRows] = await Promise.all([
    userRest<Record<string, unknown>[]>(context, `/rest/v1/pilot_shifts?${filter}&select=*&order=scheduled_start.asc`),
    userRest<Record<string, unknown>[]>(context, `/rest/v1/pilot_defects?${filter}&select=*&order=created_at.desc`),
    userRest<Record<string, unknown>[]>(context, `/rest/v1/pilot_photos?${filter}&select=*&order=timestamp.desc`),
    userRest<Record<string, unknown>[]>(context, `/rest/v1/pilot_reports?${filter}&select=*&order=created_at.desc`),
    userRest<Array<{ shift_external_id?: string; checklist_task_external_id?: string }>>(context, `/rest/v1/pilot_shift_tasks?${filter}&completed=eq.true&select=shift_external_id,checklist_task_external_id`)
  ]);
  const completedTaskIdsByShift: Record<string, string[]> = {};
  for (const row of completedRows) {
    if (!row.shift_external_id || !row.checklist_task_external_id) continue;
    completedTaskIdsByShift[row.shift_external_id] ||= [];
    completedTaskIdsByShift[row.shift_external_id].push(row.checklist_task_external_id);
  }
  const initial = createInitialDemoState();
  return normalizeDemoState({
    ...initial,
    shifts: shifts.map(mapDbShift),
    completedTaskIds: completedTaskIdsByShift["shift-today"] || [],
    completedTaskIdsByShift,
    photos: photos.map(mapDbPhoto),
    defects: defects.map(mapDbDefect),
    reports: reports.map(mapDbReport),
    activities: [makeActivity("RLS-geschützte Supabase-Daten geladen", "info")],
    auditLogs: [],
    ratings: [],
    signatures: [],
    offlineQueue: [],
    syncStatus: "online",
    lastUpdated: nowIso()
  });
}

export async function readPilotShifts(context?: PilotContext): Promise<Shift[]> {
  return (await readPilotState(context)).shifts;
}

export async function updatePilotShift(id: string, patch: Partial<Shift>, context?: PilotContext) {
  if (canUseUserSupabase(context)) {
    const current = await resolveByExternalId(context, "shifts", id, "id,organization_id,external_id,status");
    if (!current) return null;
    const dbPatch: Record<string, unknown> = {};
    if (patch.status) dbPatch.status = shiftStatusToDb[patch.status];
    if (typeof patch.progress === "number") dbPatch.progress = Math.max(0, Math.min(100, Math.round(patch.progress)));
    if (patch.actualStart !== undefined) dbPatch.actual_start = patch.actualStart;
    if (patch.actualEnd !== undefined) dbPatch.actual_end = patch.actualEnd;
    const rows = await userRest<Record<string, unknown>[]>(context, `/rest/v1/shifts?id=eq.${encodeURIComponent(String(current.id))}&select=*`, { method: "PATCH", headers: { prefer: "return=representation" }, body: JSON.stringify(dbPatch) });
    await writeAudit("Einsatz aktualisiert", "shift", id, patch, context);
    return rows[0] ? mapDbShift(rows[0]) : null;
  }
  const state = await readJsonFile<DemoState>(STORE, createInitialDemoState());
  if (!state.shifts.some((shift) => shift.id === id)) return null;
  const next = normalizeDemoState({ ...state, shifts: state.shifts.map((shift) => shift.id === id ? { ...shift, ...patch } : shift) });
  await writeJsonFile(STORE, next);
  return next.shifts.find((shift) => shift.id === id) || null;
}

export async function readPilotDefects(context?: PilotContext): Promise<Defect[]> {
  return (await readPilotState(context)).defects;
}

export async function createPilotDefect(input: Partial<Defect>, context?: PilotContext) {
  const defect: Defect = {
    id: input.id || `def-${crypto.randomUUID()}`,
    shiftId: input.shiftId || "shift-today",
    objectId: input.objectId || "obj-buero",
    areaId: input.areaId || "area-wc-d",
    title: input.title || "Mangel prüfen",
    description: input.description || "",
    priority: input.priority || "Mittel",
    status: input.status || "Neu",
    reportedBy: input.reportedBy || context?.userId || "u-employee",
    visibleToCustomer: input.visibleToCustomer ?? true,
    potentialExtraService: input.potentialExtraService ?? true,
    createdAt: input.createdAt || nowIso(),
    updatedAt: nowIso()
  };
  if (canUseUserSupabase(context)) {
    const [shift, object, area] = await Promise.all([
      resolveByExternalId(context, "shifts", defect.shiftId, "id,organization_id,status"),
      resolveByExternalId(context, "objects", defect.objectId, "id,organization_id"),
      resolveByExternalId(context, "object_areas", defect.areaId, "id,organization_id")
    ]);
    if (!object || (defect.shiftId && !shift)) throw new Error("Zugehöriger Einsatz oder Objekt wurde nicht gefunden.");
    const rows = await userRest<Record<string, unknown>[]>(context, "/rest/v1/defects?select=*", {
      method: "POST", headers: { prefer: "return=representation" }, body: JSON.stringify({
        external_id: defect.id,
        organization_id: context.organizationId,
        shift_id: shift?.id || null,
        object_id: object.id,
        area_id: area?.id || null,
        title: defect.title.slice(0, 180),
        description: defect.description.slice(0, 4000),
        priority: priorityToDb[defect.priority],
        status: defectStatusToDb[defect.status],
        reported_by: context.userId,
        visible_to_customer: defect.visibleToCustomer,
        potential_extra_service: defect.potentialExtraService
      })
    });
    await writeAudit("Mangel erstellt", "defect", defect.id, defect, context);
    return rows[0] ? mapDbDefect(rows[0]) : defect;
  }
  const state = await readJsonFile<DemoState>(STORE, createInitialDemoState());
  const next = normalizeDemoState({ ...state, defects: [defect, ...state.defects.filter((item) => item.id !== defect.id)] });
  await writeJsonFile(STORE, next);
  return defect;
}

export async function updatePilotDefect(id: string, patch: Partial<Defect>, context?: PilotContext) {
  if (canUseUserSupabase(context)) {
    const current = await resolveByExternalId(context, "defects", id, "id,organization_id,external_id");
    if (!current) return null;
    const dbPatch: Record<string, unknown> = { updated_at: nowIso() };
    if (patch.title !== undefined) dbPatch.title = patch.title.slice(0, 180);
    if (patch.description !== undefined) dbPatch.description = patch.description.slice(0, 4000);
    if (patch.priority !== undefined) dbPatch.priority = priorityToDb[patch.priority];
    if (patch.status !== undefined) dbPatch.status = defectStatusToDb[patch.status];
    if (patch.visibleToCustomer !== undefined) dbPatch.visible_to_customer = patch.visibleToCustomer;
    if (patch.potentialExtraService !== undefined) dbPatch.potential_extra_service = patch.potentialExtraService;
    const rows = await userRest<Record<string, unknown>[]>(context, `/rest/v1/defects?id=eq.${encodeURIComponent(String(current.id))}&select=*`, { method: "PATCH", headers: { prefer: "return=representation" }, body: JSON.stringify(dbPatch) });
    await writeAudit("Mangel aktualisiert", "defect", id, patch, context);
    return rows[0] ? mapDbDefect(rows[0]) : null;
  }
  const state = await readJsonFile<DemoState>(STORE, createInitialDemoState());
  if (!state.defects.some((defect) => defect.id === id)) return null;
  const next = normalizeDemoState({ ...state, defects: state.defects.map((defect) => defect.id === id ? { ...defect, ...patch, updatedAt: nowIso() } : defect) });
  await writeJsonFile(STORE, next);
  return next.defects.find((defect) => defect.id === id) || null;
}

export async function readPilotReports(context?: PilotContext): Promise<DemoReport[]> {
  return (await readPilotState(context)).reports;
}

export async function updatePilotReport(id: string, patch: Partial<DemoReport>, context?: PilotContext) {
  if (canUseUserSupabase(context)) {
    const current = await resolveByExternalId(context, "reports", id, "id,organization_id,external_id");
    if (!current) return null;
    const dbPatch: Record<string, unknown> = {};
    if (patch.status) {
      dbPatch.status = reportStatusToDb[patch.status];
      dbPatch.customer_visible = patch.status === "freigegeben" || patch.status === "gesendet";
    }
    if (patch.summary !== undefined) dbPatch.summary = patch.summary.slice(0, 8000);
    if (patch.approvedAt !== undefined) dbPatch.approved_at = patch.approvedAt;
    const rows = await userRest<Record<string, unknown>[]>(context, `/rest/v1/reports?id=eq.${encodeURIComponent(String(current.id))}&select=*`, { method: "PATCH", headers: { prefer: "return=representation" }, body: JSON.stringify(dbPatch) });
    await writeAudit("Bericht aktualisiert", "report", id, patch, context);
    return rows[0] ? mapDbReport(rows[0]) : null;
  }
  const state = await readJsonFile<DemoState>(STORE, createInitialDemoState());
  if (!state.reports.some((report) => report.id === id)) return null;
  const next = normalizeDemoState({ ...state, reports: state.reports.map((report) => report.id === id ? { ...report, ...patch } : report) });
  await writeJsonFile(STORE, next);
  return next.reports.find((report) => report.id === id) || null;
}

export async function createPilotPhoto(input: Partial<DemoPhoto>, context?: PilotContext) {
  const photo: DemoPhoto = {
    id: input.id || `photo-${crypto.randomUUID()}`,
    shiftId: input.shiftId || "shift-today",
    taskId: input.taskId,
    area: input.area || "Objekt",
    type: input.type || "general",
    createdAt: input.createdAt || nowIso(),
    visibleToCustomer: input.visibleToCustomer ?? true,
    note: input.note,
    url: input.url,
    uploadMode: input.uploadMode || "local-public",
    sizeBytes: input.sizeBytes || 0
  };
  if (canUseUserSupabase(context)) {
    const shift = await resolveByExternalId(context, "shifts", photo.shiftId, "id,organization_id,status");
    if (!shift) throw new Error("Einsatz nicht gefunden.");
    let taskId: unknown = null;
    if (photo.taskId) {
      const rows = await userRest<Array<{ id: string }>>(context, `/rest/v1/pilot_shift_tasks?${orgQuery(context)}&shift_external_id=eq.${encodeURIComponent(photo.shiftId)}&checklist_task_external_id=eq.${encodeURIComponent(photo.taskId)}&select=id&limit=1`);
      taskId = rows[0]?.id || null;
    }
    const rows = await userRest<Record<string, unknown>[]>(context, "/rest/v1/photos?select=*", { method: "POST", headers: { prefer: "return=representation" }, body: JSON.stringify({
      external_id: photo.id,
      organization_id: context.organizationId,
      shift_id: shift.id,
      task_id: taskId,
      type: photo.type,
      url: photo.url,
      uploaded_by: context.userId,
      visible_to_customer: photo.visibleToCustomer,
      ai_description: photo.note?.slice(0, 1000),
      timestamp: photo.createdAt
    }) });
    await writeAudit("Foto gespeichert", "photo", photo.id, { shiftId: photo.shiftId, taskId: photo.taskId }, context);
    return rows[0] ? mapDbPhoto(rows[0]) : photo;
  }
  const state = await readJsonFile<DemoState>(STORE, createInitialDemoState());
  const next = normalizeDemoState({ ...state, photos: [photo, ...state.photos.filter((item) => item.id !== photo.id)] });
  await writeJsonFile(STORE, next);
  return photo;
}

export async function writeAudit(actionType: string, entityType: string, entityId: string, afterValue?: unknown, context?: PilotContext) {
  if (!canUseUserSupabase(context)) return;
  await userRest(context, "/rest/v1/audit_logs", { method: "POST", headers: { prefer: "return=minimal" }, body: JSON.stringify({
    organization_id: context.organizationId,
    actor_user_id: context.userId,
    actor_role: context.role,
    action_type: actionType.slice(0, 160),
    entity_type: entityType.slice(0, 100),
    entity_external_id: entityId.slice(0, 200),
    after_value: afterValue || null
  }) });
}

export async function checkInPilotShift(id: string, input: { qrToken?: string; withoutQrReason?: string; latitude?: number; longitude?: number; locationStatus?: string } = {}, context?: PilotContext) {
  const startedAt = nowIso();
  if (canUseUserSupabase(context)) {
    const shift = await resolveByExternalId(context, "shifts", id, "id,organization_id,status,assigned_employee_id");
    if (!shift) return null;
    await userRest(context, "/rest/v1/checkins", { method: "POST", headers: { prefer: "return=minimal" }, body: JSON.stringify({
      organization_id: context.organizationId,
      shift_id: shift.id,
      user_id: context.userId,
      type: "checkin",
      timestamp: startedAt,
      gps_lat: input.latitude ?? null,
      gps_lng: input.longitude ?? null,
      gps_status: input.locationStatus || "not_requested"
    }) });
    const updated = await updatePilotShift(id, { status: "gestartet", actualStart: startedAt }, context);
    await writeAudit(input.withoutQrReason ? "Einsatz ohne QR gestartet" : "QR-Check-in", "shift", id, { locationStatus: input.locationStatus, withoutQrReason: input.withoutQrReason }, context);
    return updated;
  }
  const shift = await updatePilotShift(id, { status: "gestartet", actualStart: startedAt }, context);
  return shift;
}

export async function setPilotTaskCompleted(shiftId: string, taskId: string, completed: boolean, note = "", context?: PilotContext) {
  if (canUseUserSupabase(context)) {
    const rows = await userRest<Array<{ id: string }>>(context, `/rest/v1/pilot_shift_tasks?${orgQuery(context)}&shift_external_id=eq.${encodeURIComponent(shiftId)}&checklist_task_external_id=eq.${encodeURIComponent(taskId)}&select=id&limit=1`);
    const shiftTask = rows[0];
    if (!shiftTask) throw new Error("Aufgabe gehört nicht zu diesem Einsatz.");
    await userRest(context, `/rest/v1/shift_tasks?id=eq.${encodeURIComponent(shiftTask.id)}`, { method: "PATCH", headers: { prefer: "return=minimal" }, body: JSON.stringify({ completed, completed_at: completed ? nowIso() : null, completed_by: completed ? context.userId : null, note: note.slice(0, 1000) }) });
    await writeAudit(completed ? "Aufgabe abgehakt" : "Aufgabe wieder geöffnet", "shift_task", taskId, { shiftId, completed, note: note.slice(0, 1000) }, context);
    return readPilotState(context);
  }
  const state = await readJsonFile<DemoState>(STORE, createInitialDemoState());
  const currentIds = state.completedTaskIdsByShift?.[shiftId] || (shiftId === "shift-today" ? state.completedTaskIds : []);
  const nextCompleted = completed ? Array.from(new Set([...currentIds, taskId])) : currentIds.filter((id) => id !== taskId);
  const next = normalizeDemoState({
    ...state,
    completedTaskIds: shiftId === "shift-today" ? nextCompleted : state.completedTaskIds,
    completedTaskIdsByShift: { ...(state.completedTaskIdsByShift || { "shift-today": state.completedTaskIds }), [shiftId]: nextCompleted },
    activities: [makeActivity(`Aufgabe ${completed ? "erledigt" : "wieder geöffnet"}: ${taskId}`, completed ? "success" : "warning"), ...state.activities],
    auditLogs: [makeAudit(completed ? "Aufgabe abgehakt" : "Aufgabe wieder geöffnet", taskId, note || "Core API"), ...state.auditLogs]
  });
  await writeJsonFile(STORE, next);
  return next;
}

export async function checkOutPilotShift(id: string, context?: PilotContext) {
  const endedAt = nowIso();
  if (canUseUserSupabase(context)) {
    const shift = await resolveByExternalId(context, "shifts", id, "id,organization_id,status,assigned_employee_id");
    if (!shift) throw new Error("Einsatz nicht gefunden.");
    await userRest(context, "/rest/v1/checkins", { method: "POST", headers: { prefer: "return=minimal" }, body: JSON.stringify({ organization_id: context.organizationId, shift_id: shift.id, user_id: context.userId, type: "checkout", timestamp: endedAt }) });
  }
  await updatePilotShift(id, { status: "wartet_auf_freigabe", actualEnd: endedAt, progress: 100 }, context);
  await writeAudit("Check-out gespeichert", "shift", id, { endedAt }, context);
  return readPilotState(context);
}

export async function completePilotShift(context?: PilotContext, shiftId = "shift-today") {
  const completedAt = nowIso();
  await updatePilotShift(shiftId, { status: "wartet_auf_freigabe", progress: 100, actualEnd: completedAt }, context);
  const reports = await readPilotReports(context);
  const report = reports.find((item) => item.shiftId === shiftId);
  if (report) await updatePilotReport(report.id, { status: "wartet auf Freigabe", summary: "Einsatz abgeschlossen und für die interne Freigabe vorbereitet.", createdAt: completedAt }, context);
}
