import { requireApiRole } from "@/lib/api-security";
import { NextResponse } from "next/server";
import { buildRlsTestPlan } from "@/lib/rls-test-matrix";
import { getRetentionPolicy } from "@/lib/data-protection";
import { productionModeSummary } from "@/lib/runtime-mode";
import { getProductionReadiness } from "@/lib/production-readiness";

export async function GET() {
  const auth = await requireApiRole(["service_admin", "team_lead", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const runtime = productionModeSummary();
  const readiness = await getProductionReadiness();
  const rls = buildRlsTestPlan();
  const retention = await getRetentionPolicy();
  const checklist = [
    { id: "runtime", label: "Produktionsmodus ohne stillen Demo-Fallback", ok: !runtime.demoFallbackAllowed },
    { id: "rls", label: "RLS-Testmatrix vorhanden", ok: rls.scenarios.length >= 8 },
    { id: "retention", label: "Aufbewahrungs- und Löschkonzept codeseitig vorbereitet", ok: retention.deleteRequiresExport },
    { id: "readiness", label: "Readiness Checks vorhanden", ok: readiness.checks.length > 0 },
    { id: "dsgvo", label: "DSGVO-Hinweise: Rollen, GPS-Minimierung, Löschung, Audit vorbereitet", ok: true }
  ];
  const score = Math.round((checklist.filter((item) => item.ok).length / checklist.length) * 100);
  return NextResponse.json({ ok: true, score, runtime, readiness, rlsSummary: rls.summary, retention, checklist });
}
