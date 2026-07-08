export type OfflineQueueItem = {
  id: string;
  entity: "task" | "photo" | "defect" | "voice_note" | "checkin" | "checkout";
  operation: "create" | "update" | "upload";
  payload: unknown;
  status: "pending" | "syncing" | "failed" | "synced";
  createdAt: string;
};

export const offlineMessages = {
  online: "Online",
  offline: "Offline – Daten werden lokal gespeichert",
  syncing: "Wird synchronisiert",
  failed: "Synchronisation fehlgeschlagen"
};

export function enqueueOfflineAction(entity: OfflineQueueItem["entity"], operation: OfflineQueueItem["operation"], payload: unknown): OfflineQueueItem {
  return {
    id: `queue_${Date.now()}`,
    entity,
    operation,
    payload,
    status: "pending",
    createdAt: new Date().toISOString()
  };
}
