import { NextResponse } from "next/server";
import { createDeviceSignature, listDeviceSignatures } from "@/lib/signatures";
import { parseOrThrow, safeJsonError, SignatureInputSchema } from "@/lib/validators";
import { requireApiSession } from "@/lib/api-security";
import { emitDomainEvent } from "@/lib/domain-events";

export async function GET(request: Request) {
  const auth = await requireApiSession();
  if (!auth.ok && process.env.AUTH_GUARD === "strict") return auth.response;
  const { searchParams } = new URL(request.url);
  const shiftId = searchParams.get("shiftId") || "shift-today";
  const items = await listDeviceSignatures(shiftId);
  return NextResponse.json({ ok: true, items });
}

export async function POST(request: Request) {
  const auth = await requireApiSession();
  if (!auth.ok && process.env.AUTH_GUARD === "strict") return auth.response;
  try {
    const input = parseOrThrow(SignatureInputSchema, await request.json());
    const item = await createDeviceSignature(input, auth.ok ? auth.session.userId : undefined);
    await emitDomainEvent({ type: "signature.created", entityType: "signature", entityId: item.id, payload: { shiftId: item.shiftId, reportId: item.reportId, role: item.signerRole, signedBy: item.signedBy, signatureHash: item.signatureHash }, session: auth.ok ? auth.session : undefined });
    return NextResponse.json({ ok: true, item });
  } catch (error) {
    return NextResponse.json({ ok: false, message: safeJsonError(error) }, { status: 400 });
  }
}
