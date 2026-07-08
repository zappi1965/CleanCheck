import { NextResponse } from "next/server";
import { readPilotState } from "@/lib/pilot-store";
import { appendJsonItem, readJsonFile } from "@/lib/server-store";
import { createReportSnapshot } from "@/lib/report-snapshots";
import { hasSupabaseServer, supabaseRest } from "@/lib/supabase-rest";
import { shouldFailInsteadOfFallback } from "@/lib/runtime-mode";
import { requireApiRole } from "@/lib/api-security";

export async function GET() {
  const auth = await requireApiRole(["service_admin", "team_lead", "customer", "property_manager", "platform_admin"]);
  if (!auth.ok && process.env.AUTH_GUARD === "strict") return auth.response;
  return NextResponse.json({ ok: true, snapshots: await readJsonFile("report-snapshots.json", []) });
}

export async function POST(request: Request) {
  const auth = await requireApiRole(["service_admin", "team_lead", "platform_admin"]);
  if (!auth.ok && process.env.AUTH_GUARD === "strict") return auth.response;
  const body = await request.json().catch(() => ({}));
  const state = body.state?.shifts ? body.state : await readPilotState();
  const snapshot = createReportSnapshot(state, String(body.shiftId || "shift-today"));
  await appendJsonItem("report-snapshots.json", snapshot, []);
  if (hasSupabaseServer()) {
    try {
      await supabaseRest("/rest/v1/report_snapshots", { method: "POST", body: JSON.stringify({
        external_id: snapshot.id,
        organization_id: auth.ok ? auth.session.organizationId : "00000000-0000-0000-0000-000000000001",
        shift_external_id: snapshot.shiftId,
        report_external_id: snapshot.reportId,
        snapshot_payload: snapshot,
        status: "created"
      }) });
    } catch (error) {
      if (shouldFailInsteadOfFallback()) throw error;
    }
  }
  return NextResponse.json({ ok: true, snapshot });
}
