import { NextResponse } from "next/server";
import { appendJsonItem, readJsonFile, writeJsonFile } from "@/lib/server-store";
import { checkInPilotShift, checkOutPilotShift, createPilotDefect, createPilotPhoto, readPilotState, setPilotTaskCompleted } from "@/lib/pilot-store";
import { createDeviceSignature } from "@/lib/signatures";
import type { OfflineQueueItem } from "@/lib/demo-state-shared";
import { canAccessShift, hasPermission, requireApiRole } from "@/lib/api-security";
import { checklist } from "@/lib/demo-data";
import { DefectInputSchema, SignatureInputSchema } from "@/lib/validators";
import { validateShiftCompletion } from "@/lib/proof-rules";

const allowedTypes = new Set<OfflineQueueItem["type"]>(["checkin", "task", "photo", "defect", "signature", "checkout"]);
type ProcessedSync = { id: string; organizationId: string; itemId: string; createdAt: string };

const PROCESSED_RETENTION_MS = 30 * 24 * 60 * 60 * 1000;
const PROCESSED_MAX_ENTRIES = 5000;

function pruneProcessed(entries: ProcessedSync[], now = Date.now()) {
  return entries.filter((entry) => now - Date.parse(entry.createdAt) < PROCESSED_RETENTION_MS).slice(0, PROCESSED_MAX_ENTRIES);
}

function text(value: unknown, max = 500) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

async function processItem(item: OfflineQueueItem, session: Awaited<ReturnType<typeof requireApiRole>> & { ok: true }) {
  const payload = item.payload && typeof item.payload === "object" ? item.payload : {};
  const state = await readPilotState(session.session);
  const shiftId = text(payload.shiftId || (item.type === "checkout" ? item.entityId : "shift-today"), 120);
  const shift = state.shifts.find((entry) => entry.id === shiftId);
  if (!shift) throw new Error("Einsatz nicht gefunden.");
  if (!canAccessShift(session.session, shift)) throw new Error("Kein Zugriff auf diesen Einsatz.");

  if (item.type === "checkin") {
    if (["abgeschlossen", "wartet_auf_freigabe"].includes(shift.status)) throw new Error("Einsatz ist bereits abgeschlossen.");
    if (shift.status !== "gestartet") await checkInPilotShift(shift.id, { withoutQrReason: text(payload.withoutQrReason, 500) || "Offline-Check-in", locationStatus: text(payload.locationStatus, 40) || "not_requested" }, session.session);
    return;
  }

  if (item.type === "task") {
    if (!["gestartet", "pausiert"].includes(shift.status)) throw new Error("Einsatz ist nicht mehr bearbeitbar.");
    const taskId = text(payload.taskId || item.entityId, 120);
    const task = checklist.tasks.find((entry) => entry.id === taskId && entry.checklistId === shift.checklistId && entry.active);
    if (!task) throw new Error("Aufgabe gehört nicht zu diesem Einsatz.");
    await setPilotTaskCompleted(shift.id, task.id, payload.completed !== false, text(payload.note, 1000), session.session);
    return;
  }

  if (item.type === "photo") {
    if (!["gestartet", "pausiert"].includes(shift.status)) throw new Error("Einsatz ist nicht mehr bearbeitbar.");
    const existing = state.photos.some((entry) => entry.id === item.entityId);
    if (!existing) {
      const type = ["general", "before", "after", "defect"].includes(String(payload.type)) ? String(payload.type) as "general" | "before" | "after" | "defect" : "general";
      await createPilotPhoto({
        id: item.entityId,
        shiftId: shift.id,
        taskId: text(payload.taskId, 120) || undefined,
        area: text(payload.area, 160) || "Objekt",
        type,
        note: text(payload.note, 500),
        url: text(payload.url, 1000) || undefined,
        uploadMode: payload.uploadMode === "supabase-storage" || payload.uploadMode === "local-public" ? payload.uploadMode : "demo",
        visibleToCustomer: payload.visibleToCustomer !== false,
        sizeBytes: typeof payload.sizeBytes === "number" && payload.sizeBytes >= 0 ? Math.min(payload.sizeBytes, 20_000_000) : 0
      }, session.session);
    }
    return;
  }

  if (item.type === "defect") {
    const parsed = DefectInputSchema.safeParse(payload);
    if (!parsed.success) throw new Error("Mängeldaten sind unvollständig.");
    if (!state.defects.some((entry) => entry.id === item.entityId)) {
      await createPilotDefect({
        ...parsed.data,
        id: item.entityId,
        shiftId: shift.id,
        objectId: shift.objectId,
        reportedBy: session.session.userId,
        visibleToCustomer: parsed.data.visibleToCustomer ?? true
      }, session.session);
    }
    return;
  }

  if (item.type === "signature") {
    const parsed = SignatureInputSchema.safeParse({ ...payload, shiftId: shift.id });
    if (!parsed.success) throw new Error("Signaturdaten sind unvollständig.");
    const existing = state.signatures.some((entry) => entry.id === item.entityId || (entry.shiftId === shift.id && entry.signatureHash && entry.signatureHash === text(payload.signatureHash, 128)));
    if (!existing) {
      const role = session.session.role === "customer" || session.session.role === "property_manager" ? session.session.role : session.session.role === "team_lead" ? "team_lead" : session.session.role === "service_admin" ? "service_admin" : "employee";
      await createDeviceSignature({ ...parsed.data, signerRole: role, id: item.entityId }, session.session);
    }
    return;
  }

  if (item.type === "checkout") {
    if (["abgeschlossen", "wartet_auf_freigabe"].includes(shift.status)) return;
    const validation = validateShiftCompletion(state, shift.id, { strictMode: true });
    const force = payload.force === true && hasPermission(session.session.role, "approve_reports");
    if (!validation.canComplete && !force) throw new Error("Pflichtnachweise fehlen.");
    await checkOutPilotShift(shift.id, session.session);
  }
}

