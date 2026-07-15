import { NextResponse } from "next/server";
import { readJsonFile, writeJsonFile } from "@/lib/server-store";
import { getSupabaseConfig, supabaseUserRest } from "@/lib/supabase-rest";
import { RatingInputSchema, parseOrThrow, safeJsonError } from "@/lib/validators";
import { canAccessShift, requireApiRole } from "@/lib/api-security";
import { readPilotState } from "@/lib/pilot-store";
import type { CleanCheckSession } from "@/lib/session";

type Rating = { id: string; organizationId: string; shiftId: string; rating: number; comment: string; createdAt: string; visibility: "internal_only" };
const STORE = "ratings.json";

async function accessibleShift(shiftId: string, session: CleanCheckSession) {
  const state = await readPilotState(session);
  const shift = state.shifts.find((item) => item.id === shiftId);
  return shift && canAccessShift(session, shift) ? shift : null;
}

export async function GET() {
  const auth = await requireApiRole(["customer", "property_manager", "service_admin", "team_lead", "platform_admin"]);
  if (!auth.ok) return auth.response;
  if (auth.session.mode === "supabase" && auth.session.accessToken && getSupabaseConfig()?.anonKey) {
    const rows = await supabaseUserRest<Array<Record<string, unknown>>>(
      `/rest/v1/customer_ratings?organization_id=eq.${encodeURIComponent(auth.session.organizationId)}&select=id,shift_id,rating,comment,visibility,created_at&order=created_at.desc`,
      auth.session.accessToken
    );
    return NextResponse.json({ ok: true, items: rows });
  }
  const items = await readJsonFile<Rating[]>(STORE, []);
  return NextResponse.json({ ok: true, items: items.filter((item) => item.organizationId === auth.session.organizationId) });
}

export async function POST(request: Request) {
  const auth = await requireApiRole(["customer", "property_manager", "service_admin", "platform_admin"]);
  if (!auth.ok) return auth.response;
  try {
    const input = parseOrThrow(RatingInputSchema, await request.json().catch(() => ({})));
    const shiftId = input.shiftId || "shift-today";
    const shift = await accessibleShift(shiftId, auth.session);
    if (!shift) return NextResponse.json({ ok: false, message: "Einsatz nicht gefunden oder nicht zugänglich." }, { status: 404 });
    const rating: Rating = {
      id: `rating-${crypto.randomUUID()}`,
      organizationId: auth.session.organizationId,
      shiftId,
      rating: input.rating,
      comment: (input.comment || "").slice(0, 2000),
      createdAt: new Date().toISOString(),
      visibility: "internal_only"
    };
    if (auth.session.mode === "supabase" && auth.session.accessToken && getSupabaseConfig()?.anonKey) {
      const shiftRows = await supabaseUserRest<Array<{ id: string }>>(
        `/rest/v1/shifts?organization_id=eq.${encodeURIComponent(auth.session.organizationId)}&or=(external_id.eq.${encodeURIComponent(shiftId)},id.eq.${encodeURIComponent(shiftId)})&select=id&limit=1`,
        auth.session.accessToken
      );
      if (!shiftRows[0]) return NextResponse.json({ ok: false, message: "Einsatz nicht gefunden." }, { status: 404 });
      await supabaseUserRest("/rest/v1/customer_ratings", auth.session.accessToken, {
        method: "POST",
        body: JSON.stringify({ organization_id: auth.session.organizationId, shift_id: shiftRows[0].id, rating: rating.rating, comment: rating.comment, visibility: rating.visibility })
      });
    } else {
      const current = await readJsonFile<Rating[]>(STORE, []);
      await writeJsonFile(STORE, [rating, ...current.filter((item) => item.id !== rating.id)]);
    }
    return NextResponse.json({ ok: true, rating }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ ok: false, message: safeJsonError(error) }, { status: 400 });
  }
}
