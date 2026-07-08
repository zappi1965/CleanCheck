import { NextResponse } from "next/server";
import { getBackendHealth, supabasePilotNotes } from "@/lib/backend";
import { getSupabaseConfig, hasSupabaseServer, supabaseRest } from "@/lib/supabase-rest";

export async function GET() {
  const cfg = getSupabaseConfig();
  const checks: Record<string, unknown> = {
    env: {
      NEXT_PUBLIC_SUPABASE_URL: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
      NEXT_PUBLIC_SUPABASE_ANON_KEY: Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
      SUPABASE_SERVICE_ROLE_KEY: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
      NEXT_PUBLIC_BACKEND_MODE: process.env.NEXT_PUBLIC_BACKEND_MODE || "demo-local"
    },
    backend: getBackendHealth(),
    supabaseConfigured: Boolean(cfg),
    supabaseServer: hasSupabaseServer(),
    notes: supabasePilotNotes
  };
  if (hasSupabaseServer()) {
    try {
      const orgs = await supabaseRest<Array<{ count: number }>>("/rest/v1/organizations?select=*&limit=1");
      checks.databaseReachable = Array.isArray(orgs);
      const buckets = await fetch(`${cfg!.url}/storage/v1/bucket`, { headers: { apikey: cfg!.serviceRoleKey!, authorization: `Bearer ${cfg!.serviceRoleKey!}` } });
      checks.storageReachable = buckets.ok;
    } catch (error) {
      checks.databaseReachable = false;
      checks.error = error instanceof Error ? error.message : "Supabase-Check fehlgeschlagen";
    }
  }
  return NextResponse.json(checks);
}
