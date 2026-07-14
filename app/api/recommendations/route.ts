import { NextResponse } from "next/server";
import { readPilotState } from "@/lib/pilot-store";
import { getQualityInsights, getRecommendations } from "@/lib/value-features";
import { requireApiRole, scopeDemoState } from "@/lib/api-security";

export async function GET() {
  const auth = await requireApiRole(["team_lead", "service_admin", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const state = scopeDemoState(auth.session, await readPilotState(auth.session));
  return NextResponse.json({ ok: true, recommendations: getRecommendations(state), insights: getQualityInsights(state) });
}
