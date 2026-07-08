import { NextResponse } from "next/server";
import { readAdminResource, isAdminResource } from "@/lib/pilot-resources";
import { readPilotState } from "@/lib/pilot-store";

function csvEscape(value: unknown) {
  const text = value == null ? "" : typeof value === "object" ? JSON.stringify(value) : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

function toCsv(rows: Record<string, unknown>[]) {
  const columns = Array.from(new Set(rows.flatMap((row) => Object.keys(row))));
  return [columns.map(csvEscape).join(","), ...rows.map((row) => columns.map((col) => csvEscape(row[col])).join(","))].join("\n");
}

export async function GET(_request: Request, { params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params;
  let rows: Record<string, unknown>[] = [];
  if (isAdminResource(resource)) rows = await readAdminResource(resource);
  else {
    const state = await readPilotState();
    if (resource === "defects") rows = state.defects as unknown as Record<string, unknown>[];
    if (resource === "reports") rows = state.reports as unknown as Record<string, unknown>[];
    if (resource === "audit-log") rows = state.auditLogs as unknown as Record<string, unknown>[];
    if (resource === "shifts") rows = state.shifts as unknown as Record<string, unknown>[];
  }
  if (!rows.length) return NextResponse.json({ ok: false, message: "Unbekannte oder leere Export-Ressource." }, { status: 404 });
  const csv = toCsv(rows);
  return new NextResponse(csv, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename=cleancheck-${resource}.csv` } });
}
