import { checklist, serviceObjects } from "./demo-data";
import { getCompletedTaskIds, type DemoState } from "./demo-state-shared";

function esc(value: string) {
  return value.replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[char] || char));
}

export function createReportHtmlFromState(state: DemoState, reportId: string) {
  const report = state.reports.find((item) => item.id === reportId || item.shiftId === reportId);
  const shift = report ? state.shifts.find((item) => item.id === report.shiftId) : undefined;
  const object = shift ? serviceObjects.find((item) => item.id === shift.objectId) : undefined;
  if (!report || !shift || !object) return null;
  const photos = state.photos.filter((item) => item.shiftId === shift.id && item.visibleToCustomer);
  const defects = state.defects.filter((item) => item.shiftId === shift.id && item.visibleToCustomer);
  const signature = state.signatures.find((item) => item.shiftId === shift.id);
  const completed = new Set(getCompletedTaskIds(state, report.shiftId));
  const completedCount = checklist.tasks.filter((task) => completed.has(task.id)).length;
  const quality = Math.round(((completedCount / checklist.tasks.length) * 70) + (photos.length ? 15 : 0) + (signature ? 15 : 0));

  return `<!doctype html><html lang="de"><head><meta charset="utf-8"/><title>${esc(report.id)}</title>
  <style>
  body{font-family:Inter,Arial,sans-serif;background:#f8fafc;color:#0f172a;margin:0;padding:32px}.sheet{max-width:920px;margin:auto;background:white;border:1px solid #e2e8f0;border-radius:28px;box-shadow:0 24px 70px rgba(15,23,42,.08);padding:34px}.top{display:flex;justify-content:space-between;gap:24px;border-bottom:1px solid #e2e8f0;padding-bottom:22px}.brand{color:#0284c7;font-weight:800;letter-spacing:.02em}.title{font-size:30px;line-height:1.1;margin:8px 0}.muted{color:#64748b}.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:24px 0}.card{background:#f8fafc;border:1px solid #e2e8f0;border-radius:18px;padding:16px}.value{font-size:22px;font-weight:800;margin-top:4px}.section{margin-top:26px}.tasks{display:grid;grid-template-columns:1fr 1fr;gap:10px}.task{border:1px solid #e2e8f0;border-radius:14px;padding:12px}.ok{color:#059669;font-weight:700}.warn{color:#d97706;font-weight:700}.defect{border-left:4px solid #f97316;background:#fff7ed}.photos{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.photo{height:88px;border-radius:16px;background:linear-gradient(135deg,#e0f2fe,#ccfbf1);display:flex;align-items:center;justify-content:center;color:#0369a1;font-weight:700}.signaturebox{border:1px dashed #94a3b8;border-radius:18px;padding:16px;background:#f8fafc}.signatureimg{max-width:320px;max-height:120px;border-radius:12px;background:white;border:1px solid #e2e8f0}.footer{font-size:12px;color:#64748b;margin-top:28px;border-top:1px solid #e2e8f0;padding-top:18px}
  </style></head><body><article class="sheet"><header class="top"><div><div class="brand">CleanCheck Leistungsnachweis</div><h1 class="title">${esc(object.name)}</h1><p class="muted">${esc(object.address)}</p></div><div class="muted" style="text-align:right">Bericht-ID<br/><strong>${esc(report.id)}</strong><br/><br/>Status<br/><strong>${esc(report.status)}</strong></div></header>
  <section class="grid"><div class="card"><small>Fortschritt</small><div class="value">${shift.progress}%</div></div><div class="card"><small>Checkliste</small><div class="value">${completedCount}/${checklist.tasks.length}</div></div><div class="card"><small>Fotos</small><div class="value">${photos.length}</div></div><div class="card"><small>Qualität</small><div class="value">${Math.min(100, quality)}%</div></div></section>
  <section class="section"><h2>Zusammenfassung</h2><p>${esc(report.summary || "Der Einsatz wurde dokumentiert und zur Freigabe vorbereitet.")}</p></section>
  <section class="section"><h2>Aufgaben</h2><div class="tasks">${checklist.tasks.map((task) => `<div class="task"><span class="${completed.has(task.id) ? "ok" : "warn"}">${completed.has(task.id) ? "✓ erledigt" : "offen"}</span><br/>${esc(task.title)}<br/><small class="muted">${esc(task.frequency)} · ${task.required ? "Pflicht" : "optional"}</small></div>`).join("")}</div></section>
  <section class="section"><h2>Fotodokumentation</h2><div class="photos">${photos.length ? photos.slice(0, 6).map((photo) => `<div class="photo">${esc(photo.area)}<br/>${esc(photo.type)}</div>`).join("") : `<div class="photo">Keine freigegebenen Fotos</div>`}</div></section>
  <section class="section"><h2>Mängel / Abweichungen</h2>${defects.length ? defects.map((defect) => `<div class="card defect"><strong>${esc(defect.title)}</strong> · ${esc(defect.priority)}<br/><span class="muted">${esc(defect.description)}</span></div>`).join("") : "<p>Keine sichtbaren Mängel dokumentiert.</p>"}</section>
  <section class="section"><h2>Vor-Ort-Unterschrift</h2>${signature ? `<div class="signaturebox"><p><strong>${esc(signature.signerName || signature.signedBy)}</strong> · ${esc(signature.signerRole || "employee")}<br/><span class="muted">Methode: ${esc(signature.signatureMethod === "drawn_on_device" ? "auf Gerät unterschrieben" : "digital bestätigt")} · ${esc(signature.signedAt || signature.createdAt)}</span></p>${signature.imageUrl ? `<img class="signatureimg" src="${esc(signature.imageUrl)}" alt="Unterschrift"/>` : ""}<p class="muted">${esc(signature.consentText || "Bestätigung auf diesem Gerät gespeichert.")}</p></div>` : "<p>Keine Signatur hinterlegt.</p>"}</section>
  <p class="footer">GPS wird nur beim Check-in/Check-out genutzt. Interne Notizen und Auftraggeberbewertungen werden nicht für Reinigungskräfte sichtbar gemacht. Dieser Bericht ist ein Snapshot des Freigabestands.</p></article></body></html>`;
}
