import { NextResponse } from "next/server";
import { appendJsonItem, readJsonFile, updateJsonItem } from "@/lib/server-store";
import { readPilotState, updatePilotDefect } from "@/lib/pilot-store";
import type { DefectStatus } from "@/lib/types";
import { canAccessDefect, requireApiRole } from "@/lib/api-security";

const actionTypes = ["assign", "customer_message", "resolution_photo", "extra_service", "status_change"] as const;
const nextStatuses: DefectStatus[] = ["Neu", "Gesehen", "In Bearbeitung", "Rückfrage", "Erledigt", "Abgelehnt"];

type DefectActionRecord = {
  id: string; organizationId: string; createdBy: string; defectId: string;
  type: typeof actionTypes[number]; label: string; status: "open" | "done";
  assignedTo?: string; dueAt?: string; note?: string; createdAt: string;
};

export async function GET() {
  const auth = await requireApiRole(["service_admin", "team_lead", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const actions = await readJsonFile<DefectActionRecord[]>("defect-actions.json", []);
  return NextResponse.json({ ok: true, actions: auth.session.role === "platform_admin" ? actions : actions.filter((item) => item.organizationId === auth.session.organizationId) });
}

export async function POST(request: Request) {
  const auth = await requireApiRole(["service_admin", "team_lead", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const input = await request.json().catch(() => ({})) as Record<string, unknown>;
  const state = await readPilotState(auth.session);
  const defect = state.defects.find((item) => item.id === String(input.defectId || ""));
  if (!defect) return NextResponse.json({ ok: false, message: "Mangel nicht gefunden." }, { status: 404 });
  if (!canAccessDefect(auth.session, defect)) return NextResponse.json({ ok: false, message: "Kein Zugriff auf diesen Mangel." }, { status: 403 });
  const type = actionTypes.includes(input.type as typeof actionTypes[number]) ? input.type as typeof actionTypes[number] : "assign";
  const nextStatus = nextStatuses.includes(input.nextStatus as DefectStatus) ? input.nextStatus as DefectStatus : undefined;
  const record: DefectActionRecord = {
    id: `defect-action-${crypto.randomUUID()}`,
    organizationId: auth.session.organizationId,
    createdBy: auth.session.userId,
    defectId: defect.id,
    type,
    label: String(input.label || "Maßnahme zuweisen").slice(0, 160),
    status: "open",
    assignedTo: String(input.assignedTo || "Objektleitung").slice(0, 120),
    dueAt: String(input.dueAt || new Date(Date.now() + 48 * 3600_000).toISOString()).slice(0, 40),
    note: String(input.note || `Maßnahme zu ${defect.title}`).slice(0, 2000),
    createdAt: new Date().toISOString()
  };
  await appendJsonItem("defect-actions.json", record, []);
  if (nextStatus) await updatePilotDefect(defect.id, { status: nextStatus, updatedAt: new Date().toISOString() }, auth.session);
  return NextResponse.json({ ok: true, action: record });
}

export async function PATCH(request: Request) {
  const auth = await requireApiRole(["service_admin", "team_lead", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const body = await request.json().catch(() => ({})) as { id?: unknown; patch?: Record<string, unknown> };
  const id = String(body.id || "");
  if (!id) return NextResponse.json({ ok: false, message: "ID fehlt." }, { status: 400 });
  const current = (await readJsonFile<DefectActionRecord[]>("defect-actions.json", [])).find((item) => item.id === id);
  if (!current) return NextResponse.json({ ok: false, message: "Nicht gefunden." }, { status: 404 });
  if (auth.session.role !== "platform_admin" && current.organizationId !== auth.session.organizationId) return NextResponse.json({ ok: false, message: "Kein Zugriff." }, { status: 403 });
  const patch = body.patch || {};
  const safePatch: Partial<DefectActionRecord> = {
    ...(patch.status === "open" || patch.status === "done" ? { status: patch.status } : {}),
    ...(typeof patch.assignedTo === "string" ? { assignedTo: patch.assignedTo.slice(0, 120) } : {}),
    ...(typeof patch.dueAt === "string" ? { dueAt: patch.dueAt.slice(0, 40) } : {}),
    ...(typeof patch.note === "string" ? { note: patch.note.slice(0, 2000) } : {})
  };
  const item = await updateJsonItem<DefectActionRecord>("defect-actions.json", id, safePatch, []);
  return NextResponse.json({ ok: true, action: item });
}
