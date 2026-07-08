import { NextResponse } from "next/server";
import { checkInPilotShift } from "@/lib/pilot-store";
import { CheckInInputSchema, parseOrThrow, safeJsonError } from "@/lib/validators";
import { requireApiRole } from "@/lib/api-security";
import { emitDomainEvent } from "@/lib/domain-events";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiRole(["employee", "team_lead", "service_admin"]);
  if (!auth.ok && process.env.AUTH_GUARD === "strict") return auth.response;
  try {
    const { id } = await params;
    const input = parseOrThrow(CheckInInputSchema, await request.json().catch(() => ({})));
    const item = await checkInPilotShift(id, input);
    await emitDomainEvent({ type: "shift.checked_in", entityType: "shift", entityId: id, payload: { input, item }, session: auth.ok ? auth.session : undefined });
    return NextResponse.json({ ok: true, item });
  } catch (error) {
    return NextResponse.json({ ok: false, message: safeJsonError(error) }, { status: 400 });
  }
}
