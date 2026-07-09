import { NextResponse } from "next/server";
import { materialSeed } from "@/lib/materials";

export async function GET() {
  return NextResponse.json({ ok: true, items: materialSeed });
}

export async function POST(request: Request) {
  const input = await request.json().catch(() => ({}));
  return NextResponse.json({ ok: true, item: { id: input.id || `material-job-${Date.now()}`, ...input, status: "requested", createdAt: new Date().toISOString() }, message: "Materialmeldung gespeichert und Nachbestellung vorbereitet." });
}
