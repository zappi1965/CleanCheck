export type BackendMode = "demo-local" | "supabase-pilot";

export const backendMode: BackendMode = process.env.NEXT_PUBLIC_BACKEND_MODE === "supabase-pilot" ? "supabase-pilot" : "demo-local";

export type BackendHealth = {
  mode: BackendMode;
  auth: "demo-cookie" | "supabase-auth";
  database: "local-json" | "supabase-postgres";
  storage: "local-public" | "supabase-storage";
  pdf: "server-generated-basic-pdf";
  notifications: "demo-log" | "provider-adapter-ready";
};

export function getBackendHealth(): BackendHealth {
  const hasSupabase = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY && process.env.SUPABASE_SERVICE_ROLE_KEY);
  return {
    mode: hasSupabase ? "supabase-pilot" : backendMode,
    auth: hasSupabase ? "supabase-auth" : "demo-cookie",
    database: hasSupabase ? "supabase-postgres" : "local-json",
    storage: hasSupabase ? "supabase-storage" : "local-public",
    pdf: "server-generated-basic-pdf",
    notifications: hasSupabase ? "provider-adapter-ready" : "demo-log"
  };
}

export type BackendAdapter = {
  name: string;
  readState?: () => Promise<unknown>;
  writeState?: (state: unknown) => Promise<void>;
};

export const demoBackendAdapter: BackendAdapter = {
  name: "demo-local",
  async readState() {
    const response = await fetch("/api/demo-state", { cache: "no-store" });
    return response.json();
  },
  async writeState(state) {
    await fetch("/api/demo-state", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(state) });
  }
};

export const supabasePilotNotes = {
  env: ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY"],
  firstTables: ["organizations", "profiles", "organization_members", "customers", "objects", "object_areas", "checklists", "checklist_tasks", "shifts", "shift_tasks", "checkins", "photos", "defects", "reports", "audit_logs", "leads"],
  storageBuckets: ["photos", "voice-notes", "signatures", "reports"],
  activeApiRoutes: ["/api/auth/login", "/api/leads", "/api/storage/upload", "/api/reports/[id]/pdf", "/api/qr/[objectId]", "/api/pilot/shifts", "/api/pilot/defects", "/api/pilot/reports"],
  rule: "RLS immer organization_id-basiert plus Objekt-/Rollenfilter. Auftraggeber sehen nur eigene/freigegebene Daten. Mitarbeiter sehen keine Kundenbewertungen."
};
