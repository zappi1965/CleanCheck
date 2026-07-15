import { NextResponse } from "next/server";
import { readPilotShifts } from "@/lib/pilot-store";
import { canAccessShift, requireApiRole } from "@/lib/api-security";

export async function GET() {
  const auth = await requireApiRole(["employee", "team_lead", "service_admin", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const items = (await readPilotShifts(auth.session)).filter((shift) => canAccessShift(auth.session, shift));
  return NextResponse.json({ ok: true, items, mode: process.env.NEXT_PUBLIC_BACKEND_MODE || "demo-local" });
}
