import test from "node:test";
import assert from "node:assert/strict";
import { decodeSession, encodeSession, makeSession } from "../lib/session";
import { demoUsers } from "../lib/auth";

test("signed sessions survive roundtrip and reject tampering", async () => {
  process.env.SESSION_SECRET = "test-session-secret-with-at-least-thirty-two-characters";
  const session = makeSession(demoUsers[1], "demo");
  const encoded = await encodeSession(session);
  assert.equal((await decodeSession(encoded))?.role, session.role);
  const [payload, signature] = encoded.split(".");
  const tamperedPayload = `${payload.slice(0, -1)}${payload.endsWith("a") ? "b" : "a"}`;
  assert.equal(await decodeSession(`${tamperedPayload}.${signature}`), null);
});

test("unsigned legacy base64 sessions are rejected", async () => {
  process.env.SESSION_SECRET = "test-session-secret-with-at-least-thirty-two-characters";
  const legacy = Buffer.from(JSON.stringify(makeSession(demoUsers[0], "demo"))).toString("base64url");
  assert.equal(await decodeSession(legacy), null);
});
