import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

function source(path: string) {
  return readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
}

test("pilot and signature writes never use demo UUIDs or service-role REST", () => {
  for (const file of ["lib/pilot-store.ts", "lib/signatures.ts", "lib/pilot-resources.ts"]) {
    const content = source(file);
    assert.doesNotMatch(content, /DEMO_[A-Z_]*UUID/);
    assert.doesNotMatch(content, /supabaseRest\s*\(/);
  }
});

test("sessions are signed and legacy unsigned cookies are rejected", () => {
  const content = source("lib/session.ts");
  assert.match(content, /HMAC/);
  assert.match(content, /raw\.split\("\."\)/);
  assert.match(content, /crypto\.subtle\.verify/);
});

test("private uploads are not written below public", () => {
  const upload = source("app/api/storage/upload/route.ts");
  const delivery = source("app/api/storage/file/route.ts");
  assert.match(upload, /\.demo-db["'], ["']uploads/);
  assert.doesNotMatch(upload, /public["'], ["']demo-uploads/);
  assert.match(delivery, /requireApiSession/);
  assert.ok(delivery.includes('"cache-control": "private, no-store"'));
});

test("hardening migration has tenant storage, auth bootstrap and append-only audit policies", () => {
  const sql = source("database/migrations/20260714_production_pilot_hardening.sql");
  assert.match(sql, /cc_storage_path_org/);
  assert.match(sql, /profiles_self_or_org_admin_select/);
  assert.match(sql, /organization_members_self_or_admin_select/);
  assert.match(sql, /storage_files_tenant_select/);
  assert.match(sql, /signatures_assignee_insert/);
  assert.match(sql, /revoke update, delete on audit_logs from authenticated/i);
  assert.doesNotMatch(sql, /for select using \(bucket_id in \('photos','voice-notes','signatures','reports'\)\)/i);
});

test("offline sync executes typed actions instead of accepting a full browser snapshot", () => {
  const route = source("app/api/sync/queue/route.ts");
  const state = source("lib/demo-state.ts");
  assert.match(route, /item\.type === "checkin"/);
  assert.match(route, /item\.type === "task"/);
  assert.match(route, /item\.type === "checkout"/);
  assert.doesNotMatch(state, /body:\s*JSON\.stringify\(state\)/);
});
