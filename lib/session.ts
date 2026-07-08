import { cookies } from "next/headers";
import { Role, UserProfile } from "./types";
import { demoUsers } from "./auth";

export const SESSION_COOKIE = "cc_session";

export type CleanCheckSession = {
  userId: string;
  email: string;
  name: string;
  role: Role;
  organizationId: string;
  mode: "demo" | "supabase";
  accessToken?: string;
  createdAt: string;
};

export function makeSession(user: UserProfile, mode: CleanCheckSession["mode"] = "demo", accessToken?: string): CleanCheckSession {
  return {
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    organizationId: user.organizationId,
    mode,
    accessToken,
    createdAt: new Date().toISOString()
  };
}

export function encodeSession(session: CleanCheckSession) {
  return Buffer.from(JSON.stringify(session)).toString("base64url");
}

export function decodeSession(raw?: string | null): CleanCheckSession | null {
  if (!raw) return null;
  try {
    return JSON.parse(Buffer.from(raw, "base64url").toString("utf8")) as CleanCheckSession;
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
