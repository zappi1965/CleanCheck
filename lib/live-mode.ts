export type RuntimeMode = "demo" | "pilot" | "live";
export type LiveCheckTone = "success" | "warning" | "danger" | "info";

export type LiveModeCheck = {
  id: string;
  label: string;
  status: "pass" | "warn" | "fail";
  detail: string;
  action?: string;
};

export function getRuntimeMode(): RuntimeMode {
  const backend = process.env.NEXT_PUBLIC_BACKEND_MODE || process.env.BACKEND_MODE || "demo";
  if (backend === "supabase" || backend === "live") return "live";
  if (backend.includes("supabase")) return "pilot";
  return "demo";
}

export function isProductionStrict() {
  return process.env.NODE_ENV === "production" || process.env.AUTH_GUARD !== "off";
}

export function requireLiveService(feature: string) {
  const mode = getRuntimeMode();
  const hasSupabase = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY && process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (mode === "live" && !hasSupabase) {
    return {
      ok: false as const,
      code: "live_service_missing",
      message: `${feature} ist im Live-Modus blockiert, weil Supabase noch nicht vollständig konfiguriert ist.`,
      action: "NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY und SUPABASE_SERVICE_ROLE_KEY setzen."
    };
  }
  if (process.env.DEMO_FALLBACK === "disabled" && mode === "demo") {
    return {
      ok: false as const,
      code: "demo_fallback_disabled",
      message: `${feature} ist blockiert, weil Demo-Fallback deaktiviert ist.`,
      action: "Backend-Modus auf supabase-pilot/live setzen oder Demo-Fallback bewusst erlauben."
    };
  }
  return { ok: true as const, mode };
}

export function liveModeChecks(): LiveModeCheck[] {
  const mode = getRuntimeMode();
  const supabaseUrl = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const anon = Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const service = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
  const appUrl = Boolean(process.env.NEXT_PUBLIC_APP_URL);
  const authStrict = process.env.NODE_ENV === "production" || process.env.AUTH_GUARD !== "off";
  const demoDisabled = process.env.DEMO_FALLBACK === "disabled";
  const resend = Boolean(process.env.RESEND_API_KEY);
  return [
    { id: "mode", label: "Backend-Modus", status: mode === "demo" ? "warn" : "pass", detail: `Aktuell: ${mode}`, action: mode === "demo" ? "Für Pilot NEXT_PUBLIC_BACKEND_MODE=supabase-pilot setzen." : undefined },
    { id: "supabase_url", label: "Supabase URL", status: supabaseUrl ? "pass" : "fail", detail: supabaseUrl ? "gesetzt" : "fehlt", action: "Supabase Project URL in ENV setzen." },
    { id: "anon_key", label: "Supabase Anon Key", status: anon ? "pass" : "fail", detail: anon ? "gesetzt" : "fehlt", action: "Anon Key in ENV setzen." },
    { id: "service_key", label: "Service Role Key", status: service ? "pass" : "fail", detail: service ? "gesetzt" : "fehlt", action: "Service Role Key nur serverseitig setzen." },
    { id: "auth", label: "Auth Guard", status: authStrict ? "pass" : "warn", detail: authStrict ? "strict" : "nur lokal explizit deaktiviert", action: "AUTH_GUARD darf in Live nicht auf off stehen." },
    { id: "fallback", label: "Demo-Fallback", status: demoDisabled ? "pass" : "warn", detail: demoDisabled ? "deaktiviert" : "aktiv", action: "DEMO_FALLBACK=disabled für Live setzen." },
    { id: "app_url", label: "App URL", status: appUrl ? "pass" : "warn", detail: appUrl ? process.env.NEXT_PUBLIC_APP_URL! : "fehlt", action: "NEXT_PUBLIC_APP_URL auf Live-Domain setzen." },
    { id: "mail", label: "Mailprovider", status: resend ? "pass" : "warn", detail: resend ? "RESEND_API_KEY gesetzt" : "optional noch nicht verbunden", action: "Für echte Einladungen/Reports RESEND_API_KEY setzen." }
  ];
}

export function liveModeScore() {
  const checks = liveModeChecks();
  const pass = checks.filter((item) => item.status === "pass").length;
  return Math.round((pass / checks.length) * 100);
}
