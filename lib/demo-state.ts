"use client";

import { useEffect, useMemo, useState } from "react";
import { checklist, serviceObjects, shifts as seedShifts } from "./demo-data";
import type { Defect } from "./types";
import { createInitialDemoState, makeActivity, makeAudit, normalizeDemoState, nowIso, type DemoPhoto, type DemoState, type DefectPriority, type OfflineQueueItem } from "./demo-state-shared";

const STORAGE_KEY = "cleancheck_demo_state_v4";

function readState(): DemoState {
  if (typeof window === "undefined") return createInitialDemoState();
  const stored = window.localStorage.getItem(STORAGE_KEY) || window.localStorage.getItem("cleancheck_demo_state_v3") || window.localStorage.getItem("cleancheck_demo_state_v2");
  if (!stored) return createInitialDemoState();
  try {
    return normalizeDemoState(JSON.parse(stored) as DemoState);
  } catch {
    return createInitialDemoState();
  }
}

function writeState(state: DemoState) {
  const next = normalizeDemoState(state);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent("cleancheck-demo-state", { detail: next }));
  }
  return next;
}

function queueItem(type: OfflineQueueItem["type"], entityId: string, payload: Record<string, unknown>): OfflineQueueItem {
  return { id: `queue-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`, type, entityId, status: "pending", createdAt: nowIso(), payload };
}

