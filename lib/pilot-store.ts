import { createInitialDemoState, makeActivity, makeAudit, normalizeDemoState, nowIso, type DemoPhoto, type DemoReport, type DemoState } from "./demo-state-shared";
import { checklist } from "./demo-data";
import type { Defect, Shift } from "./types";
import { hasSupabaseServer, supabaseRest } from "./supabase-rest";
import { shouldFailInsteadOfFallback } from "./runtime-mode";
import { mapDbDefect, mapDbPhoto, mapDbReport, mapDbShift, priorityToDb, reportStatusToDb, shiftStatusToDb } from "./supabase-mappers";
import { readJsonFile, writeJsonFile } from "./server-store";

const STORE = "demo-state.json";
const DEMO_ORG_UUID = "00000000-0000-0000-0000-000000000001";
const DEMO_OBJECT_UUID = "20000000-0000-0000-0000-000000000001";
const DEMO_SHIFT_UUID = "50000000-0000-0000-0000-000000000001";
const DEMO_EMPLOYEE_UUID = "30000000-0000-0000-0000-000000000004";
const DEMO_CHECKLIST_UUID = "40000000-0000-0000-0000-000000000001";
const DEMO_AREA_UUID = "21000000-0000-0000-0000-000000000003";

export function isSupabasePilotEnabled() {
  return hasSupabaseServer() && process.env.NEXT_PUBLIC_BACKEND_MODE === "supabase-pilot";
}

export async function readPilotState(): Promise<DemoState> {
  if (isSupabasePilotEnabled()) {
    try {
      return await readSupabasePilotState();
    } catch (error) {
      if (shouldFailInsteadOfFallback()) throw error;
      console.warn("Supabase pilot state failed, using local fallback", error);
    }
  }
  return readJsonFile<DemoState>(STORE, createInitialDemoState());
}

export async function writePilotState(state: DemoState): Promise<DemoState> {
  const next = normalizeDemoState(state);
  await writeJsonFile(STORE, next);
  return next;
}

async function readSupabasePilotState(): Promise<DemoState> {
  const [shifts, defects, photos, reports] = await Promise.all([
    supabaseRest<Record<string, unknown>[]>("/rest/v1/pilot_shifts?select=*&order=scheduled_start.asc"),
    supabaseRest<Record<string, unknown>[]>("/rest/v1/pilot_defects?select=*&order=created_at.desc"),
    supabaseRest<Record<string, unknown>[]>("/rest/v1/pilot_photos?select=*&order=timestamp.desc"),
    supabaseRest<Record<string, unknown>[]>("/rest/v1/pilot_reports?select=*&order=created_at.desc")
  ]);
  const mappedShifts = shifts.map(mapDbShift);
  const mappedDefects = defects.map(mapDbDefect);
  const mappedPhotos = photos.map(mapDbPhoto);
  const mappedReports = reports.map(mapDbReport);
  const completed = await readCompletedTaskExternalIds();
  return normalizeDemoState({
    ...createInitialDemoState(),
    shifts: mappedShifts.length ? mappedShifts : createInitialDemoState().shifts,
    completedTaskIds: completed.length ? completed : createInitialDemoState().completedTaskIds,
    photos: mappedPhotos,
    defects: mappedDefects,
    reports: mappedReports.length ? mappedReports : createInitialDemoState().reports,
    activities: [makeActivity("Supabase-Pilotdaten geladen", "info"), ...createInitialDemoState().activities],
    auditLogs: [makeAudit("Supabase gelesen", "pilot_state", "Einsatzdaten aus Postgres/API geladen", "System"), ...createInitialDemoState().auditLogs],
    syncStatus: "online",
    lastUpdated: nowIso()
  });
}

async function readCompletedTaskExternalIds() {
  try {
    const rows = await supabaseRest<Array<{ checklist_task_external_id?: string; completed: boolean }>>("/rest/v1/pilot_shift_tasks?shift_external_id=eq.shift-today&completed=eq.true&select=checklist_task_external_id,completed");
    return rows.map((row) => row.checklist_task_external_id).filter((id): id is string => Boolean(id));
  } catch {
    return [];
  }
}

export async function readPilotShifts(): Promise<Shift[]> {
  const state = await readPilotState();
  return state.shifts;
}

