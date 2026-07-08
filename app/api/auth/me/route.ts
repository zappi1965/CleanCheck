import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import { roleHome } from "@/lib/auth";
import { redactSession } from "@/lib/api-security";

export async function GET() {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ ok: false, authenticated: false }, { status: 401 });
  return NextResponse.json({ ok: true, authenticated: true, session: redactSession(session), redirectTo: roleHome[session.role] });
}
