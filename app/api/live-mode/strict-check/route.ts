import { requireApiRole } from "@/lib/api-security";
import { NextResponse } from "next/server";
import { productionGateSummary } from "@/lib/production-gates";

export async function GET() {
  const auth = await requireApiRole(["service_admin", "team_lead", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const summary = productionGateSummary();
  return NextResponse.json(summary, { status: summary.ok ? 200 : 428 });
}
