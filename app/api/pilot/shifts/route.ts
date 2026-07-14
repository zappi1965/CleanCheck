import { NextResponse } from "next/server";
import { readPilotShifts, updatePilotShift } from "@/lib/pilot-store";
import { canAccessShift, requireApiRole } from "@/lib/api-security";
import type { Shift, ShiftStatus } from "@/lib/types";

const allowedStatuses: ShiftStatus[] = ["geplant", "gestartet", "pausiert", "abgeschlossen", "wartet_auf_freigabe", "überfällig"];
const mutableFields: Array<keyof Shift> = ["assignedEmployeeId", "scheduledStart", "scheduledEnd", "requiresGps", "requiresSignature", "status"];

export async function GET() {
  const auth = await requireApiRole(["employee", "team_lead", "service_admin", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const items = (await readPilotShifts(auth.session)).filter((shift) => canAccessShift(auth.session, shift));
  return NextResponse.json({ ok: true, items });
}

export async function PATCH(request: Request) {
  const auth = await requireApiRole(["team_lead", "service_admin", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const body = await request.json().catch(() => ({}));
  const id = typeof body.id === "string" ? body.id : "";
  if (!id) return NextResponse.json({ ok: false, message: "Einsatz-ID fehlt." }, { status: 400 });
  const current = (await readPilotShifts(auth.session)).find((item) => item.id === id);
  if (!current) return NextResponse.json({ ok: false, message: "Einsatz nicht gefunden." }, { status: 404 });
  if (!canAccessShift(auth.session, current)) return NextResponse.json({ ok: false, message: "Kein Zugriff auf diesen Einsatz." }, { status: 403 });
  if (["abgeschlossen", "wartet_auf_freigabe"].includes(current.status)) {
    return NextResponse.json({ ok: false, message: "Abgeschlossene Einsätze können nicht über die Planung geändert werden." }, { status: 409 });
  }
  const incoming = body.patch && typeof body.patch === "object" ? body.patch as Record<string, unknown> : {};
  const patch: Partial<Shift> = {};
  for (const field of mutableFields) {
    if (!(field in incoming)) continue;
    const value = incoming[field];
    if (field === "requiresGps" || field === "requiresSignature") {
      if (typeof value === "boolean") Object.assign(patch, { [field]: value });
    } else if (field === "status") {
      if (allowedStatuses.includes(value as ShiftStatus)) patch.status = value as ShiftStatus;
    } else if (typeof value === "string" && value.length <= 160) {
      Object.assign(patch, { [field]: value });
    }
  }
  if (!Object.keys(patch).length) return NextResponse.json({ ok: false, message: "Keine gültigen Änderungen übermittelt." }, { status: 422 });
  const shift = await updatePilotShift(id, patch, auth.session);
  return shift ? NextResponse.json({ ok: true, item: shift }) : NextResponse.json({ ok: false, message: "Einsatz nicht gefunden." }, { status: 404 });
}
