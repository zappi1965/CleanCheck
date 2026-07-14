import { checklist, serviceObjects } from "./demo-data";
import { validateShiftCompletion } from "./proof-rules";
import { getCompletedTaskIds, type DemoState } from "./demo-state-shared";

export type ReportSnapshot = {
  id: string;
  shiftId: string;
  reportId: string;
  createdAt: string;
  immutable: true;
  summary: string;
  payload: {
    object: { id: string; name: string; address: string } | null;
    tasks: Array<{ id: string; title: string; completed: boolean }>;
    photos: Array<{ id: string; area: string; type: string; visibleToCustomer: boolean; url?: string }>;
    defects: Array<{ id: string; title: string; priority: string; status: string; visibleToCustomer: boolean }>;
    signatures: Array<{ signedBy: string; signerName?: string; signerRole?: string; signatureMethod?: string; signedAt?: string; imageUrl?: string }>;
    qualityScore: number;
    validationSummary: string;
  };
};

export function createReportSnapshot(state: DemoState, shiftId = "shift-today"): ReportSnapshot {
  const shift = state.shifts.find((item) => item.id === shiftId);
  const object = shift ? serviceObjects.find((item) => item.id === shift.objectId) : null;
  const validation = validateShiftCompletion(state, shiftId, { strictMode: false });
  const completedTaskIds = getCompletedTaskIds(state, shiftId);
  const photos = state.photos.filter((photo) => photo.shiftId === shiftId);
  const defects = state.defects.filter((defect) => defect.shiftId === shiftId);
  return {
    id: `snapshot-${shiftId}-${Date.now()}`,
    shiftId,
    reportId: state.reports.find((report) => report.shiftId === shiftId)?.id || `report-${shiftId}`,
    createdAt: new Date().toISOString(),
    immutable: true,
    summary: `Snapshot für ${object?.name || "Objekt"}: ${completedTaskIds.length}/${checklist.tasks.length} Aufgaben, ${photos.length} Fotos, ${defects.length} Mängel, Nachweis-Score ${validation.score}%.`,
    payload: {
      object: object ? { id: object.id, name: object.name, address: object.address } : null,
      tasks: checklist.tasks.map((task) => ({ id: task.id, title: task.title, completed: completedTaskIds.includes(task.id) })),
      photos: photos.map((photo) => ({ id: photo.id, area: photo.area, type: photo.type, visibleToCustomer: photo.visibleToCustomer, url: photo.url })),
      defects: defects.map((defect) => ({ id: defect.id, title: defect.title, priority: defect.priority, status: defect.status, visibleToCustomer: defect.visibleToCustomer })),
      signatures: state.signatures.filter((signature) => signature.shiftId === shiftId).map((signature) => ({ signedBy: signature.signedBy, signerName: signature.signerName, signerRole: signature.signerRole, signatureMethod: signature.signatureMethod, signedAt: signature.signedAt || signature.createdAt, imageUrl: signature.imageUrl })),
      qualityScore: validation.score,
      validationSummary: validation.summary
    }
  };
}
