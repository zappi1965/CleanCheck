import { NextResponse } from "next/server";
import { createPilotDefect, readPilotDefects, updatePilotDefect } from "@/lib/pilot-store";
import { DefectInputSchema, parseOrThrow, safeJsonError } from "@/lib/validators";
import { requireApiSession } from "@/lib/api-security";

export async function GET() {
  const auth = await requireApiSession();
  if (!auth.ok && process.env.AUTH_GUARD === "strict") return auth.response;
  return NextResponse.json(await readPilotDefects());
}

export async function POST(request: Request) {
  const auth = await requireApiSession();
  if (!auth.ok && process.env.AUTH_GUARD === "strict") return auth.response;
  try {
    const input = parseOrThrow(DefectInputSchema, await request.json().catch(() => ({})));
    const defect = await createPilotDefect({ ...input, reportedBy: auth.ok ? auth.session.userId : undefined });
    return NextResponse.json(defect);
  } catch (error) {
    return NextResponse.json({ ok: false, message: safeJsonError(error) }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireApiSession();
  if (!auth.ok && process.env.AUTH_GUARD === "strict") return auth.response;
  const body = await request.json().catch(() => ({}));
  if (!body.id) return NextResponse.json({ ok: false, message: "Mangel-ID fehlt." }, { status: 400 });
  const updated = await updatePilotDefect(String(body.id), body.patch || {});
  return updated ? NextResponse.json(updated) : NextResponse.json({ ok: false, message: "Mangel nicht gefunden." }, { status: 404 });
}
