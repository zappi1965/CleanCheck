import { NextResponse } from "next/server";
import { readPilotState } from "@/lib/pilot-store";
import { getAttentionItems } from "@/lib/value-features";

export async function GET() {
  const state = await readPilotState();
  return NextResponse.json({ ok: true, items: getAttentionItems(state) });
}