export async function updatePilotShift(id: string, patch: Partial<Shift>) {
  if (isSupabasePilotEnabled()) {
    try {
      const dbPatch: Record<string, unknown> = {};
      if (patch.status) dbPatch.status = shiftStatusToDb[patch.status];
      if (typeof patch.progress === "number") dbPatch.progress = patch.progress;
      if (patch.actualStart !== undefined) dbPatch.actual_start = patch.actualStart;
      if (patch.actualEnd !== undefined) dbPatch.actual_end = patch.actualEnd;
      const rows = await supabaseRest<Record<string, unknown>[]>(`/rest/v1/shifts?or=(external_id.eq.${encodeURIComponent(id)},id.eq.${encodeURIComponent(id)})&select=*`, {
        method: "PATCH",
        headers: { prefer: "return=representation" },
        body: JSON.stringify(dbPatch)
      });
      await writeAudit("Einsatz aktualisiert", "shift", id, patch);
      return rows[0] ? mapDbShift(rows[0]) : null;
    } catch (error) {
      if (shouldFailInsteadOfFallback()) throw error;
      console.warn("Supabase shift update failed", error);
    }
  }
  const state = await readJsonFile<DemoState>(STORE, createInitialDemoState());
  const next = normalizeDemoState({ ...state, shifts: state.shifts.map((shift) => shift.id === id ? { ...shift, ...patch } : shift) });
  await writeJsonFile(STORE, next);
  return next.shifts.find((shift) => shift.id === id) || null;
}

export async function readPilotDefects(): Promise<Defect[]> {
  const state = await readPilotState();
  return state.defects;
}

export async function createPilotDefect(input: Partial<Defect>) {
  const defect: Defect = {
    id: input.id || `def-${Date.now()}`,
    shiftId: input.shiftId || "shift-today",
    objectId: input.objectId || "obj-buero",
    areaId: input.areaId || "area-wc-d",
    title: input.title || "Mangel prüfen",
    description: input.description || "",
    priority: input.priority || "Mittel",
    status: input.status || "Neu",
    reportedBy: input.reportedBy || "u-employee",
    visibleToCustomer: input.visibleToCustomer ?? true,
    potentialExtraService: input.potentialExtraService ?? true,
    createdAt: input.createdAt || nowIso(),
    updatedAt: nowIso()
  };
  if (isSupabasePilotEnabled()) {
    try {
      const rows = await supabaseRest<Record<string, unknown>[]>("/rest/v1/defects?select=*", {
        method: "POST",
        headers: { prefer: "return=representation" },
        body: JSON.stringify({
          external_id: defect.id,
          organization_id: DEMO_ORG_UUID,
          shift_id: DEMO_SHIFT_UUID,
          object_id: DEMO_OBJECT_UUID,
          area_id: DEMO_AREA_UUID,
          title: defect.title,
          description: defect.description,
          priority: priorityToDb[defect.priority],
          status: "new",
          reported_by: DEMO_EMPLOYEE_UUID,
          visible_to_customer: defect.visibleToCustomer,
          potential_extra_service: defect.potentialExtraService
        })
      });
      await writeAudit("Mangel erstellt", "defect", defect.id, defect);
      return rows[0] ? mapDbDefect(rows[0]) : defect;
    } catch (error) {
      if (shouldFailInsteadOfFallback()) throw error;
      console.warn("Supabase defect create failed", error);
    }
  }
  const state = await readJsonFile<DemoState>(STORE, createInitialDemoState());
  const next = normalizeDemoState({ ...state, defects: [defect, ...state.defects] });
  await writeJsonFile(STORE, next);
  return defect;
}


export async function updatePilotDefect(id: string, patch: Partial<Defect>) {
  if (isSupabasePilotEnabled()) {
    try {
      const dbPatch: Record<string, unknown> = {};
      if (patch.title !== undefined) dbPatch.title = patch.title;
      if (patch.description !== undefined) dbPatch.description = patch.description;
      if (patch.priority !== undefined) dbPatch.priority = priorityToDb[patch.priority];
      if (patch.status !== undefined) {
        dbPatch.status = String(patch.status).toLowerCase().replace(" ", "_");
      }
      if (patch.visibleToCustomer !== undefined) dbPatch.visible_to_customer = patch.visibleToCustomer;
      if (patch.potentialExtraService !== undefined) dbPatch.potential_extra_service = patch.potentialExtraService;
      dbPatch.updated_at = nowIso();
      const rows = await supabaseRest<Record<string, unknown>[]>(`/rest/v1/defects?or=(external_id.eq.${encodeURIComponent(id)},id.eq.${encodeURIComponent(id)})&select=*`, {
        method: "PATCH",
        headers: { prefer: "return=representation" },
        body: JSON.stringify(dbPatch)
      });
      await writeAudit("Mangel aktualisiert", "defect", id, patch);
      return rows[0] ? mapDbDefect(rows[0]) : null;
    } catch (error) {
      if (shouldFailInsteadOfFallback()) throw error;
      console.warn("Supabase defect update failed", error);
    }
  }
  const state = await readJsonFile<DemoState>(STORE, createInitialDemoState());
  const next = normalizeDemoState({ ...state, defects: state.defects.map((defect) => defect.id === id ? { ...defect, ...patch, updatedAt: nowIso() } : defect) });
  await writeJsonFile(STORE, next);
  return next.defects.find((defect) => defect.id === id) || null;
}

