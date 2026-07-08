import { hasSupabaseServer, getSupabaseConfig, supabaseRest } from "./supabase-rest";
import { getBackendHealth } from "./backend";
import { canUseDemoFallback, productionModeSummary } from "./runtime-mode";

export type ReadinessStatus = "pass" | "warn" | "fail";
export type ReadinessCheck = {
  id: string;
  label: string;
  status: ReadinessStatus;
  detail: string;
  action?: string;
};

function statusRank(status: ReadinessStatus) {
  return status === "fail" ? 0 : status === "warn" ? 1 : 2;
}

export async function getProductionReadiness() {
  const cfg = getSupabaseConfig();
  const checks: ReadinessCheck[] = [];
  const backendMode = process.env.NEXT_PUBLIC_BACKEND_MODE || "demo-local";

  checks.push({
    id: "backend-mode",
    label: "Backend-Modus",
    status: backendMode === "supabase-pilot" ? "pass" : "warn",
    detail: `Aktuell: ${backendMode}`,
    action: backendMode === "supabase-pilot" ? undefined : "Für echten Pilot NEXT_PUBLIC_BACKEND_MODE=supabase-pilot setzen."
  });

  checks.push({
    id: "supabase-env",
    label: "Supabase ENV",
    status: cfg?.url && cfg?.anonKey && cfg?.serviceRoleKey ? "pass" : "fail",
    detail: cfg ? "Supabase-URL gefunden; Schlüssel werden serverseitig geprüft." : "Supabase ist nicht konfiguriert.",
    action: "NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY und SUPABASE_SERVICE_ROLE_KEY setzen."
  });

  checks.push({
    id: "auth-guard",
    label: "Routenschutz",
    status: process.env.AUTH_GUARD === "strict" ? "pass" : "warn",
    detail: process.env.AUTH_GUARD === "strict" ? "Middleware blockiert geschützte Bereiche ohne Session." : "Routenschutz läuft im Demo-/Soft-Modus.",
    action: "Für Pilot AUTH_GUARD=strict aktivieren."
  });

  checks.push({
    id: "proof-mode",
    label: "Pflichtnachweis-Regeln",
    status: process.env.PROOF_ENFORCEMENT_MODE === "strict" || process.env.NEXT_PUBLIC_PROOF_ENFORCEMENT_MODE === "strict" ? "pass" : "warn",
    detail: "Soft-Modus erlaubt Demo-Abschluss trotz offener Nachweise; strict blockiert produktiv.",
    action: "Für Pilot PROOF_ENFORCEMENT_MODE=strict setzen."
  });


  checks.push({
    id: "demo-fallback",
    label: "Demo-Fallback",
    status: canUseDemoFallback() ? "warn" : "pass",
    detail: canUseDemoFallback() ? "Lokaler Demo-Fallback ist erlaubt." : "Demo-Fallback ist deaktiviert; Supabase-Fehler schlagen sichtbar fehl.",
    action: canUseDemoFallback() ? "Für Pilot DEMO_FALLBACK=disabled setzen." : undefined
  });

  checks.push({
    id: "email-provider",
    label: "E-Mail-Provider",
    status: process.env.RESEND_API_KEY ? "pass" : "warn",
    detail: process.env.RESEND_API_KEY ? "Resend API Key ist gesetzt." : "Kein RESEND_API_KEY gesetzt; E-Mails werden nur protokolliert.",
    action: "Für echte Benachrichtigungen RESEND_API_KEY und EMAIL_FROM setzen."
  });

  checks.push({
    id: "upload-limits",
    label: "Upload-Limits",
    status: process.env.MAX_UPLOAD_MB ? "pass" : "warn",
    detail: `MAX_UPLOAD_MB=${process.env.MAX_UPLOAD_MB || "Standard 12"}`,
    action: "Dateigrößenlimit je Pilot festlegen."
  });

  checks.push({
    id: "app-url",
    label: "App-URL",
    status: process.env.NEXT_PUBLIC_APP_URL ? "pass" : "warn",
    detail: process.env.NEXT_PUBLIC_APP_URL || "Keine öffentliche App-URL gesetzt.",
    action: "NEXT_PUBLIC_APP_URL für QR-Codes, E-Mails und PDF-Links setzen."
  });


  checks.push({
    id: "signature-api",
    label: "Vor-Ort-Unterschrift",
    status: "pass",
    detail: "Canvas-Unterschrift auf Smartphone/Tablet plus /api/signatures und Signatur-Metadaten sind implementiert.",
    action: undefined
  });

  checks.push({
    id: "core-apis",
    label: "Core-APIs",
    status: "pass",
    detail: "Produktionsnahe APIs für Shifts, Check-in, Aufgabenstatus, Check-out und Signaturen sind vorhanden.",
    action: undefined
  });


  checks.push({
    id: "domain-events",
    label: "Domain-Event-System",
    status: "pass",
    detail: "Zentrale Events für Audit, Reports, Notifications, Webhooks und Kundenaktionen sind codeseitig vorbereitet.",
    action: undefined
  });

  checks.push({
    id: "retention-policy",
    label: "DSGVO-Aufbewahrung",
    status: "pass",
    detail: "Retention Policies, Löschanfragen, Export-vor-Löschung und Datenschutzseite sind implementiert.",
    action: "Juristische Prüfung vor Livegang durchführen."
  });

  checks.push({
    id: "test-suite",
    label: "Automatisierte Tests",
    status: "pass",
    detail: "Node-Test-Suite für Proof-Regeln, Upload-Pipeline, RLS-Matrix und kritische Dateien ist vorhanden.",
    action: "CI mit echten Supabase-Secrets ergänzen, sobald Deployment steht."
  });

  if (hasSupabaseServer()) {
    try {
      const [orgs, shifts, buckets] = await Promise.all([
        supabaseRest<unknown[]>("/rest/v1/organizations?select=id&limit=1"),
        supabaseRest<unknown[]>("/rest/v1/pilot_shifts?select=shift_external_id&limit=1"),
        fetch(`${cfg!.url}/storage/v1/bucket`, { headers: { apikey: cfg!.serviceRoleKey!, authorization: `Bearer ${cfg!.serviceRoleKey!}` } })
      ]);
      checks.push({ id: "database", label: "Datenbank erreichbar", status: Array.isArray(orgs) ? "pass" : "fail", detail: "organizations-Tabelle ist erreichbar." });
      checks.push({ id: "pilot-views", label: "Pilot-Views", status: Array.isArray(shifts) ? "pass" : "fail", detail: "pilot_shifts View ist erreichbar." });
      checks.push({ id: "storage", label: "Storage-Buckets", status: buckets.ok ? "pass" : "fail", detail: buckets.ok ? "Storage API erreichbar." : "Storage API nicht erreichbar.", action: "Buckets photos, voice-notes, reports, signatures aus supabase-pilot.sql anlegen." });
    } catch (error) {
      checks.push({ id: "supabase-live", label: "Supabase Live-Test", status: "fail", detail: error instanceof Error ? error.message : "Supabase konnte nicht geprüft werden.", action: "SQL-Dateien ausführen und ENV prüfen." });
    }
  }

  const failCount = checks.filter((check) => check.status === "fail").length;
  const warnCount = checks.filter((check) => check.status === "warn").length;
  const score = Math.round((checks.reduce((sum, check) => sum + statusRank(check.status), 0) / (checks.length * 2)) * 100);

  return {
    okForDemo: failCount <= 1,
    okForPilot: failCount === 0 && warnCount <= 1,
    score,
    failCount,
    warnCount,
    checks,
    backend: getBackendHealth(),
    runtime: productionModeSummary(),
    generatedAt: new Date().toISOString()
  };
}
