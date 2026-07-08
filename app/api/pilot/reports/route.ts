import { NextResponse } from "next/server";
import { readPilotReports, updatePilotReport } from "@/lib/pilot-store";

export async function GET() {
  return NextResponse.json(await readPilotReports());
}

export async function PATCH(request: Request) {
  const { id, patch } = await request.json();
  if (!id) return NextResponse.json({ ok: false, message: "Bericht-ID fehlt." }, { status: 400 });
  const report = await updatePilotReport(id, patch || {});
  return report ? NextResponse.json(report) : NextResponse.json({ ok: false, message: "Bericht nicht gefunden." }, { status: 404 });
}
