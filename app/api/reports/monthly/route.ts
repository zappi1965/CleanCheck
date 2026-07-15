import { NextResponse } from "next/server";
import { runIdempotently, createIdempotencyKey } from "@/lib/idempotency";
import { canAccessDefect, canAccessShift, requireApiRole } from "@/lib/api-security";
import { readPilotState } from "@/lib/pilot-store";

async function summaryForSession(session: Parameters<typeof canAccessShift>[0]) {
  const state = await readPilotState(session);
  const shifts = state.shifts.filter((item) => canAccessShift(session, item));
  const shiftIds = new Set(shifts.map((item) => item.id));
  const completed = shifts.filter((item) => ["abgeschlossen", "wartet_auf_freigabe"].includes(item.status));
  const onTime = completed.filter((item) => item.actualEnd && Date.parse(item.actualEnd) <= Date.parse(item.scheduledEnd));
  const defects = state.defects.filter((item) => shiftIds.has(item.shiftId) && canAccessDefect(session, item));
  const resolved = defects.filter((item) => item.status === "Erledigt");
  const photos = state.photos.filter((item) => shiftIds.has(item.shiftId));
  const qualityScore = completed.length ? Math.round(completed.reduce((sum, item) => sum + item.progress, 0) / completed.length) : 0;
  return {
    id: `monthly-${new Date().toISOString().slice(0, 7)}`,
    month: new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric" }).format(new Date()),
    completedShifts: completed.length,
    onTimeRate: completed.length ? Math.round((onTime.length / completed.length) * 100) : 0,
    qualityScore,
    defectsDetected: defects.length,
    defectsResolved: resolved.length,
    openDefects: defects.length - resolved.length,
    photos: photos.length,
    signatures: state.signatures.filter((item) => shiftIds.has(item.shiftId)).length,
    suggestedText: `${completed.length} zugängliche Einsätze wurden im Berichtszeitraum abgeschlossen. ${defects.length - resolved.length} Mängel sind noch offen. Der durchschnittliche dokumentierte Fortschritt liegt bei ${qualityScore} %.`
  };
}

export async function GET() {
  const auth = await requireApiRole(["service_admin", "team_lead", "customer", "property_manager", "platform_admin"]);
  if (!auth.ok) return auth.response;
  return NextResponse.json({ ok: true, data: await summaryForSession(auth.session) });
}

export async function POST(request: Request) {
  const auth = await requireApiRole(["service_admin", "team_lead", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const input = await request.json().catch(() => ({}));
  const safeInput = { period: typeof input.period === "string" ? input.period.slice(0, 20) : new Date().toISOString().slice(0, 7) };
  const provided = request.headers.get("idempotency-key");
  const key = provided && /^[a-zA-Z0-9_.:-]{8,160}$/.test(provided) ? `${auth.session.organizationId}:${provided}` : createIdempotencyKey(`monthly-report:${auth.session.organizationId}`, safeInput);
  const data = await runIdempotently(key, async () => ({ ...await summaryForSession(auth.session), status: "draft", generatedAt: new Date().toISOString(), input: safeInput }));
  return NextResponse.json({ ok: true, data, idempotencyKey: key, message: "Monatsbericht als Entwurf erzeugt." });
}
