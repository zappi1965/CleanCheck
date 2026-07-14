import { NextResponse } from "next/server";
import { createPilotDefect, readPilotDefects, readPilotState, updatePilotDefect } from "@/lib/pilot-store";
import { DefectInputSchema, parseOrThrow, safeJsonError } from "@/lib/validators";
import { canAccessDefect, canAccessShift, requireApiSession } from "@/lib/api-security";
import type { Defect } from "@/lib/types";

export async function GET() {
  const auth = await requireApiSession();
  if (!auth.ok) return auth.response;
  const items = (await readPilotDefects(auth.session)).filter((item) => canAccessDefect(auth.session, item));
  return NextResponse.json({ ok: true, items });
}

export async function POST(request: Request) {
  const auth = await requireApiSession();
  if (!auth.ok) return auth.response;
  try {
    const input = parseOrThrow(DefectInputSchema, await request.json().catch(() => ({})));
    const state = await readPilotState(auth.session);
    const shiftId = input.shiftId || "";
    const shift = state.shifts.find((item) => item.id === shiftId);
    if (!shift) return NextResponse.json({ ok: false, message: "Einsatz nicht gefunden." }, { status: 404 });
    if (!canAccessShift(auth.session, shift)) return NextResponse.json({ ok: false, message: "Kein Zugriff auf diesen Einsatz." }, { status: 403 });
    if (["abgeschlossen", "wartet_auf_freigabe"].includes(shift.status)) return NextResponse.json({ ok: false, message: "Für abgeschlossene Einsätze können keine Mängel nachgetragen werden." }, { status: 409 });
    const defect = await createPilotDefect({
      ...input,
      id: input.id && /^[a-zA-Z0-9_.:-]{1,120}$/.test(input.id) ? input.id : undefined,
      shiftId: shift.id,
      objectId: shift.objectId,
      reportedBy: auth.session.userId,
      visibleToCustomer: input.visibleToCustomer ?? true
    }, auth.session);
    return NextResponse.json({ ok: true, item: defect }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ ok: false, message: safeJsonError(error) }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireApiSession();
  if (!auth.ok) return auth.response;
  const body = await request.json().catch(() => ({}));
  const id = typeof body.id === "string" ? body.id : "";
  if (!id) return NextResponse.json({ ok: false, message: "Mangel-ID fehlt." }, { status: 400 });
  const existing = (await readPilotDefects(auth.session)).find((item) => item.id === id);
  if (!existing) return NextResponse.json({ ok: false, message: "Mangel nicht gefunden." }, { status: 404 });
  if (!canAccessDefect(auth.session, existing)) return NextResponse.json({ ok: false, message: "Kein Zugriff auf diesen Mangel." }, { status: 403 });
  const incoming = body.patch && typeof body.patch === "object" ? body.patch as Record<string, unknown> : {};
  const patch: Partial<Defect> = {};
  if (typeof incoming.title === "string") patch.title = incoming.title.trim().slice(0, 160);
  if (typeof incoming.description === "string") patch.description = incoming.description.trim().slice(0, 3000);
  if (["Niedrig", "Mittel", "Hoch"].includes(String(incoming.priority))) patch.priority = incoming.priority as Defect["priority"];
  if (["Neu", "Gesehen", "In Bearbeitung", "Rückfrage", "Erledigt", "Abgelehnt"].includes(String(incoming.status))) patch.status = incoming.status as Defect["status"];
  if (typeof incoming.visibleToCustomer === "boolean" && ["team_lead", "service_admin", "platform_admin"].includes(auth.session.role)) patch.visibleToCustomer = incoming.visibleToCustomer;
  if (typeof incoming.potentialExtraService === "boolean") patch.potentialExtraService = incoming.potentialExtraService;
  if (!Object.keys(patch).length) return NextResponse.json({ ok: false, message: "Keine gültigen Änderungen übermittelt." }, { status: 422 });
  if (auth.session.role === "employee" && patch.status && !["Neu", "Rückfrage"].includes(patch.status)) return NextResponse.json({ ok: false, message: "Mitarbeiter dürfen den Bearbeitungsstatus nicht freigeben." }, { status: 403 });
  const updated = await updatePilotDefect(id, patch, auth.session);
  return updated ? NextResponse.json({ ok: true, item: updated }) : NextResponse.json({ ok: false, message: "Mangel nicht gefunden." }, { status: 404 });
}
