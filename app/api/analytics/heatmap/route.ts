import { NextResponse } from "next/server";
import { aggregateHeatmap, demoAnalyticsEvents, normalizeRoute, type AnalyticsEvent } from "@/lib/analytics";
import { readJsonFile } from "@/lib/server-store";
import { requireApiRole } from "@/lib/api-security";

export async function GET(request: Request) {
  const auth = await requireApiRole(["service_admin", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const url = new URL(request.url);
  const route = url.searchParams.get("route");
  const all = await readJsonFile<AnalyticsEvent[]>("analytics-events", demoAnalyticsEvents());
  const events = auth.session.role === "platform_admin" ? all : all.filter((event) => !event.organizationId || event.organizationId === auth.session.organizationId || event.organizationId === "demo-org");
  return NextResponse.json({ ok: true, route: route ? normalizeRoute(route) : null, points: aggregateHeatmap(events, route || undefined) });
}
