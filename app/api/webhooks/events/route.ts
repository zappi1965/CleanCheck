import { NextResponse } from "next/server";
import { appendJsonItem, readJsonFile } from "@/lib/server-store";

export async function GET() {
  return NextResponse.json({ ok: true, events: await readJsonFile("webhook-events.json", []) });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const event = {
    id: `event-${Date.now()}`,
    type: String(body.type || "custom.event"),
    source: String(body.source || "cleancheck"),
    payload: body.payload || body,
    status: "received",
    createdAt: new Date().toISOString()
  };
  await appendJsonItem("webhook-events.json", event, []);
  return NextResponse.json({ ok: true, event });
}
