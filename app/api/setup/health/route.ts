import { NextResponse } from "next/server";
import { getBackendHealth } from "@/lib/backend";
import { getSupabaseConfig } from "@/lib/supabase-rest";
import { requireApiRole } from "@/lib/api-security";

export async function GET() {
  const auth = await requireApiRole(["service_admin", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const cfg = getSupabaseConfig();
  const checks: Record<string, unknown> = {
    backend: getBackendHealth(),
    configuration: {
      supabaseUrl: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
      anonKey: Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
      serviceRoleKey: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
      sessionSecret: Boolean(process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32),
      mode: process.env.NEXT_PUBLIC_BACKEND_MODE || "demo-local"
    },
    databaseReachable: false,
    storageReachable: false
  };
  if (cfg?.url && cfg.serviceRoleKey) {
    try {
      const database = await fetch(`${cfg.url}/rest/v1/organizations?select=id&limit=1`, { headers: { apikey: cfg.serviceRoleKey, authorization: `Bearer ${cfg.serviceRoleKey}` }, cache: "no-store" });
      checks.databaseReachable = database.ok;
      const storage = await fetch(`${cfg.url}/storage/v1/bucket`, { headers: { apikey: cfg.serviceRoleKey, authorization: `Bearer ${cfg.serviceRoleKey}` }, cache: "no-store" });
      checks.storageReachable = storage.ok;
    } catch {
      checks.databaseReachable = false;
      checks.storageReachable = false;
    }
  }
  return NextResponse.json({ ok: true, checks });
}
