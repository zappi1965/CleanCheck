import { NextResponse } from "next/server";
import { productionGateSummary } from "@/lib/production-gates";

export async function GET() {
  const summary = productionGateSummary();
  return NextResponse.json(summary, { status: summary.ok ? 200 : 428 });
}
