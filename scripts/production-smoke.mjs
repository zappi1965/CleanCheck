import { existsSync, readFileSync } from "node:fs";

const requiredEnv = [
  "NEXT_PUBLIC_BACKEND_MODE",
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "AUTH_GUARD",
  "PROOF_ENFORCEMENT_MODE"
];

const missingEnv = requiredEnv.filter((key) => !process.env[key]);
const sqlFiles = [
  "database/schema.sql",
  "database/supabase-pilot.sql",
  "database/pilot-seed.sql",
  "database/production-hardening.sql",
  "database/production-core.sql",
  "database/production-readiness.sql"
];
const missingFiles = sqlFiles.filter((file) => !existsSync(file));
const packageJson = JSON.parse(readFileSync("package.json", "utf8"));

const report = {
  okForLocalCodeReview: missingFiles.length === 0 && Boolean(packageJson.scripts?.test),
  okForLiveProduction: missingEnv.length === 0 && missingFiles.length === 0,
  missingEnv,
  missingFiles,
  requiredManualChecks: [
    "Supabase SQL-Migrationen live ausführen",
    "RLS-Testmatrix mit echten Auth-JWTs ausführen",
    "Storage Bucket Policies mit echten Uploads prüfen",
    "E-Mail Provider live testen",
    "Juristische Prüfung: Datenschutzerklärung, AVV, TOMs, Löschkonzept"
  ]
};

console.log(JSON.stringify(report, null, 2));
if (missingFiles.length) process.exit(1);
