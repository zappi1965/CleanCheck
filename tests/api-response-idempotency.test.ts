import test from "node:test";
import assert from "node:assert/strict";
import { apiError, apiOk } from "../lib/api-response";
import { clearIdempotencyStore, createIdempotencyKey, runIdempotently } from "../lib/idempotency";

test("api envelopes use stable ok/error shapes", () => {
  const ok = apiOk({ saved: true }, "Gespeichert", "req_test");
  assert.equal(ok.ok, true);
  assert.equal(ok.requestId, "req_test");
  assert.equal(ok.data.saved, true);

  const error = apiError("permission_denied", "Keine Berechtigung", 403, "Rolle prüfen", "req_err");
  assert.equal(error.ok, false);
  assert.equal(error.status, 403);
  assert.equal(error.action, "Rolle prüfen");
});

test("idempotency keys deduplicate critical operations", async () => {
  clearIdempotencyStore();
  const key = createIdempotencyKey("report.complete", { shiftId: "shift-today" });
  let calls = 0;
  const first = await runIdempotently(key, async () => ({ id: `result-${++calls}` }));
  const second = await runIdempotently(key, async () => ({ id: `result-${++calls}` }));
  assert.equal(first.id, second.id);
  assert.equal(calls, 1);
});
