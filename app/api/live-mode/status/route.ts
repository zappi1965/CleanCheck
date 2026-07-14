import { requireApiRole } from "@/lib/api-security";
import { NextResponse } from "next/server";
import { liveModeChecks, liveModeScore, getRuntimeMode } from "@/lib/live-mode";

export async function GET() {
  const auth = await requireApiRole(["service_admin", "team_lead", "platform_admin"]);
  if (!auth.ok) return auth.response;
  return NextResponse.json({ ok: true, mode: getRuntimeMode(), score: liveModeScore(), checks: liveModeChecks() });
}
