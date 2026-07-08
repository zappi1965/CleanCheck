import { NextResponse } from "next/server";
import { checklist, serviceObjects } from "@/lib/demo-data";
import { readPilotState } from "@/lib/pilot-store";
import { createSimplePdf } from "@/lib/simple-pdf";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const state = await readPilotState();
  const report = state.reports.find((item) => item.id === id || item.shiftId === id) || state.reports[0];
  const shift = state.shifts.find((item) => item.id === report?.shiftId) || state.shifts[0];
  const object = serviceObjects.find((item) => item.id === shift.objectId) || serviceObjects[0];
  const defects = state.defects.filter((item) => item.shiftId === shift.id);
  const lines = [
    "CleanCheck Leistungsnachweis",
    `Bericht-ID: ${report?.id || id}`,
    `Status: ${report?.status || "Entwurf"}`,
    `Objekt: ${object.name}`,
    `Adresse: ${object.address}`,
    "Reinigungsfirma: SauberNord GmbH",
    "Auftraggeber: Buero Mueller GmbH",
    `Einsatz: ${shift.scheduledStart} - ${shift.scheduledEnd}`,
    `Check-in: ${shift.actualStart || "offen"}`,
    `Check-out: ${shift.actualEnd || "offen"}`,
    `Fortschritt: ${shift.progress}%`,
    `Checkliste: ${state.completedTaskIds.length}/${checklist.tasks.length} erledigt`,
    `Fotos: ${state.photos.filter((item) => item.shiftId === shift.id).length}`,
    `Maengel: ${defects.length}`,
    `Signatur: ${state.signatures.some((item) => item.shiftId === shift.id) ? "gespeichert" : "nicht hinterlegt"}`,
    "",
    "Zusammenfassung:",
    report?.summary || "Bericht wird aus Einsatzdaten erzeugt.",
    "",
    "Aufgaben:",
    ...checklist.tasks.map((task) => `${state.completedTaskIds.includes(task.id) ? "[x]" : "[ ]"} ${task.title}`),
    "",
    "Maengel:",
    ...(defects.length ? defects.map((defect) => `${defect.priority}: ${defect.title} - ${defect.description}`) : ["Keine offenen Maengel dokumentiert."])
  ];
  const pdf = createSimplePdf(lines);
  return new NextResponse(pdf, {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `attachment; filename="${report?.id || id}.pdf"`
    }
  });
}
