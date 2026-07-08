import { NextResponse } from "next/server";
import { appendJsonItem } from "@/lib/server-store";
import { hasSupabaseServer, supabaseRest } from "@/lib/supabase-rest";
import { requireApiSession } from "@/lib/api-security";

type QrScanEvent = {
  id: string;
  token: string;
  objectId?: string;
  shiftId?: string;
  result: "accepted" | "denied" | "invalid";
  message?: string;
  createdAt: string;
};

export async function POST(request: Request) {
  const auth = await requireApiSession();
  if (!auth.ok && process.env.AUTH_GUARD === "strict") return auth.response;
  const body = await request.json().catch(() => ({}));
  const event: QrScanEvent = {
    id: `qrscan-${Date.now()}`,
    token: String(body.token || ""),
    objectId: body.objectId ? String(body.objectId) : undefined,
    shiftId: body.shiftId ? String(body.shiftId) : undefined,
    result: ["accepted", "denied", "invalid"].includes(String(body.result)) ? body.result : "accepted",
    message: body.message ? String(body.message) : undefined,
    createdAt: new Date().toISOString()
  };
  await appendJsonItem("qr-scan-events.json", event, []);
  if (hasSupabaseServer()) {
    try {
      await supabaseRest("/rest/v1/qr_scan_events", { method: "POST", body: JSON.stringify({
        organization_id: auth.ok ? auth.session.organizationId : "00000000-0000-0000-0000-000000000001",
        result: event.result,
        error_message: event.message || null,
        scanned_by: auth.ok ? auth.session.userId : null,
        user_agent: request.headers.get("user-agent")
      }) });
    } catch {
      // Local event already persisted.
    }
  }
  return NextResponse.json({ ok: true, event });
}
