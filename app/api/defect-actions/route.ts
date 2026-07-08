import { NextResponse } from "next/server";
import { appendJsonItem, readJsonFile, updateJsonItem } from "@/lib/server-store";
import { readPilotState, updatePilotDefect } from "@/lib/pilot-store";
import type { DefectStatus } from "@/lib/types";

type DefectActionRecord = {
  id: string;
  defectId: string;
  type: "assign" | "customer_message" | "resolution_photo" | "extra_service" | "status_change";
  label: string;
  status: "open" | "done";
  assignedTo?: string;
  dueAt?: string;
  note?: string;
  createdAt: string;
};

export async function GET() {
  return NextResponse.json({ ok: true, actions: await readJsonFile<DefectActionRecord[]>("defect-actions.json", []) });
}

export async function POST(request: Request) {
  const input = await request.json().catch(() => ({}));
  const state = await readPilotState();
  const defect = state.defects.find((item) => item.id === input.defectId) || state.defects[0];
  if (!defect) return NextResponse.json({ ok: false, message: "Kein Mangel vorhanden." }, { status: 404 });
  const record: DefectActionRecord = {
    id: String(input.id || `defect-action-${Date.now()}`),
    defectId: defect.id,
    type: input.type || "assign",
    label: input.label || "Maßnahme zuweisen",
    status: "open",
    assignedTo: input.assignedTo || "Objektleitung",
    dueAt: input.dueAt || new Date(Date.now() + 48 * 3600_000).toISOString(),
    note: input.note || `Maßnahme zu ${defect.title}`,
    createdAt: new Date().toISOString()
  };
  await appendJsonItem("defect-actions.json", record, []);
  if (input.nextStatus) await updatePilotDefect(defect.id, { status: input.nextStatus as DefectStatus, updatedAt: new Date().toISOString() });
  return NextResponse.json({ ok: true, action: record });
}

export async function PATCH(request: Request) {
  const { id, patch } = await request.json().catch(() => ({}));
  if (!id) return NextResponse.json({ ok: false, message: "ID fehlt." }, { status: 400 });
  const item = await updateJsonItem<DefectActionRecord>("defect-actions.json", String(id), patch || {}, []);
  return item ? NextResponse.json({ ok: true, action: item }) : NextResponse.json({ ok: false, message: "Nicht gefunden." }, { status: 404 });
}
