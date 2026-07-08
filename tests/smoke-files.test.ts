import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const requiredFiles = [
  "database/schema.sql",
  "database/supabase-pilot.sql",
  "database/production-hardening.sql",
  "database/production-core.sql",
  "database/production-readiness.sql",
  "app/api/core/shifts/[id]/check-in/route.ts",
  "app/api/core/shifts/[id]/check-out/route.ts",
  "app/api/signatures/route.ts",
  "app/api/events/emit/route.ts"
];

test("production-critical files exist", () => {
  for (const file of requiredFiles) assert.equal(existsSync(file), true, file);
});

test("README documents live limitations", () => {
  const readme = readFileSync("README.md", "utf8");
  assert.match(readme, /Supabase/i);
  assert.match(readme, /DSGVO/i);
});
