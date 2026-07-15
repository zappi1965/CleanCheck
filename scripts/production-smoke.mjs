import { existsSync, readFileSync } from "node:fs";

const requiredEnv = [
  "NEXT_PUBLIC_BACKEND_MODE",
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "SESSION_SECRET",
  "AUTH_GUARD",
  "DEMO_FALLBACK",
  "REQUIRE_SUPABASE",
  "RLS_TEST_MODE",
  "PROOF_ENFORCEMENT_MODE",
  "NEXT_PUBLIC_APP_URL"
];

const missingEnv = requiredEnv.filter((key) => !process.env[key]);
const unsafeEnv = [];
if (process.env.NEXT_PUBLIC_BACKEND_MODE && process.env.NEXT_PUBLIC_BACKEND_MODE !== "supabase-pilot") unsafeEnv.push("NEXT_PUBLIC_BACKEND_MODE must be supabase-pilot");
if (process.env.AUTH_GUARD && process.env.AUTH_GUARD !== "strict") unsafeEnv.push("AUTH_GUARD must be strict");
if (process.env.DEMO_FALLBACK && process.env.DEMO_FALLBACK !== "disabled") unsafeEnv.push("DEMO_FALLBACK must be disabled");
if (process.env.REQUIRE_SUPABASE && process.env.REQUIRE_SUPABASE !== "true") unsafeEnv.push("REQUIRE_SUPABASE must be true");
if (process.env.RLS_TEST_MODE && process.env.RLS_TEST_MODE !== "strict") unsafeEnv.push("RLS_TEST_MODE must be strict");
if (process.env.PROOF_ENFORCEMENT_MODE && process.env.PROOF_ENFORCEMENT_MODE !== "strict") unsafeEnv.push("PROOF_ENFORCEMENT_MODE must be strict");
if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length < 32) unsafeEnv.push("SESSION_SECRET must contain at least 32 characters");

const sqlFiles = [
  "database/schema.sql",
  "database/supabase-pilot.sql",
  "database/pilot-seed.sql",
  "database/production-hardening.sql",
  "database/production-core.sql",
  "database/production-readiness.sql",
  "database/production-qol-workflows.sql",
  "database/production-live-ops.sql",
  "database/production-pilot-experience.sql",
  "database/production-final-polish.sql",
  "database/production-analytics.sql",
  "database/migrations/20260714_modular_platform.sql",
  "database/migrations/20260714_production_pilot_hardening.sql"
];
const missingFiles = sqlFiles.filter((file) => !existsSync(file));
const packageJson = JSON.parse(readFileSync("package.json", "utf8"));

const report = {
  release: packageJson.version,
  okForLocalCodeReview: missingFiles.length === 0 && Boolean(packageJson.scripts?.verify) && Boolean(packageJson.scripts?.["smoke:security"]),
  okForLiveProduction: missingEnv.length === 0 && unsafeEnv.length === 0 && missingFiles.length === 0,
  missingEnv,
  unsafeEnv,
  missingFiles,
  requiredManualChecks: [
    "Migrationen zuerst in einem separaten Supabase-Stagingprojekt ausführen",
    "RLS-Testmatrix mit mindestens zwei Organisationen und echten Auth-JWTs ausführen",
    "Private Storage-Policies mit Upload, Download und verbotenen Fremdzugriffen prüfen",
    "E-Mail-, Passwort-Reset- und Berichtszustellung mit echten Providern testen",
    "npm audit --omit=dev in der Ziel-CI ausführen",
    "Datenschutz, AVV, TOMs, Löschkonzept und fachliche Hinweise prüfen"
  ]
};

console.log(JSON.stringify(report, null, 2));
if (missingFiles.length) process.exit(1);
