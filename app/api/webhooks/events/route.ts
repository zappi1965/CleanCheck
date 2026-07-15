import { NextResponse } from "next/server";
import { appendJsonItem, readJsonFile } from "@/lib/server-store";
import { requireApiRole } from "@/lib/api-security";

export type StoredWebhookEvent = {
  id: string;
  organizationId: string;
  type: string;
  source: "internal_test";
  payload: Record<string, unknown>;
  status: "received";
  createdBy: string;
  createdAt: string;
};

export async function GET() {
  const auth = await requireApiRole(["team_lead", "service_admin", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const all = await readJsonFile<StoredWebhookEvent[]>("webhook-events.json", []);
  const events = auth.session.role === "platform_admin" ? all : all.filter((item) => item.organizationId === auth.session.organizationId);
  return NextResponse.json({ ok: true, events: events.slice(0, 100) });
}

export async function POST(request: Request) {
  const auth = await requireApiRole(["service_admin", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const body = await request.json().catch(() => ({}));
  const type = typeof body.type === "string" ? body.type.trim() : "";
  if (!/^[a-z][a-z0-9_.-]{2,79}$/i.test(type)) return NextResponse.json({ ok: false, message: "Ungültiger Event-Typ." }, { status: 422 });
  const payload = body.payload && typeof body.payload === "object" && !Array.isArray(body.payload) ? body.payload as Record<string, unknown> : {};
  if (JSON.stringify(payload).length > 50_000) return NextResponse.json({ ok: false, message: "Event-Payload ist zu groß." }, { status: 413 });
  const event: StoredWebhookEvent = {
    id: `event-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`,
    organizationId: auth.session.organizationId,
    type,
    source: "internal_test",
    payload,
    status: "received",
    createdBy: auth.session.userId,
    createdAt: new Date().toISOString()
  };
  await appendJsonItem("webhook-events.json", event, []);
  return NextResponse.json({ ok: true, event }, { status: 201 });
}
