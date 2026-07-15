import { NextResponse } from "next/server";
import { demoAnalyticsEvents, sanitizeAnalyticsEvent, type AnalyticsEvent } from "@/lib/analytics";
import { readJsonFile, writeJsonFile } from "@/lib/server-store";
import { getServerSession } from "@/lib/session";
import { consumeRateLimit, requestFingerprint } from "@/lib/rate-limit";
import { requireApiRole } from "@/lib/api-security";

const STORE = "analytics-events";

export async function GET() {
  const auth = await requireApiRole(["service_admin", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const events = await readJsonFile<AnalyticsEvent[]>(STORE, demoAnalyticsEvents());
  const visible = auth.session.role === "platform_admin" ? events : events.filter((event) => !event.organizationId || event.organizationId === auth.session.organizationId || event.organizationId === "demo-org");
  return NextResponse.json({ ok: true, count: visible.length, events: visible.slice(0, 200) });
}

export async function POST(request: Request) {
  const rate = consumeRateLimit(requestFingerprint(request, "analytics"), 120, 60 * 1000);
  if (!rate.allowed) return NextResponse.json({ ok: false, message: "Analytics-Limit erreicht." }, { status: 429, headers: { "retry-after": String(rate.retryAfterSeconds) } });
  const input = await request.json().catch(() => ({})) as { events?: Partial<AnalyticsEvent>[] } | Partial<AnalyticsEvent>;
  const rawEvents = Array.isArray((input as { events?: Partial<AnalyticsEvent>[] }).events) ? (input as { events: Partial<AnalyticsEvent>[] }).events.slice(0, 25) : [input as Partial<AnalyticsEvent>];
  const session = await getServerSession();
  const sanitized = rawEvents.map((event) => sanitizeAnalyticsEvent({
    ...event,
    organizationId: session?.organizationId || "public",
    userRole: session?.role === "platform_admin" ? "platform" : session?.role === "service_admin" || session?.role === "team_lead" ? "admin" : session?.role === "customer" || session?.role === "property_manager" ? "customer" : session?.role === "employee" ? "employee" : "unknown",
    consent: event.consent === "marketing" ? "marketing" : event.consent === "necessary" ? "necessary" : "product_analytics"
  })).filter((event): event is AnalyticsEvent => Boolean(event));
  if (!sanitized.length) return NextResponse.json({ ok: false, message: "Keine gültigen Analytics-Events empfangen." }, { status: 400 });
  const current = await readJsonFile<AnalyticsEvent[]>(STORE, demoAnalyticsEvents());
  const next = [...sanitized, ...current].slice(0, 5000);
  await writeJsonFile(STORE, next);
  return NextResponse.json({ ok: true, accepted: sanitized.length, retained: next.length });
}