export async function readPilotReports(): Promise<DemoReport[]> {
  const state = await readPilotState();
  return state.reports;
}

export async function updatePilotReport(id: string, patch: Partial<DemoReport>) {
  if (isSupabasePilotEnabled()) {
    try {
      const dbPatch: Record<string, unknown> = {};
      if (patch.status) {
        dbPatch.status = reportStatusToDb[patch.status];
        dbPatch.customer_visible = patch.status === "freigegeben" || patch.status === "gesendet";
      }
      if (patch.summary !== undefined) dbPatch.summary = patch.summary;
      if (patch.approvedAt !== undefined) dbPatch.approved_at = patch.approvedAt;
      const rows = await supabaseRest<Record<string, unknown>[]>(`/rest/v1/reports?or=(external_id.eq.${encodeURIComponent(id)},id.eq.${encodeURIComponent(id)})&select=*`, {
        method: "PATCH",
        headers: { prefer: "return=representation" },
        body: JSON.stringify(dbPatch)
      });
      await writeAudit("Bericht aktualisiert", "report", id, patch);
      return rows[0] ? mapDbReport(rows[0]) : null;
    } catch (error) {
      if (shouldFailInsteadOfFallback()) throw error;
      console.warn("Supabase report update failed", error);
    }
  }
  const state = await readJsonFile<DemoState>(STORE, createInitialDemoState());
  const next = normalizeDemoState({ ...state, reports: state.reports.map((report) => report.id === id ? { ...report, ...patch } : report) });
  await writeJsonFile(STORE, next);
  return next.reports.find((report) => report.id === id) || null;
}

