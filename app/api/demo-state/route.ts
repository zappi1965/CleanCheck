import { NextResponse } from "next/server";
import type { DemoState } from "@/lib/demo-state-shared";
import { readPilotState, writePilotState } from "@/lib/pilot-store";
import { isSupabaseRuntime, canUseDemoFallback } from "@/lib/runtime-mode";

export async function GET() {
  if (isSupabaseRuntime() && !canUseDemoFallback()) {
    const state = await readPilotState();
    return NextResponse.json({ ...state, productionBackend: true });
  }
  const state = await readPilotState();
  return NextResponse.json(state);
}

export async function POST(request: Request) {
  if (isSupabaseRuntime() && !canUseDemoFallback()) {
    return NextResponse.json({ ok: false, message: "Demo-State-Schreibzugriff ist im Produktivmodus deaktiviert." }, { status: 409 });
  }
  const body = await request.json() as DemoState;
  const state = await writePilotState(body);
  return NextResponse.json({ ok: true, savedAt: new Date().toISOString(), state });
}
