import { NextResponse } from "next/server";
import { emitDomainEvent, listDomainEvents } from "@/lib/domain-events";
import { requireApiSession } from "@/lib/api-security";

export async function GET() {
  const auth = await requireApiSession();
  if (!auth.ok && process.env.AUTH_GUARD === "strict") return auth.response;
  const items = await listDomainEvents();
  return NextResponse.json({ ok: true, items });
}

export async function POST(request: Request) {
  const auth = await requireApiSession();
  if (!auth.ok && process.env.AUTH_GUARD === "strict") return auth.response;
  try {
    const body = await request.json();
    const event = await emitDomainEvent({
      type: String(body.type || "custom.event"),
      organizationId: body.organizationId,
      entityType: body.entityType,
      entityId: body.entityId,
      payload: typeof body.payload === "object" && body.payload ? body.payload : {},
      session: auth.ok ? auth.session : undefined
    });
    return NextResponse.json({ ok: true, event });
  } catch (error) {
    return NextResponse.json({ ok: false, message: error instanceof Error ? error.message : "Event konnte nicht gespeichert werden." }, { status: 400 });
  }
}
