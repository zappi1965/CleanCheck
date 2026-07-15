import { NextResponse } from "next/server";
import { runIdempotently, createIdempotencyKey } from "@/lib/idempotency";
import { canAccessDefect, requireApiRole } from "@/lib/api-security";
import { readPilotDefects } from "@/lib/pilot-store";

export async function POST(request: Request) {
  const auth = await requireApiRole(["team_lead", "service_admin", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const input = await request.json().catch(() => ({}));
  const defectId = typeof input.defectId === "string" ? input.defectId.trim().slice(0, 120) : "";
  const defect = (await readPilotDefects(auth.session)).find((item) => item.id === defectId);
  if (!defect || !canAccessDefect(auth.session, defect)) return NextResponse.json({ ok: false, message: "Mangel nicht gefunden oder nicht zugänglich." }, { status: 404 });
  const amount = Number(input.netAmount);
  const netAmount = Number.isFinite(amount) ? Math.max(0, Math.min(1_000_000, Math.round(amount * 100) / 100)) : 89;
  const safe = { defectId, title: typeof input.title === "string" ? input.title.trim().slice(0, 160) : `Zusatzleistung: ${defect.title}`, netAmount };
  const key = createIdempotencyKey(`defect-quote:${auth.session.organizationId}`, safe);
  const data = await runIdempotently(key, () => ({ id: `quote-${crypto.randomUUID()}`, organizationId: auth.session.organizationId, createdBy: auth.session.userId, ...safe, status: "draft", createdAt: new Date().toISOString() }));
  return NextResponse.json({ ok: true, data, idempotencyKey: key, message: "Angebotsentwurf aus Mangel erstellt." });
}