export async function POST(request: Request) {
  const auth = await requireApiRole(["employee", "team_lead", "service_admin", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const body = await request.json().catch(() => ({}));
  const queue = Array.isArray(body.queue) ? body.queue.slice(0, 50) as OfflineQueueItem[] : [];
  if (!queue.length) return NextResponse.json({ ok: true, syncedIds: [], failed: [] });

  const processedRaw = await readJsonFile<ProcessedSync[]>("sync-processed.json", []);
  const processed = pruneProcessed(processedRaw);
  if (processed.length !== processedRaw.length) await writeJsonFile("sync-processed.json", processed);
  const already = new Set(processed.filter((entry) => entry.organizationId === auth.session.organizationId).map((entry) => entry.itemId));
  const syncedIds: string[] = [];
  const failed: Array<{ id: string; message: string }> = [];

  for (const item of queue) {
    if (!item || typeof item.id !== "string" || item.id.length > 160 || !allowedTypes.has(item.type)) {
      failed.push({ id: typeof item?.id === "string" ? item.id : "unknown", message: "Ungültiger Queue-Eintrag." });
      continue;
    }
    if (already.has(item.id)) {
      syncedIds.push(item.id);
      continue;
    }
    try {
      await processItem(item, auth);
      syncedIds.push(item.id);
      const record: ProcessedSync = { id: `${auth.session.organizationId}:${item.id}`, organizationId: auth.session.organizationId, itemId: item.id, createdAt: new Date().toISOString() };
      await appendJsonItem("sync-processed.json", record, []);
      already.add(item.id);
    } catch (error) {
      failed.push({ id: item.id, message: error instanceof Error ? error.message : "Synchronisation fehlgeschlagen." });
    }
  }

  await appendJsonItem("sync-log.json", {
    id: `sync-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`,
    organizationId: auth.session.organizationId,
    userId: auth.session.userId,
    received: queue.length,
    synced: syncedIds.length,
    failed: failed.length,
    createdAt: new Date().toISOString()
  }, []);

  return NextResponse.json({ ok: failed.length === 0, syncedIds, failed }, { status: failed.length && !syncedIds.length ? 409 : 200 });
}
