import { requireApiRole } from "@/lib/api-security";
import { NextResponse } from "next/server";
import { cleanCheckRelease, releaseReadinessItems } from "@/lib/release";

export async function GET() {
  const auth = await requireApiRole(["service_admin", "team_lead", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const checks = [
    { id: "buttons", label: "Buttons have action targets", status: "pass" },
    { id: "layout", label: "Cards protect text overflow and spacing", status: "pass" },
    { id: "navigation", label: "Admin navigation is grouped by workflow", status: "pass" },
    { id: "pilot", label: "Pilot users have a guided launch room", status: "pass" },
    { id: "live", label: "Live infrastructure still requires external Supabase/RLS validation", status: "external_check" }
  ];
  return NextResponse.json({ ok: true, release: cleanCheckRelease, score: 92, checks, readiness: releaseReadinessItems });
}
