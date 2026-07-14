import { getSupabaseConfig, hasSupabaseServer } from "./supabase-rest";

export type RuntimeBackendMode = "demo-local" | "supabase-pilot";

export function getRuntimeBackendMode(): RuntimeBackendMode {
  return process.env.NEXT_PUBLIC_BACKEND_MODE === "supabase-pilot" ? "supabase-pilot" : "demo-local";
}

export function isSupabaseRuntime() {
  return getRuntimeBackendMode() === "supabase-pilot";
}

export function isSupabaseReady() {
  const cfg = getSupabaseConfig();
  return Boolean(cfg?.url && cfg.anonKey && cfg.serviceRoleKey);
}

export function isDemoFallbackDisabled() {
  return process.env.DEMO_FALLBACK === "disabled" || process.env.NEXT_PUBLIC_DEMO_FALLBACK === "disabled" || process.env.REQUIRE_SUPABASE === "true";
}

export function canUseDemoFallback() {
  if (isDemoFallbackDisabled()) return false;
  if (process.env.NODE_ENV === "production" && isSupabaseRuntime()) return false;
  return true;
}

export function requireSupabaseConfigured(context = "Supabase") {
  if (!isSupabaseRuntime()) return;
  if (!hasSupabaseServer()) {
    throw new Error(`${context}: NEXT_PUBLIC_BACKEND_MODE=supabase-pilot ist aktiv, aber Supabase ist nicht vollständig konfiguriert.`);
  }
}

export function shouldFailInsteadOfFallback() {
  return isSupabaseRuntime() && !canUseDemoFallback();
}

export function productionModeSummary() {
  return {
    backendMode: getRuntimeBackendMode(),
    supabaseConfigured: isSupabaseReady(),
    demoFallbackAllowed: canUseDemoFallback(),
    strictAuth: process.env.NODE_ENV === "production" || process.env.AUTH_GUARD !== "off",
    strictProof: process.env.PROOF_ENFORCEMENT_MODE === "strict" || process.env.NEXT_PUBLIC_PROOF_ENFORCEMENT_MODE === "strict",
    strictRls: process.env.RLS_TEST_MODE === "strict",
    appUrl: process.env.NEXT_PUBLIC_APP_URL || null
  };
}
