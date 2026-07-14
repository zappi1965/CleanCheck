import { NextResponse } from "next/server";
import { createDeviceSignature, listDeviceSignatures } from "@/lib/signatures";
import { parseOrThrow, safeJsonError, SignatureInputSchema } from "@/lib/validators";
import { canAccessShift, requireApiSession } from "@/lib/api-security";
import { emitDomainEvent } from "@/lib/domain-events";
import { readPilotState } from "@/lib/pilot-store";
import type { DemoSignature } from "@/lib/demo-state-shared";

function signerRoleForSession(role: string): DemoSignature["signerRole"] {
  if (role === "customer" || role === "property_manager" || role === "team_lead" || role === "service_admin") return role;
  return "employee";
}

async function accessibleShift(shiftId: string, session: Parameters<typeof canAccessShift>[0]) {
  const state = await readPilotState(session);
  const shift = state.shifts.find((item) => item.id === shiftId);
  return shift && canAccessShift(session, shift) ? { state, shift } : null;
}

export async function GET(request: Request) {
  const auth = await requireApiSession();
  if (!auth.ok) return auth.response;
  const { searchParams } = new URL(request.url);
  const shiftId = searchParams.get("shiftId");
  if (!shiftId) return NextResponse.json({ ok: false, message: "Einsatz-ID fehlt." }, { status: 400 });
  const access = await accessibleShift(shiftId, auth.session);
  if (!access) return NextResponse.json({ ok: false, message: "Einsatz nicht gefunden oder nicht zugänglich." }, { status: 404 });
  const items = await listDeviceSignatures(shiftId, auth.session);
  return NextResponse.json({ ok: true, items });
}

export async function POST(request: Request) {
  const auth = await requireApiSession();
  if (!auth.ok) return auth.response;
  try {
    const input = parseOrThrow(SignatureInputSchema, await request.json());
    const shiftId = input.shiftId || "shift-today";
    const access = await accessibleShift(shiftId, auth.session);
    if (!access) return NextResponse.json({ ok: false, message: "Einsatz nicht gefunden oder nicht zugänglich." }, { status: 404 });
    if (access.shift.status === "abgeschlossen") return NextResponse.json({ ok: false, message: "Der freigegebene Nachweis kann nicht nachträglich unterschrieben werden." }, { status: 409 });
    const role = signerRoleForSession(auth.session.role);
    const item = await createDeviceSignature({ ...input, shiftId, signerRole: role }, auth.session);
    await emitDomainEvent({ type: "signature.created", entityType: "signature", entityId: item.id, payload: { shiftId: item.shiftId, reportId: item.reportId, role, signedBy: item.signedBy, signatureHash: item.signatureHash }, session: auth.session });
    return NextResponse.json({ ok: true, item });
  } catch (error) {
    return NextResponse.json({ ok: false, message: safeJsonError(error) }, { status: 400 });
  }
}
