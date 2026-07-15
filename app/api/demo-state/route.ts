import { NextResponse } from "next/server";
import { createInitialDemoState } from "@/lib/demo-state-shared";
import { readPilotState, writePilotState } from "@/lib/pilot-store";
import { canAccessDefect, canAccessReport, canAccessShift, requireApiSession } from "@/lib/api-security";
import { isSupabaseRuntime, canUseDemoFallback } from "@/lib/runtime-mode";

export async function GET() {
  const auth = await requireApiSession();
  if (!auth.ok) return auth.response;
  const state = await readPilotState(auth.session);
  const shifts = state.shifts.filter((item) => canAccessShift(auth.session, item));
  const shiftIds = new Set(shifts.map((item) => item.id));
  const filtered = {
    ...state,
    shifts,
    photos: state.photos.filter((item) => shiftIds.has(item.shiftId) && (!["customer", "property_manager"].includes(auth.session.role) || item.visibleToCustomer)),
    defects: state.defects.filter((item) => canAccessDefect(auth.session, item)),
    reports: state.reports.filter((item) => canAccessReport(auth.session, item, state.shifts)),
    signatures: state.signatures.filter((item) => shiftIds.has(item.shiftId)),
    ratings: ["service_admin", "team_lead", "platform_admin"].includes(auth.session.role) ? state.ratings.filter((item) => shiftIds.has(item.shiftId)) : [],
    auditLogs: ["service_admin", "team_lead", "platform_admin"].includes(auth.session.role) ? state.auditLogs : [],
    offlineQueue: [],
    productionBackend: isSupabaseRuntime() && !canUseDemoFallback()
  };
  return NextResponse.json(filtered);
}

export async function POST(request: Request) {
  const auth = await requireApiSession();
  if (!auth.ok) return auth.response;
  if (isSupabaseRuntime() || !canUseDemoFallback()) {
    return NextResponse.json({ ok: false, message: "Demo-State-Schreibzugriff ist im Produktivmodus deaktiviert." }, { status: 409 });
  }
  if (!["service_admin", "platform_admin"].includes(auth.session.role)) {
    return NextResponse.json({ ok: false, message: "Nur Administratoren dürfen Demo-Daten zurücksetzen." }, { status: 403 });
  }
  const body = await request.json().catch(() => ({}));
  if (body.reset !== true) return NextResponse.json({ ok: false, message: "Vollständige Browserzustände werden aus Sicherheitsgründen nicht übernommen." }, { status: 422 });
  const state = await writePilotState(createInitialDemoState(), auth.session);
  return NextResponse.json({ ok: true, savedAt: new Date().toISOString(), state });
}
