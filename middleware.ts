import { NextRequest, NextResponse } from "next/server";
import { decodeSession, SESSION_COOKIE } from "./lib/session";
import { roleHome } from "./lib/auth";
import type { Role } from "./lib/types";

const guardedPrefixes = ["/employee", "/customer", "/admin", "/platform"];
const publicApiPaths = ["/api/auth/login", "/api/auth/logout", "/api/auth/reset-password", "/api/auth/signup"];

function expectedRoles(pathname: string): Role[] {
  if (pathname.startsWith("/platform")) return ["platform_admin"];
  if (pathname.startsWith("/admin")) return ["service_admin", "team_lead", "platform_admin"];
  if (pathname.startsWith("/customer")) return ["customer", "property_manager", "platform_admin"];
  if (pathname.startsWith("/employee")) return ["employee", "team_lead", "service_admin", "platform_admin"];
  return [];
}

function isPublicApi(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (publicApiPaths.includes(pathname)) return true;
  if (pathname === "/api/health/deployment" && request.method === "GET") return true;
  if (pathname === "/api/release-notes" && request.method === "GET") return true;
  if (pathname === "/api/leads" && request.method === "POST") return true;
  if (pathname === "/api/analytics/events" && request.method === "POST") return true;
  return false;
}

function withSecurityHeaders(response: NextResponse) {
  response.headers.set("x-content-type-options", "nosniff");
  response.headers.set("x-frame-options", "DENY");
  response.headers.set("referrer-policy", "strict-origin-when-cross-origin");
  response.headers.set("permissions-policy", "camera=(self), microphone=(self), geolocation=(self), interest-cohort=()");
  response.headers.set("cross-origin-opener-policy", "same-origin");
  response.headers.set("cross-origin-resource-policy", "same-origin");
  response.headers.set("content-security-policy", "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; img-src 'self' data: blob: https:; media-src 'self' blob: https:; connect-src 'self' https://*.supabase.co wss://*.supabase.co; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; font-src 'self' data:; upgrade-insecure-requests");
  response.headers.set("x-cleancheck-security", "v2.1-production-hardening");
  if (process.env.NODE_ENV === "production") response.headers.set("strict-transport-security", "max-age=31536000; includeSubDomains; preload");
  return response;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isApi = pathname.startsWith("/api/");
  const isGuardedUi = guardedPrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
  if ((!isApi && !isGuardedUi) || (isApi && isPublicApi(request))) return withSecurityHeaders(NextResponse.next());

  const strict = process.env.NODE_ENV === "production" || process.env.AUTH_GUARD !== "off";

  if (isApi && ["POST", "PUT", "PATCH", "DELETE"].includes(request.method)) {
    const contentLength = Number(request.headers.get("content-length") || 0);
    const maxBytes = pathname === "/api/storage/upload" ? (Number(process.env.MAX_UPLOAD_MB || 12) * 1024 * 1024) : 1024 * 1024;
    if (contentLength > maxBytes) return withSecurityHeaders(NextResponse.json({ ok: false, code: "payload_too_large", message: "Anfrage ist zu groß." }, { status: 413 }));
    const origin = request.headers.get("origin");
    if (origin && origin !== request.nextUrl.origin && !isPublicApi(request)) return withSecurityHeaders(NextResponse.json({ ok: false, code: "invalid_origin", message: "Cross-Site-Schreibzugriff blockiert." }, { status: 403 }));
  }

  const session = await decodeSession(request.cookies.get(SESSION_COOKIE)?.value);

  if (!session) {
    if (!strict && !isApi) return withSecurityHeaders(NextResponse.next());
    if (isApi) return withSecurityHeaders(NextResponse.json({ ok: false, code: "unauthorized", message: "Nicht angemeldet." }, { status: 401 }));
    const login = new URL("/login", request.url);
    login.searchParams.set("next", pathname);
    return withSecurityHeaders(NextResponse.redirect(login));
  }

  if (isGuardedUi) {
    const roles = expectedRoles(pathname);
    if (!roles.includes(session.role)) return withSecurityHeaders(NextResponse.redirect(new URL(roleHome[session.role] || "/login", request.url)));
  }

  return withSecurityHeaders(NextResponse.next());
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|manifest.webmanifest|sw.js).*)"] };
