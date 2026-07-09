import { NextResponse } from "next/server";
import { reportTemplates } from "@/lib/report-templates";

export async function GET() {
  return NextResponse.json({ ok: true, items: reportTemplates });
}

export async function POST(request: Request) {
  const input = await request.json().catch(() => ({}));
  return NextResponse.json({ ok: true, item: { id: input.id || `tpl-${Date.now()}`, ...input, updatedAt: new Date().toISOString() }, message: "Berichtsvorlage vorbereitet." });
}
