import { NextResponse } from "next/server";
import { appendJsonItem, readJsonFile } from "@/lib/server-store";
import { hasSupabaseServer, supabaseRest } from "@/lib/supabase-rest";
import { RatingInputSchema, parseOrThrow, safeJsonError } from "@/lib/validators";
import { requireApiRole } from "@/lib/api-security";
import { shouldFailInsteadOfFallback } from "@/lib/runtime-mode";

type Rating = { id?: string; shiftId: string; rating: number; comment: string; createdAt: string; visibility: "internal_only" };

export async function GET() {
  const auth = await requireApiRole(["customer", "property_manager", "service_admin", "team_lead", "platform_admin"]);
  if (!auth.ok && process.env.AUTH_GUARD === "strict") return auth.response;
  return NextResponse.json(await readJsonFile<Rating[]>("ratings.json", []));
}

export async function POST(request: Request) {
  const auth = await requireApiRole(["customer", "property_manager", "service_admin", "platform_admin"]);
  if (!auth.ok && process.env.AUTH_GUARD === "strict") return auth.response;
  try {
    const input = parseOrThrow(RatingInputSchema, await request.json().catch(() => ({})));
    const rating: Rating = { id: `rating-${Date.now()}`, shiftId: input.shiftId || "shift-today", rating: input.rating, comment: input.comment || "", createdAt: new Date().toISOString(), visibility: "internal_only" };
    await appendJsonItem<Rating>("ratings.json", rating, []);
    if (hasSupabaseServer()) {
      try {
        await supabaseRest("/rest/v1/customer_ratings", {
          method: "POST",
          body: JSON.stringify({ organization_id: auth.ok ? auth.session.organizationId : "00000000-0000-0000-0000-000000000001", shift_id: "50000000-0000-0000-0000-000000000001", customer_id: "10000000-0000-0000-0000-000000000001", rating: rating.rating, comment: rating.comment, visibility: "internal_only" })
        });
      } catch (error) {
        if (shouldFailInsteadOfFallback()) throw error;
        console.warn("customer_ratings insert failed", error);
      }
    }
    return NextResponse.json({ ok: true, rating });
  } catch (error) {
    return NextResponse.json({ ok: false, message: safeJsonError(error) }, { status: 400 });
  }
}
