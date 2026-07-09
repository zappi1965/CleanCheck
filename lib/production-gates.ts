import { productionModeSummary } from "./runtime-mode";

export type ProductionGate = {
  id: string;
  label: string;
  passed: boolean;
  severity: "blocker" | "warning" | "info";
  action: string;
};

export function getProductionGates(): ProductionGate[] {
  const runtime = productionModeSummary();
  const isProd = process.env.NODE_ENV === "production";
  return [
    { id: "app-url", label: "NEXT_PUBLIC_APP_URL gesetzt", passed: Boolean(runtime.appUrl && runtime.appUrl.startsWith("https://")), severity: "blocker", action: "In Vercel/Railway die finale HTTPS-Domain setzen." },
    { id: "backend-live", label: "Backend-Modus Supabase", passed: runtime.backendMode === "supabase-pilot", severity: isProd ? "blocker" : "warning", action: "NEXT_PUBLIC_BACKEND_MODE=supabase-pilot setzen." },
    { id: "supabase-config", label: "Supabase vollständig konfiguriert", passed: runtime.supabaseConfigured, severity: "blocker", action: "Supabase URL, Anon Key und Service Role Key setzen." },
    { id: "no-demo-fallback", label: "Demo-Fallback deaktiviert", passed: !runtime.demoFallbackAllowed, severity: "blocker", action: "DEMO_FALLBACK=disabled und REQUIRE_SUPABASE=true setzen." },
    { id: "strict-auth", label: "Strikter Auth-Guard", passed: runtime.strictAuth, severity: "blocker", action: "AUTH_GUARD=strict setzen." },
    { id: "strict-proof", label: "Nachweisregeln strikt", passed: runtime.strictProof, severity: "warning", action: "PROOF_ENFORCEMENT_MODE=strict setzen." },
    { id: "rls-strict", label: "RLS-Testmodus strikt", passed: runtime.strictRls, severity: "warning", action: "RLS_TEST_MODE=strict setzen und Live-Testmatrix ausführen." }
  ];
}

export function productionGateSummary() {
  const gates = getProductionGates();
  const blockers = gates.filter((gate) => gate.severity === "blocker" && !gate.passed);
  const warnings = gates.filter((gate) => gate.severity === "warning" && !gate.passed);
  const score = Math.round((gates.filter((gate) => gate.passed).length / gates.length) * 100);
  return { ok: blockers.length === 0, score, blockers, warnings, gates, runtime: productionModeSummary() };
}
