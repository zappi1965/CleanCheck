import { NextResponse } from "next/server";
import { getProductionReadiness } from "@/lib/production-readiness";
import { productionModeSummary } from "@/lib/runtime-mode";

export async function GET() {
  const readiness = await getProductionReadiness();
  return NextResponse.json({ ...readiness, runtime: productionModeSummary() });
}
