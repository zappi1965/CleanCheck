import test from "node:test";
import assert from "node:assert/strict";
import { consumeRateLimit, requestFingerprint } from "../lib/rate-limit";

test("requests beyond the limit are rejected until the window resets", () => {
  const key = `test:${crypto.randomUUID()}`;
  assert.equal(consumeRateLimit(key, 2, 60_000).allowed, true);
  assert.equal(consumeRateLimit(key, 2, 60_000).allowed, true);
  const blocked = consumeRateLimit(key, 2, 60_000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds >= 1);
});

test("expired buckets are reset instead of blocking forever", async () => {
  const key = `test:${crypto.randomUUID()}`;
  assert.equal(consumeRateLimit(key, 1, 10).allowed, true);
  assert.equal(consumeRateLimit(key, 1, 10).allowed, false);
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.equal(consumeRateLimit(key, 1, 10).allowed, true);
});

test("fingerprint uses the first forwarded address per scope", () => {
  const request = new Request("http://localhost/api/test", { headers: { "x-forwarded-for": "203.0.113.7, 10.0.0.1" } });
  assert.equal(requestFingerprint(request, "login"), "login:203.0.113.7");
  assert.equal(requestFingerprint(new Request("http://localhost/api/test"), "login"), "login:unknown");
});
