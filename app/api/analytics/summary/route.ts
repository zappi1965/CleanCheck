import { NextResponse } from "next/server";
import { buildAnalyticsSummary, demoAnalyticsEvents, type AnalyticsEvent } from "@/lib/analytics";
import { readJsonFile } from "@/lib/server-store";
import { requireApiRole } from "@/lib/api-security";

export async function GET() {
  const auth = await requireApiRole(["service_admin", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const all = await readJsonFile<AnalyticsEvent[]>("analytics-events", demoAnalyticsEvents());
  const events = auth.session.role === "platform_admin" ? all : all.filter((event) => !event.organizationId || event.organizationId === auth.session.organizationId || event.organizationId === "demo-org");
  return NextResponse.json({ ok: true, summary: buildAnalyticsSummary(events), sampleSize: events.length });
}
