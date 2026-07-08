import { NextResponse } from "next/server";
import { readPilotState } from "@/lib/pilot-store";
import { createReportHtmlFromState } from "@/lib/report-renderer";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const state = await readPilotState();
  return new NextResponse(createReportHtmlFromState(state, id), { headers: { "content-type": "text/html; charset=utf-8" } });
}
