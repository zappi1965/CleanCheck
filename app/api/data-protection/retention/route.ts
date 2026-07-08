import { NextResponse } from "next/server";
import { createErasureRequest, getRetentionPolicy, listErasureRequests } from "@/lib/data-protection";
import { requireApiRole } from "@/lib/api-security";
import { emitDomainEvent } from "@/lib/domain-events";

export async function GET() {
  const auth = await requireApiRole(["service_admin", "platform_admin", "team_lead"]);
  if (!auth.ok && process.env.AUTH_GUARD === "strict") return auth.response;
  const organizationId = auth.ok ? auth.session.organizationId : undefined;
  const policy = await getRetentionPolicy(organizationId);
  const erasureRequests = await listErasureRequests();
  return NextResponse.json({ ok: true, policy, erasureRequests });
}

export async function POST(request: Request) {
  const auth = await requireApiRole(["service_admin", "platform_admin"]);
  if (!auth.ok && process.env.AUTH_GUARD === "strict") return auth.response;
  try {
    const body = await request.json();
    const item = await createErasureRequest({
      organizationId: auth.ok ? auth.session.organizationId : "00000000-0000-0000-0000-000000000001",
      requesterEmail: String(body.requesterEmail || "datenschutz@example.invalid"),
      subjectType: body.subjectType || "file",
      subjectId: String(body.subjectId || "unknown"),
      note: String(body.note || "")
    });
    await emitDomainEvent({ type: "data.retention_checked", entityType: "erasure_request", entityId: item.id, payload: item, session: auth.ok ? auth.session : undefined });
    return NextResponse.json({ ok: true, item });
  } catch (error) {
    return NextResponse.json({ ok: false, message: error instanceof Error ? error.message : "Löschanfrage konnte nicht erstellt werden." }, { status: 400 });
  }
}
