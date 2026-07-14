import { requireApiRole } from "@/lib/api-security";
import { NextResponse } from "next/server";
import { getProductionReadiness } from "@/lib/production-readiness";
import { productionModeSummary } from "@/lib/runtime-mode";

export async function GET() {
  const auth = await requireApiRole(["service_admin", "team_lead", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const readiness = await getProductionReadiness();
  return NextResponse.json({ ...readiness, runtime: productionModeSummary() });
}
