import { NextResponse } from "next/server";
import { runIdempotently, createIdempotencyKey } from "@/lib/idempotency";

export async function POST(request: Request) {
  const input = await request.json().catch(() => ({}));
  const key = request.headers.get("idempotency-key") || createIdempotencyKey("defect-quote", input);
  const data = await runIdempotently(key, () => ({ id: `quote-${Date.now()}`, defectId: input.defectId, title: input.title || "Zusatzleistung", netAmount: Number(input.netAmount || 89), status: "draft", createdAt: new Date().toISOString() }));
  return NextResponse.json({ ok: true, data, idempotencyKey: key, message: "Angebotsentwurf aus Mangel erstellt." });
}
