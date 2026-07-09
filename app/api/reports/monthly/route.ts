import { NextResponse } from "next/server";
import { buildMonthlyReportSummary } from "@/lib/report-templates";
import { runIdempotently, createIdempotencyKey } from "@/lib/idempotency";

export async function GET() {
  return NextResponse.json({ ok: true, data: buildMonthlyReportSummary() });
}

export async function POST(request: Request) {
  const input = await request.json().catch(() => ({}));
  const key = request.headers.get("idempotency-key") || createIdempotencyKey("monthly-report", input);
  const data = await runIdempotently(key, () => ({ ...buildMonthlyReportSummary(), status: "draft", generatedAt: new Date().toISOString(), input }));
  return NextResponse.json({ ok: true, data, idempotencyKey: key, message: "Monatsbericht als Entwurf erzeugt." });
}
