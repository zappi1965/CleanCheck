import { promises as fs } from "fs";
import path from "path";

const root = path.join(process.cwd(), ".demo-db");
const locks = new Map<string, Promise<void>>();

async function ensureRoot() {
  await fs.mkdir(root, { recursive: true });
}

export function storePath(name: string) {
  const safe = name.replace(/[^a-z0-9_.-]/gi, "_");
  return path.join(root, safe.endsWith(".json") ? safe : `${safe}.json`);
}

async function withFileLock<T>(name: string, operation: () => Promise<T>): Promise<T> {
  const key = storePath(name);
  const previous = locks.get(key) || Promise.resolve();
  let release!: () => void;
  const current = new Promise<void>((resolve) => { release = resolve; });
  locks.set(key, previous.then(() => current));
  await previous;
  try {
    return await operation();
  } finally {
    release();
    if (locks.get(key) === current) locks.delete(key);
  }
}

export async function readJsonFile<T>(name: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(storePath(name), "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJsonFileUnlocked<T>(name: string, data: T) {
  await ensureRoot();
  const target = storePath(name);
  const temporary = `${target}.${process.pid}.${Date.now()}.${Math.random().toString(16).slice(2)}.tmp`;
  await fs.writeFile(temporary, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(temporary, target);
  return data;
}

export async function writeJsonFile<T>(name: string, data: T) {
  return withFileLock(name, () => writeJsonFileUnlocked(name, data));
}

export async function appendJsonItem<T extends { id?: string }>(name: string, item: T, fallback: T[] = []) {
  return withFileLock(name, async () => {
    const current = await readJsonFile<T[]>(name, fallback);
    const next = [item, ...current.filter((existing) => !item.id || existing.id !== item.id)];
    await writeJsonFileUnlocked(name, next);
    return item;
  });
}

export async function updateJsonItem<T extends { id: string }>(name: string, id: string, patch: Partial<T>, fallback: T[] = []) {
  return withFileLock(name, async () => {
    const current = await readJsonFile<T[]>(name, fallback);
    const next = current.map((item) => (item.id === id ? { ...item, ...patch } : item));
    await writeJsonFileUnlocked(name, next);
    return next.find((item) => item.id === id) || null;
  });
}
