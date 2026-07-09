import { NextResponse } from "next/server";
import { apiOk } from "@/lib/api-response";

export async function GET() {
  const checks = {
    appUrl: process.env.NEXT_PUBLIC_APP_URL || null,
    backendMode: process.env.NEXT_PUBLIC_BACKEND_MODE || "demo",
    supabaseUrlSet: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
    supabaseServiceRoleSet: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
    authGuard: process.env.AUTH_GUARD || "relaxed",
    demoFallback: process.env.DEMO_FALLBACK || "enabled",
    proofMode: process.env.PROOF_ENFORCEMENT_MODE || "warning",
    webhookSecretSet: Boolean(process.env.WEBHOOK_SIGNING_SECRET),
    node: process.version,
    timestamp: new Date().toISOString()
  };
  const score = [checks.appUrl, checks.supabaseUrlSet, checks.supabaseServiceRoleSet, checks.authGuard === "strict", checks.demoFallback === "disabled", checks.webhookSecretSet].filter(Boolean).length;
  return NextResponse.json(apiOk({ score, checks }, "Deployment-Healthcheck ausgeführt"));
}