function localId(prefix: string) {
  return `${prefix}-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
}

async function jsonRequest(url: string, init: RequestInit) {
  const response = await fetch(url, init);
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(typeof payload.message === "string" ? payload.message : "Serveraktion fehlgeschlagen.");
  return payload;
}

export function useDemoState() {
  const [state, setState] = useState<DemoState>(() => createInitialDemoState());

  useEffect(() => {
    const local = readState();
    setState(local);
    if (navigator.onLine && local.offlineQueue.length === 0) {
      fetch("/api/demo-state", { cache: "no-store" })
        .then((response) => response.ok ? response.json() : Promise.reject(new Error("state unavailable")))
        .then((serverState) => {
          if (serverState?.shifts && serverState?.completedTaskIds) {
            const normalized = normalizeDemoState(serverState as DemoState);
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
            setState(normalized);
          }
        })
        .catch(() => undefined);
    }
    const listener = () => setState(readState());
    window.addEventListener("storage", listener);
    window.addEventListener("cleancheck-demo-state", listener as EventListener);
    return () => {
      window.removeEventListener("storage", listener);
      window.removeEventListener("cleancheck-demo-state", listener as EventListener);
    };
  }, []);

  const actions = useMemo(() => ({
    async resetDemo() {
      const next = createInitialDemoState();
      writeState(next);
      setState(next);
      if (navigator.onLine) await jsonRequest("/api/demo-state", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ reset: true }) }).catch(() => undefined);
    },
    setSyncStatus(syncStatus: DemoState["syncStatus"]) {
      setState((current) => writeState({ ...current, syncStatus }));
    },
    startShift() {
      const startedAt = nowIso();
      setState((current) => writeState({
        ...current,
        shifts: current.shifts.map((shift) => shift.id === "shift-today" ? { ...shift, status: "gestartet", actualStart: shift.actualStart || startedAt } : shift),
        activities: [makeActivity("Einsatz gestartet", "success"), ...current.activities],
        auditLogs: [makeAudit("Einsatz gestartet", "shift-today", "Manuelle Objektauswahl in der Mitarbeiter-App"), ...current.auditLogs],
        offlineQueue: navigator.onLine ? current.offlineQueue : [queueItem("checkin", "shift-today", { shiftId: "shift-today", withoutQrReason: "Manuelle Objektauswahl", locationStatus: "not_requested" }), ...current.offlineQueue]
      }));
      if (navigator.onLine) {
        jsonRequest("/api/core/shifts/shift-today/check-in", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ withoutQrReason: "Manuelle Objektauswahl", locationStatus: "not_requested" }) })
          .catch((error) => setState((current) => writeState({ ...current, syncStatus: "Synchronisation fehlgeschlagen", offlineQueue: [queueItem("checkin", "shift-today", { shiftId: "shift-today", withoutQrReason: "Manuelle Objektauswahl", locationStatus: "not_requested", error: error.message }), ...current.offlineQueue] })));
      }
    },
    toggleTask(taskId: string) {
      const shiftId = "shift-today";
      setState((current) => {
        const currentIds = current.completedTaskIdsByShift?.[shiftId] || current.completedTaskIds;
        const done = currentIds.includes(taskId);
        const completed = !done;
        const task = checklist.tasks.find((item) => item.id === taskId);
        const nextIds = done ? currentIds.filter((id) => id !== taskId) : [...currentIds, taskId];
        if (navigator.onLine) {
          jsonRequest(`/api/core/shifts/shift-today/tasks/${encodeURIComponent(taskId)}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ completed, note: "Mobile Checkliste" }) })
            .catch((error) => setState((latest) => writeState({ ...latest, syncStatus: "Synchronisation fehlgeschlagen", offlineQueue: [queueItem("task", taskId, { shiftId: "shift-today", taskId, completed, note: "Mobile Checkliste", error: error.message }), ...latest.offlineQueue] })));
        }
        return writeState({
          ...current,
          completedTaskIds: shiftId === "shift-today" ? nextIds : current.completedTaskIds,
          completedTaskIdsByShift: { ...(current.completedTaskIdsByShift || { "shift-today": current.completedTaskIds }), [shiftId]: nextIds },
          activities: [makeActivity(`${task?.title || "Aufgabe"} ${done ? "wieder geöffnet" : "erledigt"}`, done ? "warning" : "success"), ...current.activities],
          auditLogs: [makeAudit(done ? "Aufgabe wieder geöffnet" : "Aufgabe abgehakt", taskId, task?.title || "Checklistenaufgabe"), ...current.auditLogs],
          offlineQueue: navigator.onLine ? current.offlineQueue : [queueItem("task", taskId, { shiftId: "shift-today", taskId, completed, note: "Mobile Checkliste" }), ...current.offlineQueue]
        });
      });
    },
    addPhoto(area: string, type: DemoPhoto["type"] = "after", patch: Partial<DemoPhoto> = {}) {
      setState((current) => {
        const photo: DemoPhoto = { id: patch.id || localId("photo"), shiftId: "shift-today", area, type, createdAt: nowIso(), visibleToCustomer: true, note: `${area} dokumentiert`, uploadMode: "demo", ...patch };
        const alreadyPersisted = patch.uploadMode === "local-public" || patch.uploadMode === "supabase-storage";
        const payload = { ...photo } as unknown as Record<string, unknown>;
        if (navigator.onLine && !alreadyPersisted) {
          jsonRequest("/api/pilot/photos", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(photo) })
            .catch((error) => setState((latest) => writeState({ ...latest, syncStatus: "Synchronisation fehlgeschlagen", offlineQueue: [queueItem("photo", photo.id, { ...payload, error: error.message }), ...latest.offlineQueue] })));
        }
        return writeState({
          ...current,
          photos: [photo, ...current.photos.filter((item) => item.id !== photo.id)],
          activities: [makeActivity(`Foto gespeichert: ${area}`, "success"), ...current.activities],
          auditLogs: [makeAudit("Foto gespeichert", photo.id, `${area} · ${type}`), ...current.auditLogs],
          offlineQueue: !navigator.onLine ? [queueItem("photo", photo.id, payload), ...current.offlineQueue] : current.offlineQueue
        });
      });
    },
    addDefect(input: { areaId: string; title: string; description: string; priority: DefectPriority; potentialExtraService?: boolean }) {
      setState((current) => {
        const defect: Defect = {
          id: localId("def"),
          shiftId: "shift-today",
          objectId: "obj-buero",
          areaId: input.areaId,
          title: input.title,
          description: input.description,
          priority: input.priority,
          status: "Neu",
          reportedBy: "u-employee",
          visibleToCustomer: true,
          potentialExtraService: input.potentialExtraService ?? true,
          createdAt: nowIso(),
          updatedAt: nowIso()
        };
        const payload = { ...defect } as unknown as Record<string, unknown>;
        if (navigator.onLine) {
          jsonRequest("/api/pilot/defects", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(defect) })
            .catch((error) => setState((latest) => writeState({ ...latest, syncStatus: "Synchronisation fehlgeschlagen", offlineQueue: [queueItem("defect", defect.id, { ...payload, error: error.message }), ...latest.offlineQueue] })));
        }
        return writeState({
          ...current,
          defects: [defect, ...current.defects.filter((item) => item.id !== defect.id)],
          activities: [makeActivity(`Mangel gemeldet: ${defect.title}`, defect.priority === "Hoch" ? "danger" : "warning"), ...current.activities],
          auditLogs: [makeAudit("Mangel erstellt", defect.id, `${defect.title} · Priorität ${defect.priority}`), ...current.auditLogs],
          offlineQueue: navigator.onLine ? current.offlineQueue : [queueItem("defect", defect.id, payload), ...current.offlineQueue]
        });
      });
    },
    saveSignature(input?: string | Partial<DemoState["signatures"][number]>, persisted = navigator.onLine) {
      setState((current) => {
        const imageUrl = typeof input === "string" ? input : input?.imageUrl;
        const signature = {
          id: typeof input === "object" ? input.id || localId("sig") : localId("sig"),
          shiftId: typeof input === "object" ? input.shiftId || "shift-today" : "shift-today",
          signedBy: typeof input === "object" ? input.signedBy || input.signerName || "Anna Kowalska" : "Anna Kowalska",
          signerName: typeof input === "object" ? input.signerName || input.signedBy || "Anna Kowalska" : "Anna Kowalska",
          signerRole: typeof input === "object" ? input.signerRole || "employee" : "employee",
          signatureMethod: typeof input === "object" ? input.signatureMethod || "drawn_on_device" : "drawn_on_device",
          createdAt: nowIso(),
          signedAt: typeof input === "object" ? input.signedAt || nowIso() : nowIso(),
          imageUrl,
          deviceLabel: typeof input === "object" ? input.deviceLabel : undefined,
          consentText: typeof input === "object" ? input.consentText : undefined,
          locationStatus: typeof input === "object" ? input.locationStatus || "not_requested" : "not_requested"
        };
        return writeState({
          ...current,
          signatures: [signature, ...current.signatures.filter((item) => item.shiftId !== signature.shiftId)],
          activities: [makeActivity("Unterschrift auf Gerät gespeichert", "success"), ...current.activities],
          auditLogs: [makeAudit("Vor-Ort-Unterschrift gespeichert", signature.shiftId, `${signature.signerName} hat auf diesem Gerät unterschrieben`), ...current.auditLogs],
          offlineQueue: persisted ? current.offlineQueue : [queueItem("signature", signature.id, { ...signature } as unknown as Record<string, unknown>), ...current.offlineQueue]
        });
      });
    },
    completeShift(queueOffline = false) {
      setState((current) => {
        const reportSummary = "Einsatz Büro Müller GmbH abgeschlossen: Pflichtaufgaben, Fotodokumentation und Mängel wurden zur internen Freigabe vorbereitet.";
        return writeState({
          ...current,
          shifts: current.shifts.map((shift) => shift.id === "shift-today" ? { ...shift, status: "wartet_auf_freigabe", progress: 100, actualEnd: nowIso() } : shift),
          reports: current.reports.map((report) => report.shiftId === "shift-today" ? { ...report, status: "wartet auf Freigabe", summary: reportSummary, createdAt: nowIso() } : report),
          activities: [makeActivity(queueOffline ? "Abschluss wird synchronisiert" : "Bericht wartet auf interne Freigabe", queueOffline ? "warning" : "info"), makeActivity("Einsatz abgeschlossen", "success"), ...current.activities],
          auditLogs: [makeAudit("Einsatz abgeschlossen", "shift-today", queueOffline ? "Offline vorgemerkt" : "Serverseitig bestätigt"), ...current.auditLogs],
          offlineQueue: queueOffline ? [queueItem("checkout", "shift-today", { shiftId: "shift-today", force: false }), ...current.offlineQueue] : current.offlineQueue
        });
      });
    },
    approveReport() {
      const approvedAt = nowIso();
      jsonRequest("/api/pilot/reports", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: "report-shift-today", patch: { status: "freigegeben", approvedAt } }) }).catch(() => undefined);
      setState((current) => writeState({
        ...current,
        shifts: current.shifts.map((shift) => shift.id === "shift-today" ? { ...shift, status: "abgeschlossen", progress: 100 } : shift),
        reports: current.reports.map((report) => report.shiftId === "shift-today" ? { ...report, status: "freigegeben", approvedAt } : report),
        activities: [makeActivity("Bericht für Auftraggeber freigegeben", "success"), ...current.activities],
        auditLogs: [makeAudit("Bericht freigegeben", "report-shift-today", "Objektleiter hat Bericht und Fotos freigegeben", "Nina Sauber"), ...current.auditLogs]
      }));
    },
    rateShift(rating: number, comment: string) {
      setState((current) => {
        const entry = { shiftId: "shift-today", rating, comment, createdAt: nowIso() };
        jsonRequest("/api/pilot/ratings", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(entry) }).catch(() => undefined);
        return writeState({
          ...current,
          ratings: [entry, ...current.ratings.filter((item) => item.shiftId !== "shift-today")],
          activities: [makeActivity(`Kunde hat Einsatz mit ${rating}/5 bewertet`, rating >= 4 ? "success" : "warning"), ...current.activities],
          auditLogs: [makeAudit("Auftraggeberbewertung gespeichert", "shift-today", `Interne Bewertung ${rating}/5`, "Mara Müller"), ...current.auditLogs]
        });
      });
    },
    async syncQueue() {
      const current = readState();
      if (!current.offlineQueue.length) {
        setState((latest) => writeState({ ...latest, syncStatus: "online" }));
        return;
      }
      setState((latest) => writeState({ ...latest, syncStatus: "wird synchronisiert", offlineQueue: latest.offlineQueue.map((item) => ({ ...item, status: "syncing", lastError: undefined })) }));
      try {
        const response = await fetch("/api/sync/queue", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ queue: current.offlineQueue }) });
        const payload = await response.json().catch(() => ({}));
        const synced = new Set<string>(Array.isArray(payload.syncedIds) ? payload.syncedIds : []);
        const failures = new Map<string, string>(Array.isArray(payload.failed) ? payload.failed.map((item: { id: string; message: string }) => [item.id, item.message]) : []);
        setState((latest) => {
          const remaining = latest.offlineQueue.filter((item) => !synced.has(item.id)).map((item) => ({ ...item, status: "failed" as const, lastError: failures.get(item.id) || "Synchronisation nicht bestätigt" }));
          return writeState({
            ...latest,
            syncStatus: remaining.length ? "Synchronisation fehlgeschlagen" : "online",
            offlineQueue: remaining,
            activities: [makeActivity(remaining.length ? `${synced.size} synchronisiert, ${remaining.length} offen` : "Offline-Queue synchronisiert", remaining.length ? "warning" : "success"), ...latest.activities],
            auditLogs: [makeAudit("Synchronisation verarbeitet", "offline_queue", `${synced.size} bestätigt, ${remaining.length} offen`), ...latest.auditLogs]
          });
        });
      } catch (error) {
        setState((latest) => writeState({ ...latest, syncStatus: "Synchronisation fehlgeschlagen", offlineQueue: latest.offlineQueue.map((item) => ({ ...item, status: "failed", lastError: error instanceof Error ? error.message : "API nicht erreichbar" })) }));
      }
    }
  }), []);

  return { state, ...actions };
}

export function getShiftObject(shiftId = "shift-today") {
  const shift = seedShifts.find((item) => item.id === shiftId);
  if (!shift) return { shift: null, object: null };
  const object = serviceObjects.find((item) => item.id === shift.objectId) || null;
  return { shift, object };
}

export { createInitialDemoState } from "./demo-state-shared";
export type { DemoPhoto, DemoState } from "./demo-state-shared";
