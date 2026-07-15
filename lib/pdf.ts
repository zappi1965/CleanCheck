import { activities, checklist, defects, serviceObjects, shifts } from "./demo-data";

export function generateReportHtml(shiftId: string) {
  const shift = shifts.find((item) => item.id === shiftId);
  if (!shift) throw new Error("Einsatz nicht gefunden.");
  const object = serviceObjects.find((item) => item.id === shift.objectId);
  if (!object) throw new Error("Objekt nicht gefunden.");
  const objectDefects = defects.filter((item) => item.shiftId === shift.id);
  return `
    <article style="font-family: Inter, Arial, sans-serif; padding: 32px; color: #0f172a;">
      <header style="display:flex; justify-content:space-between; align-items:flex-start; border-bottom: 1px solid #e2e8f0; padding-bottom:20px;">
        <div>
          <p style="color:#0ea5e9; font-weight:700; margin:0 0 6px;">CleanCheck Bericht</p>
          <h1 style="font-size:28px; margin:0;">Leistungsnachweis ${object.name}</h1>
          <p style="margin:8px 0 0; color:#64748b;">${object.address}</p>
        </div>
        <div style="text-align:right; font-size:12px; color:#64748b;">Bericht-ID<br/><strong>${shift.id.toUpperCase()}</strong></div>
      </header>
      <section style="display:grid; grid-template-columns: repeat(4, 1fr); gap:12px; margin:24px 0;">
        <div style="background:#f8fafc; border-radius:16px; padding:14px;"><small>Status</small><br/><strong>${shift.status}</strong></div>
        <div style="background:#f8fafc; border-radius:16px; padding:14px;"><small>Fortschritt</small><br/><strong>${shift.progress}%</strong></div>
        <div style="background:#f8fafc; border-radius:16px; padding:14px;"><small>GPS</small><br/><strong>${shift.requiresGps ? "Check-in/Check-out" : "nicht erforderlich"}</strong></div>
        <div style="background:#f8fafc; border-radius:16px; padding:14px;"><small>Freigabe</small><br/><strong>wartet intern</strong></div>
      </section>
      <h2>Erledigte Aufgaben</h2>
      <ul>${checklist.tasks.map((task) => `<li>${task.title} – ${task.required ? "Pflicht" : "optional"}</li>`).join("")}</ul>
      <h2>Aktivitäten</h2>
      <ul>${activities.map((activity) => `<li>${activity.timestamp} – ${activity.label}</li>`).join("")}</ul>
      <h2>Mängel</h2>
      ${objectDefects.length ? `<ul>${objectDefects.map((defect) => `<li><strong>${defect.title}</strong> (${defect.priority}) – ${defect.description}</li>`).join("")}</ul>` : "<p>Keine Mängel gemeldet.</p>"}
      <p style="margin-top:32px; font-size:12px; color:#64748b;">KI-Zusammenfassungen sind Assistenztexte und müssen vor Versand geprüft werden. GPS wird nicht dauerhaft erfasst.</p>
    </article>`;
}
