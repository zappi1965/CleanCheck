import { NextResponse } from "next/server";
import { generateSmartSetupPlan } from "@/lib/value-features";
import { SmartSetupInputSchema, parseOrThrow, safeJsonError } from "@/lib/validators";
import { requireApiRole } from "@/lib/api-security";
import { appendJsonItem } from "@/lib/server-store";
import { hasSupabaseServer, supabaseRest } from "@/lib/supabase-rest";
import { shouldFailInsteadOfFallback } from "@/lib/runtime-mode";

export async function POST(request: Request) {
  const auth = await requireApiRole(["service_admin", "team_lead", "platform_admin"]);
  if (!auth.ok && process.env.AUTH_GUARD === "strict") return auth.response;
  try {
    const input = parseOrThrow(SmartSetupInputSchema, await request.json().catch(() => ({})));
    const plan = generateSmartSetupPlan(input);
    const run = { id: `setup-${Date.now()}`, input, plan, organizationId: auth.ok ? auth.session.organizationId : "demo", createdAt: new Date().toISOString(), status: "draft" };
    await appendJsonItem("smart-setup-runs.json", run, []);
    if (hasSupabaseServer()) {
      try {
        await supabaseRest("/rest/v1/setup_wizard_runs", { method: "POST", body: JSON.stringify({
          external_id: run.id,
          organization_id: auth.ok ? auth.session.organizationId : "00000000-0000-0000-0000-000000000001",
          input,
          generated_plan: plan,
          status: "draft"
        }) });
      } catch (error) {
        if (shouldFailInsteadOfFallback()) throw error;
      }
    }
    return NextResponse.json({ ok: true, plan, run });
  } catch (error) {
    return NextResponse.json({ ok: false, message: safeJsonError(error) }, { status: 400 });
  }
}
