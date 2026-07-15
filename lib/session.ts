import { cookies } from "next/headers";
import { Role, UserProfile } from "./types";
import { demoUsers } from "./auth";

export const SESSION_COOKIE = "cc_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8;
const validRoles: Role[] = ["platform_admin", "service_admin", "team_lead", "employee", "customer", "property_manager"];

export type CleanCheckSession = {
  userId: string;
  email: string;
  name: string;
  role: Role;
  organizationId: string;
  mode: "demo" | "supabase";
  accessToken?: string;
  createdAt: string;
  expiresAt: string;
};

export function makeSession(user: UserProfile, mode: CleanCheckSession["mode"] = "demo", accessToken?: string): CleanCheckSession {
  const now = new Date();
  return {
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    organizationId: user.organizationId,
    mode,
    accessToken,
    createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + SESSION_TTL_SECONDS * 1000).toISOString()
  };
}

function secret() {
  const configured = process.env.SESSION_SECRET;
  if (configured && configured.length >= 32) return configured;
  if (process.env.NODE_ENV === "production") return null;
  return "cleancheck-local-development-secret-change-me";
}

function bytesToBase64Url(bytes: Uint8Array) {
  let binary = "";
  for (let index = 0; index < bytes.length; index += 0x8000) binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(value: string) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function signingKey() {
  const value = secret();
  if (!value) return null;
  return crypto.subtle.importKey("raw", new TextEncoder().encode(value), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

function isSession(value: unknown): value is CleanCheckSession {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<CleanCheckSession>;
  return typeof item.userId === "string" && typeof item.email === "string" && typeof item.name === "string" && typeof item.organizationId === "string" && validRoles.includes(item.role as Role) && (item.mode === "demo" || item.mode === "supabase") && typeof item.createdAt === "string" && typeof item.expiresAt === "string";
}

export async function encodeSession(session: CleanCheckSession) {
  const key = await signingKey();
  if (!key) throw new Error("SESSION_SECRET mit mindestens 32 Zeichen ist in Produktion erforderlich.");
  const payload = bytesToBase64Url(new TextEncoder().encode(JSON.stringify(session)));
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  return `${payload}.${bytesToBase64Url(new Uint8Array(signature))}`;
}

export async function decodeSession(raw?: string | null): Promise<CleanCheckSession | null> {
  if (!raw) return null;
  const [payload, signature, extra] = raw.split(".");
  if (!payload || !signature || extra) return null;
  try {
    const key = await signingKey();
    if (!key) return null;
    const valid = await crypto.subtle.verify("HMAC", key, base64UrlToBytes(signature), new TextEncoder().encode(payload));
    if (!valid) return null;
    const parsed = JSON.parse(new TextDecoder().decode(base64UrlToBytes(payload))) as unknown;
    if (!isSession(parsed)) return null;
    if (Date.parse(parsed.expiresAt) <= Date.now()) return null;
    if (Date.parse(parsed.createdAt) > Date.now() + 60_000) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getServerSession() {
  const jar = await cookies();
  return decodeSession(jar.get(SESSION_COOKIE)?.value);
}

export function fallbackDemoSession(role: Role = "service_admin") {
  const user = demoUsers.find((item) => item.role === role) || demoUsers[1];
  return makeSession(user, "demo");
}
