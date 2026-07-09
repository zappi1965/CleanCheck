import { NextResponse } from "next/server";
import { cleanCheckRelease, releaseNotes } from "@/lib/release";

export async function GET() {
  return NextResponse.json({ ok: true, release: cleanCheckRelease, notes: releaseNotes });
}
