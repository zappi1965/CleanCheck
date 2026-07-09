import { NextRequest, NextResponse } from "next/server";
import { decodeSession, SESSION_COOKIE } from "./lib/session";
import { roleHome, permissionsByRole } from "./lib/auth";
import type { Role } from "./lib/types";

const guardedPrefixes = ["/employee", "/customer", "/admin", "/platform"];

function expectedRoles(pathname: string): Role[] {
  if (pathname.startsWith("/platform")) return ["platform_admin"];
  if (pathname.startsWith("/admin")) return ["service_admin", "team_lead", "platform_admin"];
  if (pathname.startsWith("/customer")) return ["customer", "property_manager", "platform_admin"];
  if (pathname.startsWith("/employee")) return ["employee", "team_lead", "service_admin", "platform_admin"];
  return [];
}

function withSecurityHeaders(response: NextResponse) {
  response.headers.set("x-content-type-options", "nosniff");
  response.headers.set("x-frame-options", "DENY");
  response.headers.set("referrer-policy", "strict-origin-when-cross-origin");
  response.headers.set("permissions-policy", "camera=(self), microphone=(self), geolocation=(self), interest-cohort=()");
  response.headers.set("x-cleancheck-security", "stage19-qol-workflow");
  if (process.env.NODE_ENV === "production") {
    response.headers.set("strict-transport-security", "max-age=31536000; includeSubDomains; preload");
  }
  return response;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isGuarded = guardedPrefixes.some((prefix) => pathname.startsWith(prefix));
  if (!isGuarded) return withSecurityHeaders(NextResponse.next());

  const strict = process.env.AUTH_GUARD === "strict";
  const session = decodeSession(request.cookies.get(SESSION_COOKIE)?.value);
  const roles = expectedRoles(pathname);

  if (!session) {
    if (!strict) return withSecurityHeaders(NextResponse.next());
    const login = new URL("/login", request.url);
    login.searchParams.set("next", pathname);
    return withSecurityHeaders(NextResponse.redirect(login));
  }

  if (!roles.includes(session.role)) {
    if (!strict) return withSecurityHeaders(NextResponse.next());
    return withSecurityHeaders(NextResponse.redirect(new URL(roleHome[session.role] || "/login", request.url)));
  }

  const response = NextResponse.next();
  response.headers.set("x-cleancheck-role", session.role);
  response.headers.set("x-cleancheck-organization", session.organizationId);
  response.headers.set("x-cleancheck-permissions", (permissionsByRole[session.role] || []).join(","));
  return withSecurityHeaders(response);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|manifest.webmanifest|sw.js).*)"]
};
