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

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (!guardedPrefixes.some((prefix) => pathname.startsWith(prefix))) return NextResponse.next();

  const strict = process.env.AUTH_GUARD === "strict";
  const session = decodeSession(request.cookies.get(SESSION_COOKIE)?.value);
  const roles = expectedRoles(pathname);

  if (!session) {
    if (!strict) return NextResponse.next();
    const login = new URL("/login", request.url);
    login.searchParams.set("next", pathname);
    return NextResponse.redirect(login);
  }

  if (!roles.includes(session.role)) {
    if (!strict) return NextResponse.next();
    return NextResponse.redirect(new URL(roleHome[session.role] || "/login", request.url));
  }

  const response = NextResponse.next();
  response.headers.set("x-cleancheck-role", session.role);
  response.headers.set("x-cleancheck-organization", session.organizationId);
  response.headers.set("x-cleancheck-permissions", (permissionsByRole[session.role] || []).join(","));
  return response;
}

export const config = {
  matcher: ["/employee/:path*", "/customer/:path*", "/admin/:path*", "/platform/:path*"]
};
