"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { inferViewport, normalizeRoute, safeAnalyticsLabel, type AnalyticsEvent, type AnalyticsEventType } from "@/lib/analytics";

const SESSION_KEY = "cleancheck_analytics_session";
const CONSENT_KEY = "cleancheck_analytics_consent";
const BUFFER_KEY = "cleancheck_analytics_buffer";

function getSessionId() {
  if (typeof window === "undefined") return "server";
  const existing = window.localStorage.getItem(SESSION_KEY);
  if (existing) return existing;
  const next = `cc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
  window.localStorage.setItem(SESSION_KEY, next);
  return next;
}

function hasConsent(route: string) {
  if (typeof window === "undefined") return false;
  if (route.startsWith("/admin") || route.startsWith("/customer") || route.startsWith("/employee") || route.startsWith("/platform")) return true;
  return window.localStorage.getItem(CONSENT_KEY) === "accepted";
}

function roleFromRoute(route: string): AnalyticsEvent["userRole"] {
  if (route.startsWith("/platform")) return "platform";
  if (route.startsWith("/admin")) return "admin";
  if (route.startsWith("/customer")) return "customer";
  if (route.startsWith("/employee")) return "employee";
  return "unknown";
}

function readBuffer(): AnalyticsEvent[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(BUFFER_KEY) || "[]") as AnalyticsEvent[];
  } catch {
    return [];
  }
}

function writeBuffer(events: AnalyticsEvent[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(BUFFER_KEY, JSON.stringify(events.slice(-80)));
}

export function AnalyticsProvider() {
  const pathname = usePathname();
  const route = useMemo(() => normalizeRoute(pathname || "/"), [pathname]);
  const startRef = useRef<number>(Date.now());
  const lastScrollRef = useRef<number>(0);

  const flush = useCallback((extra?: AnalyticsEvent[]) => {
    if (typeof window === "undefined") return;
    const buffered = [...readBuffer(), ...(extra || [])].slice(-80);
    if (!buffered.length) return;
    const payload = JSON.stringify({ events: buffered });
    const ok = navigator.sendBeacon?.("/api/analytics/events", new Blob([payload], { type: "application/json" }));
    if (ok) {
      writeBuffer([]);
      return;
    }
    fetch("/api/analytics/events", { method: "POST", headers: { "content-type": "application/json" }, body: payload, keepalive: true })
      .then(() => writeBuffer([]))
      .catch(() => writeBuffer(buffered));
  }, []);

  const track = useCallback((type: AnalyticsEventType, patch: Partial<AnalyticsEvent> = {}) => {
    if (typeof window === "undefined") return;
    const currentRoute = normalizeRoute(patch.route || route);
    if (!hasConsent(currentRoute)) return;
    const event: AnalyticsEvent = {
      id: `evt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      type,
      route: currentRoute,
      label: patch.label ? safeAnalyticsLabel(patch.label) : undefined,
      target: patch.target ? safeAnalyticsLabel(patch.target) : undefined,
      sessionId: getSessionId(),
      organizationId: "demo-org",
      userRole: roleFromRoute(currentRoute),
      viewport: inferViewport(window.innerWidth || 1200),
      consent: currentRoute === "/" ? "marketing" : "product_analytics",
      x: patch.x,
      y: patch.y,
      scrollDepth: patch.scrollDepth,
      durationMs: patch.durationMs,
      createdAt: new Date().toISOString()
    };
    const next = [...readBuffer(), event].slice(-80);
    writeBuffer(next);
    if (next.length >= 8 || type === "page_leave" || type === "workflow_step") flush();
  }, [flush, route]);

  useEffect(() => {
    startRef.current = Date.now();
    lastScrollRef.current = 0;
    track("page_view");
    return () => {
      track("page_leave", { durationMs: Date.now() - startRef.current });
    };
  }, [route, track]);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      const target = event.target as HTMLElement | null;
      const actionable = target?.closest("button,a,[data-analytics-label]") as HTMLElement | null;
      if (!actionable || actionable.dataset.analyticsIgnore === "true") return;
      const label = actionable.dataset.analyticsLabel || actionable.getAttribute("aria-label") || actionable.getAttribute("title") || actionable.textContent || actionable.getAttribute("href") || "Aktion";
      const href = actionable instanceof HTMLAnchorElement ? actionable.href : actionable.getAttribute("href") || undefined;
      const type: AnalyticsEventType = actionable instanceof HTMLAnchorElement || actionable.tagName.toLowerCase() === "a" ? "link_click" : "button_click";
      track(type, { label, target: href, x: event.clientX, y: event.clientY });
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [track]);

  useEffect(() => {
    function onScroll() {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      if (height <= 0) return;
      const depth = Math.round((window.scrollY / height) * 100);
      const milestone = depth >= 95 ? 100 : depth >= 75 ? 75 : depth >= 50 ? 50 : depth >= 25 ? 25 : 0;
      if (milestone && milestone > lastScrollRef.current) {
        lastScrollRef.current = milestone;
        track("scroll_depth", { scrollDepth: milestone });
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [track]);

  useEffect(() => {
    function onVisibilityChange() {
      if (document.visibilityState === "hidden") {
        track("page_leave", { durationMs: Date.now() - startRef.current });
        flush();
      }
    }
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("beforeunload", () => flush());
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [flush, track]);

  return null;
}
