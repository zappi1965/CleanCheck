export type SupabaseConfig = {
  url: string;
  anonKey?: string;
  serviceRoleKey?: string;
};

export function getSupabaseConfig(): SupabaseConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || (!anonKey && !serviceRoleKey)) return null;
  return { url: url.replace(/\/$/, ""), anonKey, serviceRoleKey };
}

export function hasSupabaseServer() {
  const cfg = getSupabaseConfig();
  return Boolean(cfg?.url && cfg.serviceRoleKey);
}

function authHeaders(cfg: SupabaseConfig, preferService = true) {
  const key = preferService ? cfg.serviceRoleKey || cfg.anonKey : cfg.anonKey || cfg.serviceRoleKey;
  if (!key) throw new Error("Supabase key missing");
  return {
    apikey: key,
    authorization: `Bearer ${key}`
  };
}

export async function supabaseRest<T>(path: string, init: RequestInit = {}, preferService = true): Promise<T> {
  const cfg = getSupabaseConfig();
  if (!cfg) throw new Error("Supabase is not configured");
  const response = await fetch(`${cfg.url}${path}`, {
    ...init,
    headers: {
      ...authHeaders(cfg, preferService),
      ...(init.body && !(init.body instanceof FormData) ? { "content-type": "application/json" } : {}),
      ...(init.headers || {})
    },
    cache: "no-store"
  });
  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(`Supabase ${response.status}: ${text}`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export async function supabaseAuthPassword(email: string, password: string) {
  const cfg = getSupabaseConfig();
  if (!cfg?.anonKey) throw new Error("Supabase Auth is not configured");
  const response = await fetch(`${cfg.url}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: {
      apikey: cfg.anonKey,
      authorization: `Bearer ${cfg.anonKey}`,
      "content-type": "application/json"
    },
    body: JSON.stringify({ email, password })
  });
  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(`Supabase Auth ${response.status}: ${text}`);
  }
  return response.json() as Promise<{ access_token: string; refresh_token: string; user: { id: string; email?: string } }>;
}

export async function uploadToSupabaseStorage(bucket: string, objectPath: string, bytes: Buffer, contentType: string) {
  const cfg = getSupabaseConfig();
  if (!cfg?.serviceRoleKey) throw new Error("Supabase service role key is required for server-side storage upload");
  const response = await fetch(`${cfg.url}/storage/v1/object/${bucket}/${objectPath}`, {
    method: "POST",
    headers: {
      ...authHeaders(cfg, true),
      "content-type": contentType,
      "x-upsert": "true"
    },
    body: new Uint8Array(bytes)
  });
  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(`Supabase Storage ${response.status}: ${text}`);
  }
  return `${cfg.url}/storage/v1/object/${bucket}/${objectPath}`;
}

export async function supabaseUserRest<T>(path: string, accessToken: string, init: RequestInit = {}): Promise<T> {
  const cfg = getSupabaseConfig();
  if (!cfg?.anonKey) throw new Error("Supabase user REST is not configured");
  const response = await fetch(`${cfg.url}${path}`, {
    ...init,
    headers: {
      apikey: cfg.anonKey,
      authorization: `Bearer ${accessToken}`,
      ...(init.body && !(init.body instanceof FormData) ? { "content-type": "application/json" } : {}),
      ...(init.headers || {})
    },
    cache: "no-store"
  });
  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(`Supabase user REST ${response.status}: ${text}`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export async function uploadToSupabaseStorageAsUser(bucket: string, objectPath: string, bytes: Buffer, contentType: string, accessToken: string) {
  const cfg = getSupabaseConfig();
  if (!cfg?.anonKey) throw new Error("Supabase user storage is not configured");
  const response = await fetch(`${cfg.url}/storage/v1/object/${bucket}/${objectPath}`, {
    method: "POST",
    headers: {
      apikey: cfg.anonKey,
      authorization: `Bearer ${accessToken}`,
      "content-type": contentType,
      "x-upsert": "false"
    },
    body: new Uint8Array(bytes)
  });
  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(`Supabase Storage ${response.status}: ${text}`);
  }
  return `${cfg.url}/storage/v1/object/authenticated/${bucket}/${objectPath}`;
}


export async function supabaseAdminInviteUser(email: string, metadata: Record<string, unknown> = {}, redirectTo?: string) {
  const cfg = getSupabaseConfig();
  if (!cfg?.serviceRoleKey) throw new Error("Supabase service role key is required for invitations");
  const body: Record<string, unknown> = { email, data: metadata };
  if (redirectTo) body.redirect_to = redirectTo;
  const response = await fetch(`${cfg.url}/auth/v1/invite`, {
    method: "POST",
    headers: {
      apikey: cfg.serviceRoleKey,
      authorization: `Bearer ${cfg.serviceRoleKey}`,
      "content-type": "application/json"
    },
    body: JSON.stringify(body),
    cache: "no-store"
  });
  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(`Supabase invite ${response.status}: ${text}`);
  }
  const result = await response.json() as { id?: string; user?: { id?: string } };
  const userId = result.id || result.user?.id;
  if (!userId) throw new Error("Supabase invite returned no user id");
  return { userId };
}


export async function downloadFromSupabaseStorageAsService(bucket: string, objectPath: string) {
  const cfg = getSupabaseConfig();
  if (!cfg?.serviceRoleKey) throw new Error("Supabase service role key is required for protected file delivery");
  const response = await fetch(`${cfg.url}/storage/v1/object/${encodeURIComponent(bucket)}/${objectPath.split("/").map(encodeURIComponent).join("/")}`, {
    headers: { apikey: cfg.serviceRoleKey, authorization: `Bearer ${cfg.serviceRoleKey}` },
    cache: "no-store"
  });
  if (!response.ok) throw new Error(`Supabase Storage ${response.status}`);
  return { bytes: await response.arrayBuffer(), contentType: response.headers.get("content-type") || "application/octet-stream" };
}
