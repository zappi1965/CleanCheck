import { NextResponse } from "next/server";
import { readAdminResource, isAdminResource } from "@/lib/pilot-resources";
import { readPilotState } from "@/lib/pilot-store";
import { requireApiRole, scopeDemoState } from "@/lib/api-security";

function neutralizeSpreadsheetFormula(value: string) {
  const trimmed = value.trimStart();
  return /^[=+\-@]/.test(trimmed) ? `'${value}` : value;
}

function csvEscape(value: unknown) {
  const raw = value == null ? "" : typeof value === "object" ? JSON.stringify(value) : String(value);
  const text = neutralizeSpreadsheetFormula(raw.replace(/[\u0000-\u001f\u007f]/g, " "));
  return `"${text.replace(/"/g, '""')}"`;
}

function toCsv(rows: Record<string, unknown>[]) {
  const columns = Array.from(new Set(rows.flatMap((row) => Object.keys(row)))).slice(0, 100);
  return [`\ufeff${columns.map(csvEscape).join(",")}`, ...rows.slice(0, 20_000).map((row) => columns.map((col) => csvEscape(row[col])).join(","))].join("\r\n");
}

function scopedAdminRows(rows: Record<string, unknown>[], organizationId: string, platform: boolean) {
  if (platform) return rows;
  return rows.filter((row) => {
    const organization = row.organizationId ?? row.organization_id;
    return organization == null || organization === organizationId;
  });
}

export async function GET(_request: Request, { params }: { params: Promise<{ resource: string }> }) {
  const auth = await requireApiRole(["team_lead", "service_admin", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const { resource } = await params;
  const allowed = new Set(["customers", "objects", "employees", "shifts", "defects", "reports", "audit-log"]);
  if (!allowed.has(resource)) return NextResponse.json({ ok: false, message: "Export-Ressource ist nicht freigegeben." }, { status: 404 });
  if (resource === "audit-log" && !["service_admin", "platform_admin"].includes(auth.session.role)) return NextResponse.json({ ok: false, message: "Audit-Exporte erfordern Administratorrechte." }, { status: 403 });

  let rows: Record<string, unknown>[] = [];
  if (isAdminResource(resource)) {
    rows = scopedAdminRows(await readAdminResource(resource), auth.session.organizationId, auth.session.role === "platform_admin");
  } else {
    const state = scopeDemoState(auth.session, await readPilotState(auth.session));
    if (resource === "defects") rows = state.defects as unknown as Record<string, unknown>[];
    if (resource === "reports") rows = state.reports as unknown as Record<string, unknown>[];
    if (resource === "audit-log") rows = state.auditLogs as unknown as Record<string, unknown>[];
    if (resource === "shifts") rows = state.shifts as unknown as Record<string, unknown>[];
  }
  if (!rows.length) return NextResponse.json({ ok: false, message: "Keine zugänglichen Daten für diesen Export." }, { status: 404 });
  const csv = toCsv(rows);
  const safeResource = resource.replace(/[^a-z0-9_-]/gi, "_");
  return new NextResponse(csv, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="cleancheck-${safeResource}.csv"`, "cache-control": "private, no-store", "x-content-type-options": "nosniff" } });
}