export async function createPilotPhoto(input: Partial<DemoPhoto>) {
  const photo: DemoPhoto = {
    id: input.id || `photo-${Date.now()}`,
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
  if (isSupabasePilotEnabled()) {
    try {
      const rows = await supabaseRest<Record<string, unknown>[]>("/rest/v1/photos?select=*", {
        method: "POST",
        headers: { prefer: "return=representation" },
        body: JSON.stringify({
          external_id: photo.id,
          organization_id: DEMO_ORG_UUID,
          shift_id: DEMO_SHIFT_UUID,
          area_id: DEMO_AREA_UUID,
          type: photo.type,
          url: photo.url,
          uploaded_by: DEMO_EMPLOYEE_UUID,
          visible_to_customer: photo.visibleToCustomer,
          ai_description: photo.note,
          timestamp: photo.createdAt
        })
      });
      await writeAudit("Foto hochgeladen", "photo", photo.id, photo);
      return rows[0] ? mapDbPhoto(rows[0]) : photo;
    } catch (error) {
      if (shouldFailInsteadOfFallback()) throw error;
      console.warn("Supabase photo create failed", error);
    }
  }
  const state = await readJsonFile<DemoState>(STORE, createInitialDemoState());
  const next = normalizeDemoState({ ...state, photos: [photo, ...state.photos] });
  await writeJsonFile(STORE, next);
  return photo;
}

export async function completePilotShift() {
  if (!isSupabasePilotEnabled()) {
    if (shouldFailInsteadOfFallback()) throw new Error("Einsatzabschluss braucht Supabase im Produktivmodus.");
    return;
  }
  const completedAt = nowIso();
  await updatePilotShift("shift-today", { status: "wartet_auf_freigabe", progress: 100, actualEnd: completedAt });
  await updatePilotReport("report-shift-today", {
    status: "wartet auf Freigabe",
    summary: "Einsatz abgeschlossen: Pflichtaufgaben erledigt, Fotodokumentation und Mängel wurden für die interne Freigabe vorbereitet.",
    createdAt: completedAt
  });
  await supabaseRest("/rest/v1/shift_tasks?shift_id=eq.50000000-0000-0000-0000-000000000001", {
    method: "PATCH",
    body: JSON.stringify({ completed: true, completed_at: completedAt, completed_by: DEMO_EMPLOYEE_UUID })
  }).catch(() => undefined);
}

export async function writeAudit(actionType: string, entityType: string, entityId: string, afterValue?: unknown) {
  if (!isSupabasePilotEnabled()) return;
  try {
    await supabaseRest("/rest/v1/audit_logs", {
      method: "POST",
      body: JSON.stringify({
        organization_id: DEMO_ORG_UUID,
        actor_user_id: DEMO_EMPLOYEE_UUID,
        actor_role: "employee",
        action_type: actionType,
        entity_type: entityType,
        entity_external_id: entityId,
        after_value: afterValue || null
      })
    });
  } catch (error) {
    console.warn("Audit write failed", error);
  }
}

export async function checkInPilotShift(id: string, input: { qrToken?: string; withoutQrReason?: string; latitude?: number; longitude?: number; locationStatus?: string } = {}) {
  const startedAt = nowIso();
  const shift = await updatePilotShift(id, { status: "gestartet", actualStart: startedAt });
  if (isSupabasePilotEnabled()) {
    await supabaseRest("/rest/v1/checkins", {
      method: "POST",
      body: JSON.stringify({
        organization_id: DEMO_ORG_UUID,
        shift_id: DEMO_SHIFT_UUID,
        user_id: DEMO_EMPLOYEE_UUID,
        type: "checkin",
        timestamp: startedAt,
        gps_lat: input.latitude ?? null,
        gps_lng: input.longitude ?? null,
        location_status: input.locationStatus || "not_requested",
        without_qr_reason: input.withoutQrReason || null
      })
    }).catch((error) => { if (shouldFailInsteadOfFallback()) throw error; });
    await writeAudit(input.withoutQrReason ? "Einsatz ohne QR gestartet" : "QR-Check-in", "shift", id, input);
  }
  return shift;
}

export async function setPilotTaskCompleted(shiftId: string, taskId: string, completed: boolean, note = "") {
  if (isSupabasePilotEnabled()) {
    try {
      const completedAt = completed ? nowIso() : null;
      const shiftTaskExternalId = `shift-${taskId}`;
      await supabaseRest(`/rest/v1/shift_tasks?external_id=eq.${encodeURIComponent(shiftTaskExternalId)}`, {
        method: "PATCH",
        body: JSON.stringify({ completed, completed_at: completedAt, completed_by: completed ? DEMO_EMPLOYEE_UUID : null, proof_note: note, updated_by: DEMO_EMPLOYEE_UUID })
      });
      await writeAudit(completed ? "Aufgabe abgehakt" : "Aufgabe wieder geöffnet", "shift_task", taskId, { completed, note });
    } catch (error) {
      if (shouldFailInsteadOfFallback()) throw error;
      console.warn("Supabase task completion failed", error);
    }
  }
  const state = await readJsonFile<DemoState>(STORE, createInitialDemoState());
  const nextCompleted = completed ? Array.from(new Set([...state.completedTaskIds, taskId])) : state.completedTaskIds.filter((id) => id !== taskId);
  const next = normalizeDemoState({
    ...state,
    completedTaskIds: nextCompleted,
    activities: [makeActivity(`Aufgabe ${completed ? "erledigt" : "wieder geöffnet"}: ${taskId}`, completed ? "success" : "warning"), ...state.activities],
    auditLogs: [makeAudit(completed ? "Aufgabe abgehakt" : "Aufgabe wieder geöffnet", taskId, note || "Core API"), ...state.auditLogs]
  });
  await writeJsonFile(STORE, next);
  return next;
}

export async function checkOutPilotShift(id: string) {
  const endedAt = nowIso();
  if (isSupabasePilotEnabled()) {
    await supabaseRest("/rest/v1/checkins", {
      method: "POST",
      body: JSON.stringify({ organization_id: DEMO_ORG_UUID, shift_id: DEMO_SHIFT_UUID, user_id: DEMO_EMPLOYEE_UUID, type: "checkout", timestamp: endedAt })
    }).catch((error) => { if (shouldFailInsteadOfFallback()) throw error; });
  }
  await updatePilotShift(id, { status: "wartet_auf_freigabe", actualEnd: endedAt, progress: 100 });
  await writeAudit("Check-out gespeichert", "shift", id, { endedAt });
  return readPilotState();
}
