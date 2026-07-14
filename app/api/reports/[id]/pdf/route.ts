import { NextResponse } from "next/server";
import { getCompletedTaskIds } from "@/lib/demo-state-shared";
import { checklist, serviceObjects } from "@/lib/demo-data";
import { readPilotState } from "@/lib/pilot-store";
import { createSimplePdf } from "@/lib/simple-pdf";
import { canAccessReport, requireApiSession } from "@/lib/api-security";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiSession();
  if (!auth.ok) return auth.response;
  const { id } = await params;
  const state = await readPilotState(auth.session);
  const report = state.reports.find((item) => item.id === id || item.shiftId === id);
  if (!report || !canAccessReport(auth.session, report, state.shifts)) return NextResponse.json({ ok: false, message: "Bericht nicht gefunden oder nicht freigegeben." }, { status: 404 });
  const shift = state.shifts.find((item) => item.id === report.shiftId);
  const object = shift ? serviceObjects.find((item) => item.id === shift.objectId) : null;
  if (!shift || !object) return NextResponse.json({ ok: false, message: "Berichtsdaten unvollständig." }, { status: 422 });
  const defects = state.defects.filter((item) => item.shiftId === shift.id && (!["customer", "property_manager"].includes(auth.session.role) || item.visibleToCustomer));
  const photos = state.photos.filter((item) => item.shiftId === shift.id && (!["customer", "property_manager"].includes(auth.session.role) || item.visibleToCustomer));
  const lines = [
    "CleanCheck Leistungsnachweis",
    `Bericht-ID: ${report.id}`,
    `Status: ${report.status}`,
    `Objekt: ${object.name}`,
    `Adresse: ${object.address}`,
    `Einsatz: ${shift.scheduledStart} - ${shift.scheduledEnd}`,
    `Check-in: ${shift.actualStart || "offen"}`,
    `Check-out: ${shift.actualEnd || "offen"}`,
    `Fortschritt: ${shift.progress}%`,
    `Checkliste: ${getCompletedTaskIds(state, report.shiftId).length}/${checklist.tasks.length} erledigt`,
    `Fotos: ${photos.length}`,
    `Mängel: ${defects.length}`,
    `Signatur: ${state.signatures.some((item) => item.shiftId === shift.id) ? "gespeichert" : "nicht hinterlegt"}`,
    "",
    "Zusammenfassung:",
    report.summary || "Bericht wird aus Einsatzdaten erzeugt.",
    "",
    "Aufgaben:",
    ...checklist.tasks.map((task) => `${getCompletedTaskIds(state, report.shiftId).includes(task.id) ? "[x]" : "[ ]"} ${task.title}`),
    "",
    "Mängel:",
    ...(defects.length ? defects.map((defect) => `${defect.priority}: ${defect.title} - ${defect.description}`) : ["Keine sichtbaren Mängel dokumentiert."])
  ];
  const pdf = createSimplePdf(lines);
  const safeId = report.id.replace(/[^a-zA-Z0-9_.-]/g, "_");
  return new NextResponse(pdf, { headers: { "content-type": "application/pdf", "content-disposition": `attachment; filename="${safeId}.pdf"`, "cache-control": "private, no-store", "x-content-type-options": "nosniff" } });
}
