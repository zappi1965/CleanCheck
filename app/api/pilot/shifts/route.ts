import { NextResponse } from "next/server";
import { readPilotShifts, updatePilotShift } from "@/lib/pilot-store";

export async function GET() {
  return NextResponse.json(await readPilotShifts());
}

export async function PATCH(request: Request) {
  const { id, patch } = await request.json();
  if (!id) return NextResponse.json({ ok: false, message: "Einsatz-ID fehlt." }, { status: 400 });
  const shift = await updatePilotShift(id, patch || {});
  return shift ? NextResponse.json(shift) : NextResponse.json({ ok: false, message: "Einsatz nicht gefunden." }, { status: 404 });
}
