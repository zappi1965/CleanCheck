import { NextResponse } from "next/server";
import { liveModeChecks, liveModeScore, getRuntimeMode } from "@/lib/live-mode";

export async function GET() {
  return NextResponse.json({ ok: true, mode: getRuntimeMode(), score: liveModeScore(), checks: liveModeChecks() });
}
