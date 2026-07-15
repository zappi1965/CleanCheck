import { NextResponse } from "next/server";
import { readPilotState, setPilotTaskCompleted } from "@/lib/pilot-store";
import { parseOrThrow, safeJsonError, TaskCompletionInputSchema } from "@/lib/validators";
import { canAccessShift, requireApiRole } from "@/lib/api-security";
import { emitDomainEvent } from "@/lib/domain-events";
import { checklist } from "@/lib/demo-data";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string; taskId: string }> }) {
  const auth = await requireApiRole(["employee", "team_lead", "service_admin"]);
  if (!auth.ok) return auth.response;
  try {
    const { id, taskId } = await params;
    const input = parseOrThrow(TaskCompletionInputSchema, await request.json().catch(() => ({})));
    const current = await readPilotState(auth.session);
    const shift = current.shifts.find((item) => item.id === id);
    if (!shift) return NextResponse.json({ ok: false, message: "Einsatz nicht gefunden." }, { status: 404 });
    if (!canAccessShift(auth.session, shift)) return NextResponse.json({ ok: false, message: "Kein Zugriff auf diesen Einsatz." }, { status: 403 });
    if (!["gestartet", "pausiert"].includes(shift.status)) {
      return NextResponse.json({ ok: false, message: "Aufgaben können nur in einem laufenden Einsatz geändert werden." }, { status: 409 });
    }
    const task = checklist.tasks.find((item) => item.id === taskId && item.checklistId === shift.checklistId);
    if (!task || !task.active) return NextResponse.json({ ok: false, message: "Aufgabe gehört nicht zu diesem Einsatz." }, { status: 404 });

    const state = await setPilotTaskCompleted(id, taskId, input.completed, input.note, auth.session);
    await emitDomainEvent({ type: "shift.task_updated", entityType: "shift_task", entityId: taskId, payload: { shiftId: id, completed: input.completed, note: input.note }, session: auth.session });
    return NextResponse.json({ ok: true, state });
  } catch (error) {
    return NextResponse.json({ ok: false, message: safeJsonError(error) }, { status: 400 });
  }
}
