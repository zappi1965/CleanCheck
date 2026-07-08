"use client";

import { useEffect, useMemo, useState } from "react";
import { areas, checklist, serviceObjects, shifts as seedShifts } from "./demo-data";
import type { Defect } from "./types";
import { createInitialDemoState, makeActivity, makeAudit, normalizeDemoState, nowIso, type DemoPhoto, type DemoState, type DefectPriority } from "./demo-state-shared";

const STORAGE_KEY = "cleancheck_demo_state_v3";

function readState(): DemoState {
  if (typeof window === "undefined") return createInitialDemoState();
  const stored = window.localStorage.getItem(STORAGE_KEY) || window.localStorage.getItem("cleancheck_demo_state_v2");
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
    fetch("/api/demo-state", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(next)
    }).catch(() => undefined);
  }
  return next;
}

export function useDemoState() {
  const [state, setState] = useState<DemoState>(() => createInitialDemoState());

  useEffect(() => {
    const local = readState();
    setState(local);
    fetch("/api/demo-state", { cache: "no-store" })
      .then((response) => response.json())
      .then((serverState) => {
        if (serverState?.shifts && serverState?.completedTaskIds) {
          const normalized = normalizeDemoState(serverState as DemoState);
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
          setState(normalized);
        }
      })
      .catch(() => undefined);
    const listener = () => setState(readState());
    window.addEventListener("storage", listener);
    window.addEventListener("cleancheck-demo-state", listener as EventListener);
    return () => {
      window.removeEventListener("storage", listener);
      window.removeEventListener("cleancheck-demo-state", listener as EventListener);
    };
  }, []);

  const actions = useMemo(() => ({
    resetDemo() {
      const next = createInitialDemoState();
      writeState(next);
      setState(next);
    },
    setSyncStatus(syncStatus: DemoState["syncStatus"]) {
      setState((current) => writeState({ ...current, syncStatus }));
    },
    startShift() {
      setState((current) => writeState({
        ...current,
        shifts: current.shifts.map((shift) => shift.id === "shift-today" ? { ...shift, status: "gestartet", actualStart: shift.actualStart || nowIso() } : shift),
        activities: [makeActivity("QR-Code erkannt · Einsatz gestartet", "success"), ...current.activities],
        auditLogs: [makeAudit("Einsatz gestartet", "shift-today", "Mitarbeiter hat den Demo-QR am Objekt bestätigt"), ...current.auditLogs]
      }));
    },
    toggleTask(taskId: string) {
      setState((current) => {
        const done = current.completedTaskIds.includes(taskId);
        const task = checklist.tasks.find((item) => item.id === taskId);
        const nextIds = done ? current.completedTaskIds.filter((id) => id !== taskId) : [...current.completedTaskIds, taskId];
        return writeState({
          ...current,
          completedTaskIds: nextIds,
          activities: [makeActivity(`${task?.title || "Aufgabe"} ${done ? "wieder geöffnet" : "erledigt"}`, done ? "warning" : "success"), ...current.activities],
          auditLogs: [makeAudit(done ? "Aufgabe wieder geöffnet" : "Aufgabe abgehakt", taskId, task?.title || "Checklistenaufgabe"), ...current.auditLogs],
          offlineQueue: navigator.onLine ? current.offlineQueue : [{ id: `queue-${Date.now()}`, type: "task", entityId: taskId, status: "pending", createdAt: nowIso() }, ...current.offlineQueue]
        });
      });
    },
    addPhoto(area: string, type: DemoPhoto["type"] = "after", patch: Partial<DemoPhoto> = {}) {
      setState((current) => {
        const photo: DemoPhoto = { id: `photo-${Date.now()}`, shiftId: "shift-today", area, type, createdAt: nowIso(), visibleToCustomer: true, note: `${area} dokumentiert`, uploadMode: "demo", ...patch };
        return writeState({
          ...current,
          photos: [photo, ...current.photos],
          activities: [makeActivity(`Foto hochgeladen: ${area}`, "success"), ...current.activities],
          auditLogs: [makeAudit("Foto hochgeladen", photo.id, `${area} · ${type}`), ...current.auditLogs],
          offlineQueue: patch.uploadMode === "local-public" || patch.uploadMode === "supabase-storage" ? current.offlineQueue : [{ id: `queue-${Date.now()}`, type: "photo", entityId: photo.id, status: navigator.onLine ? "syncing" : "pending", createdAt: nowIso() }, ...current.offlineQueue]
        });
      });
    },
    addDefect(input: { areaId: string; title: string; description: string; priority: DefectPriority; potentialExtraService?: boolean }) {
      setState((current) => {
        const defect: Defect = {
          id: `def-${Date.now()}`,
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
        if (navigator.onLine) {
          fetch("/api/pilot/defects", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(defect) }).catch(() => undefined);
          fetch("/api/notifications/send", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ channel: "in_app", event: "defect_created", recipient: "objektleitung@saubernord.demo", subject: `Mangel gemeldet: ${defect.title}`, message: defect.description }) }).catch(() => undefined);
        }
        return writeState({
          ...current,
          defects: [defect, ...current.defects.filter((item) => item.id !== defect.id)],
          activities: [makeActivity(`Mangel gemeldet: ${defect.title}`, defect.priority === "Hoch" ? "danger" : "warning"), ...current.activities],
          auditLogs: [makeAudit("Mangel erstellt", defect.id, `${defect.title} · Priorität ${defect.priority}`), ...current.auditLogs],
          offlineQueue: navigator.onLine ? current.offlineQueue : [{ id: `queue-${Date.now()}`, type: "defect", entityId: defect.id, status: "pending", createdAt: nowIso() }, ...current.offlineQueue]
        });
      });
    },
    saveSignature(input?: string | Partial<DemoState["signatures"][number]>) {
      setState((current) => {
        const imageUrl = typeof input === "string" ? input : input?.imageUrl;
        const signature = {
          id: typeof input === "object" ? input.id || `sig-${Date.now()}` : `sig-${Date.now()}`,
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
          offlineQueue: navigator.onLine ? current.offlineQueue : [{ id: `queue-${Date.now()}`, type: "signature", entityId: signature.id, status: "pending", createdAt: nowIso() }, ...current.offlineQueue]
        });
      });
    },
    completeShift() {
      fetch("/api/pilot/complete", { method: "POST" }).catch(() => undefined);
      setState((current) => {
        const allTasks = checklist.tasks.map((task) => task.id);
        const reportSummary = "Einsatz Büro Müller GmbH abgeschlossen: alle Pflichtaufgaben erledigt, Fotodokumentation vorhanden, Mängel dokumentiert und Bericht zur internen Freigabe vorbereitet.";
        return writeState({
          ...current,
          completedTaskIds: allTasks,
          shifts: current.shifts.map((shift) => shift.id === "shift-today" ? { ...shift, status: "wartet_auf_freigabe", progress: 100, actualEnd: nowIso() } : shift),
          reports: current.reports.map((report) => report.shiftId === "shift-today" ? { ...report, status: "wartet auf Freigabe", summary: reportSummary, createdAt: nowIso() } : report),
          activities: [makeActivity("Bericht wartet auf interne Freigabe", "info"), makeActivity("Einsatz abgeschlossen", "success"), makeActivity("Reinigungs-Checkliste abgeschlossen", "success"), ...current.activities],
          auditLogs: [makeAudit("Bericht erstellt", "report-shift-today", "Bericht zur internen Freigabe erzeugt"), makeAudit("Einsatz abgeschlossen", "shift-today", "Check-out, Pflichtfotos und Checkliste abgeschlossen"), ...current.auditLogs],
          offlineQueue: navigator.onLine ? current.offlineQueue : [{ id: `queue-${Date.now()}`, type: "checkout", entityId: "shift-today", status: "pending", createdAt: nowIso() }, ...current.offlineQueue]
        });
      });
    },
    approveReport() {
      const approvedAt = nowIso();
      fetch("/api/pilot/reports", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: "report-shift-today", patch: { status: "freigegeben", approvedAt } }) }).catch(() => undefined);
      fetch("/api/notifications/send", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ channel: "email", event: "report_released", recipient: "mara@mueller.demo", subject: "CleanCheck Bericht freigegeben", message: "Der Leistungsnachweis für Büro Müller GmbH ist freigegeben und kann heruntergeladen werden." }) }).catch(() => undefined);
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
        fetch("/api/pilot/ratings", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(entry) }).catch(() => undefined);
        return writeState({
          ...current,
          ratings: [entry, ...current.ratings.filter((item) => item.shiftId !== "shift-today")],
          activities: [makeActivity(`Kunde hat Einsatz mit ${rating}/5 bewertet`, rating >= 4 ? "success" : "warning"), ...current.activities],
          auditLogs: [makeAudit("Auftraggeberbewertung gespeichert", "shift-today", `Interne Bewertung ${rating}/5`, "Mara Müller"), ...current.auditLogs]
        });
      });
    },
    async syncQueue() {
      setState((current) => writeState({ ...current, syncStatus: "wird synchronisiert", offlineQueue: current.offlineQueue.map((item) => ({ ...item, status: "syncing" })) }));
      try {
        const current = readState();
        const response = await fetch("/api/sync/queue", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ queue: current.offlineQueue, state: current }) });
        if (!response.ok) throw new Error("sync failed");
        setState((latest) => writeState({ ...latest, syncStatus: "online", offlineQueue: [], activities: [makeActivity("Offline-Queue synchronisiert", "success"), ...latest.activities], auditLogs: [makeAudit("Synchronisation abgeschlossen", "offline_queue", `${latest.offlineQueue.length} lokale Aktionen verarbeitet`), ...latest.auditLogs] }));
      } catch {
        setState((latest) => writeState({ ...latest, syncStatus: "Synchronisation fehlgeschlagen", offlineQueue: latest.offlineQueue.map((item) => ({ ...item, status: "failed", lastError: "API nicht erreichbar" })) }));
      }
    }
  }), []);

  return { state, ...actions };
}

export function getShiftObject(shiftId = "shift-today") {
  const shift = seedShifts.find((item) => item.id === shiftId) || seedShifts[0];
  const object = serviceObjects.find((item) => item.id === shift.objectId) || serviceObjects[0];
  return { shift, object };
}

export { createInitialDemoState } from "./demo-state-shared";
export type { DemoPhoto, DemoState } from "./demo-state-shared";
