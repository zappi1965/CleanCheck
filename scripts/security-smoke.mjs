import { spawn } from "node:child_process";
import { rmSync } from "node:fs";
import process from "node:process";

const host = "127.0.0.1";
const port = Number(process.env.SMOKE_PORT || 3199);
const baseUrl = `http://${host}:${port}`;
const timeoutMs = Number(process.env.SMOKE_TIMEOUT_MS || 90_000);
const smokeDistDir = `.next-security-smoke-${port}`;
rmSync(smokeDistDir, { recursive: true, force: true });

function cookieFrom(response) {
  const raw = response.headers.get("set-cookie") || "";
  const cookie = raw.split(";")[0];
  if (!cookie.includes("=")) throw new Error("Login hat kein Session-Cookie geliefert.");
  return cookie;
}

async function request(path, options = {}) {
  return fetch(`${baseUrl}${path}`, { redirect: "manual", signal: AbortSignal.timeout(30_000), ...options });
}

async function login(email) {
  const response = await request("/api/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json", origin: baseUrl },
    body: JSON.stringify({ email, password: "demo1234", mode: "demo" })
  });
  if (response.status !== 200) throw new Error(`Demo-Login für ${email} fehlgeschlagen (${response.status}).`);
  return cookieFrom(response);
}

async function waitForServer(child) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (child.exitCode !== null) throw new Error(`Dev-Server wurde vorzeitig beendet (${child.exitCode}).`);
    try {
      const response = await request("/api/health/deployment");
      if (response.ok) return;
    } catch {
      // Server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 750));
  }
  throw new Error(`Dev-Server war nach ${timeoutMs} ms nicht erreichbar.`);
}

function assertStatus(response, expected, label) {
  if (response.status !== expected) throw new Error(`${label}: erwartet ${expected}, erhalten ${response.status}.`);
}

const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "--hostname", host, "--port", String(port)], {
  cwd: process.cwd(),
  env: {
    ...process.env,
    NEXT_PUBLIC_BACKEND_MODE: "demo-local",
    DEMO_FALLBACK: "enabled",
    REQUIRE_SUPABASE: "false",
    AUTH_GUARD: "strict",
    SESSION_SECRET: process.env.SESSION_SECRET || "cleancheck-security-smoke-secret-change-me",
    CLEANCHECK_DIST_DIR: smokeDistDir,
    NEXT_TELEMETRY_DISABLED: "1"
  },
  stdio: process.env.SMOKE_VERBOSE === "true" ? "inherit" : "ignore",
  detached: true
});

try {
  await waitForServer(child);

  assertStatus(await request("/api/pilot/shifts"), 401, "Anonymer API-Zugriff");

  const adminCookie = await login("admin@cleancheck.demo");
  assertStatus(await request("/admin/modules", { headers: { cookie: adminCookie } }), 200, "Admin-Modulverwaltung");

  const employeeCookie = await login("employee@cleancheck.demo");
  const adminAsEmployee = await request("/admin", { headers: { cookie: employeeCookie } });
  if (![307, 308].includes(adminAsEmployee.status) || !String(adminAsEmployee.headers.get("location") || "").includes("/employee")) {
    throw new Error("Mitarbeiter wurde nicht aus dem Adminbereich umgeleitet.");
  }

  const shiftsResponse = await request("/api/pilot/shifts", { headers: { cookie: employeeCookie } });
  assertStatus(shiftsResponse, 200, "Mitarbeiter-Einsatzliste");
  const shiftsBody = await shiftsResponse.json();
  const shiftIds = Array.isArray(shiftsBody.items) ? shiftsBody.items.map((item) => item.id) : [];
  if (!shiftIds.includes("shift-today") || shiftIds.includes("shift-parkblick")) {
    throw new Error(`Einsatzfilter ist inkorrekt: ${shiftIds.join(", ")}`);
  }

  const forbiddenWrite = await request("/api/pilot/shifts", {
    method: "PATCH",
    headers: { cookie: employeeCookie, "content-type": "application/json", origin: baseUrl },
    body: JSON.stringify({ id: "shift-today", patch: { status: "abgeschlossen" } })
  });
  assertStatus(forbiddenWrite, 403, "Unberechtigter Planungsschreibzugriff");

  console.log(JSON.stringify({
    ok: true,
    checks: [
      "anonymous_api_blocked",
      "admin_module_access",
      "employee_admin_redirect",
      "employee_shift_scope",
      "employee_write_blocked"
    ]
  }, null, 2));
} finally {
  const stopGroup = (signal) => {
    try {
      if (child.pid) process.kill(-child.pid, signal);
    } catch {
      // Process group has already stopped.
    }
  };
  stopGroup("SIGTERM");
  await Promise.race([
    new Promise((resolve) => child.once("exit", resolve)),
    new Promise((resolve) => setTimeout(resolve, 2_000))
  ]);
  if (child.exitCode === null) stopGroup("SIGKILL");
  rmSync(smokeDistDir, { recursive: true, force: true });
}
