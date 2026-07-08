import { NextResponse } from "next/server";
import { readPilotState } from "@/lib/pilot-store";
import { validateShiftCompletion } from "@/lib/proof-rules";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const shiftId = searchParams.get("shiftId") || "shift-today";
  const strict = searchParams.get("strict");
  const state = await readPilotState();
  const validation = validateShiftCompletion(state, shiftId, strict ? { strictMode: strict === "true" } : {});
  return NextResponse.json({ ok: true, validation });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const state = body.state?.shifts ? body.state : await readPilotState();
  const validation = validateShiftCompletion(state, String(body.shiftId || "shift-today"), typeof body.strict === "boolean" ? { strictMode: body.strict } : {});
  return NextResponse.json({ ok: true, validation });
}
