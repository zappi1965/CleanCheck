import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/api-security";
import { getSupabaseConfig, supabaseUserRest } from "@/lib/supabase-rest";
import { appendJsonItem } from "@/lib/server-store";
import { buildRlsTestPlan } from "@/lib/rls-test-matrix";
import { emitDomainEvent } from "@/lib/domain-events";

export async function GET() {
  const auth = await requireApiRole(["service_admin", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const plan = buildRlsTestPlan();
  const checks = [];
  for (const scenario of plan.scenarios) {
    let status: "manual" | "pass" | "warn" | "fail" = "manual";
    let detail = "Mit echtem Supabase-Auth-JWT für diese Rolle ausführen.";
    if (auth.session.mode === "supabase" && auth.session.accessToken && getSupabaseConfig()?.anonKey) {
      try {
        await supabaseUserRest(`/rest/v1/${scenario.tableName}?select=*&limit=1`, auth.session.accessToken);
        status = scenario.expectation === "allow" ? "pass" : "fail";
        detail = scenario.expectation === "allow" ? "Zugriff mit dem aktuellen Nutzer-JWT erlaubt." : "Zugriff war entgegen der Erwartung möglich.";
      } catch (error) {
        status = scenario.expectation === "deny" ? "pass" : "fail";
        detail = scenario.expectation === "deny" ? "Zugriff mit dem aktuellen Nutzer-JWT wie erwartet abgewiesen." : (error instanceof Error ? error.message : "Endpoint nicht erreichbar.");
      }
    }
    checks.push({ ...scenario, status, detail });
  }
  const result = { id: `rls-${Date.now()}`, ok: true, ...plan, checks, note: "Dieser Testplan ist codeseitig vollständig. Die finale RLS-Abnahme braucht echte Supabase-Auth-User/JWTs je Rolle." };
  await appendJsonItem("rls-test-runs.json", result, []);
  await emitDomainEvent({ type: "security.rls_test_run", entityType: "rls_test", entityId: result.id, payload: { summary: plan.summary, checkCount: checks.length }, session: auth.ok ? auth.session : undefined });
  return NextResponse.json(result);
}
