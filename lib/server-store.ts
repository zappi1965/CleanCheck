import { promises as fs } from "fs";
import path from "path";

const root = path.join(process.cwd(), ".demo-db");

async function ensureRoot() {
  await fs.mkdir(root, { recursive: true });
}

export function storePath(name: string) {
  const safe = name.replace(/[^a-z0-9_.-]/gi, "_");
  return path.join(root, safe.endsWith(".json") ? safe : `${safe}.json`);
}

export async function readJsonFile<T>(name: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(storePath(name), "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function writeJsonFile<T>(name: string, data: T) {
  await ensureRoot();
  await fs.writeFile(storePath(name), JSON.stringify(data, null, 2), "utf8");
  return data;
}

export async function appendJsonItem<T extends { id?: string }>(name: string, item: T, fallback: T[] = []) {
  const current = await readJsonFile<T[]>(name, fallback);
  const next = [item, ...current];
  await writeJsonFile(name, next);
  return item;
}

export async function updateJsonItem<T extends { id: string }>(name: string, id: string, patch: Partial<T>, fallback: T[] = []) {
  const current = await readJsonFile<T[]>(name, fallback);
  const next = current.map((item) => (item.id === id ? { ...item, ...patch } : item));
  await writeJsonFile(name, next);
  return next.find((item) => item.id === id) || null;
}
