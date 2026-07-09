import { createHash } from "crypto";

type IdempotencyEntry<T> = {
  key: string;
  value: T;
  createdAt: number;
};

const memoryStore = new Map<string, IdempotencyEntry<unknown>>();
const DEFAULT_TTL_MS = 15 * 60 * 1000;

export function createIdempotencyKey(scope: string, payload: unknown) {
  const hash = createHash("sha256").update(JSON.stringify(payload)).digest("hex").slice(0, 24);
  return `${scope}:${hash}`;
}

export function getIdempotentResult<T>(key: string, ttlMs = DEFAULT_TTL_MS): T | null {
  const entry = memoryStore.get(key) as IdempotencyEntry<T> | undefined;
  if (!entry) return null;
  if (Date.now() - entry.createdAt > ttlMs) {
    memoryStore.delete(key);
    return null;
  }
  return entry.value;
}

export function setIdempotentResult<T>(key: string, value: T): T {
  memoryStore.set(key, { key, value, createdAt: Date.now() });
  return value;
}

export async function runIdempotently<T>(key: string, fn: () => Promise<T> | T, ttlMs = DEFAULT_TTL_MS): Promise<T> {
  const existing = getIdempotentResult<T>(key, ttlMs);
  if (existing) return existing;
  const result = await fn();
  return setIdempotentResult(key, result);
}

export function clearIdempotencyStore() {
  memoryStore.clear();
}
