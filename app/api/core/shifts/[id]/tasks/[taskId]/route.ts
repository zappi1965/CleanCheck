import { NextResponse } from "next/server";
import { setPilotTaskCompleted } from "@/lib/pilot-store";
import { parseOrThrow, safeJsonError, TaskCompletionInputSchema } from "@/lib/validators";
import { requireApiRole } from "@/lib/api-security";
import { emitDomainEvent } from "@/lib/domain-events";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string; taskId: string }> }) {
  const auth = await requireApiRole(["employee", "team_lead", "service_admin"]);
  if (!auth.ok && process.env.AUTH_GUARD === "strict") return auth.response;
  try {
    const { id, taskId } = await params;
    const input = parseOrThrow(TaskCompletionInputSchema, await request.json().catch(() => ({})));
    const state = await setPilotTaskCompleted(id, taskId, input.completed, input.note);
    await emitDomainEvent({ type: "shift.task_updated", entityType: "shift_task", entityId: taskId, payload: { shiftId: id, completed: input.completed, note: input.note }, session: auth.ok ? auth.session : undefined });
    return NextResponse.json({ ok: true, state });
  } catch (error) {
    return NextResponse.json({ ok: false, message: safeJsonError(error) }, { status: 400 });
  }
}
