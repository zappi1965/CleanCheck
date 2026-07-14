import { NextResponse } from "next/server";
import { readPilotState } from "@/lib/pilot-store";
import { validateShiftCompletion } from "@/lib/proof-rules";
import { canAccessShift, requireApiRole } from "@/lib/api-security";

async function validateForSession(shiftId: string, strict: boolean | undefined) {
  const auth = await requireApiRole(["employee", "team_lead", "service_admin", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const state = await readPilotState(auth.session);
  const shift = state.shifts.find((item) => item.id === shiftId);
  if (!shift) return NextResponse.json({ ok: false, message: "Einsatz nicht gefunden." }, { status: 404 });
  if (!canAccessShift(auth.session, shift)) return NextResponse.json({ ok: false, message: "Kein Zugriff auf diesen Einsatz." }, { status: 403 });
  const validation = validateShiftCompletion(state, shiftId, { strictMode: strict ?? true });
  return NextResponse.json({ ok: true, validation });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const shiftId = searchParams.get("shiftId");
  if (!shiftId) return NextResponse.json({ ok: false, message: "Einsatz-ID fehlt." }, { status: 400 });
  const strictValue = searchParams.get("strict");
  return validateForSession(shiftId, strictValue === null ? undefined : strictValue === "true");
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const shiftId = typeof body.shiftId === "string" ? body.shiftId : "";
  if (!shiftId) return NextResponse.json({ ok: false, message: "Einsatz-ID fehlt." }, { status: 400 });
  return validateForSession(shiftId, typeof body.strict === "boolean" ? body.strict : undefined);
}
