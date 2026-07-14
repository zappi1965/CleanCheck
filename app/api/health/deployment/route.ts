import { NextResponse } from "next/server";
import { apiOk } from "@/lib/api-response";
import { cleanCheckRelease } from "@/lib/release";

export async function GET() {
  return NextResponse.json(apiOk({
    status: "ok",
    release: cleanCheckRelease.buildLabel,
    stage: cleanCheckRelease.stage,
    timestamp: new Date().toISOString()
  }, "CleanCheck ist erreichbar."), {
    headers: { "cache-control": "no-store, max-age=0" }
  });
}
