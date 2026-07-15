export type AnalyticsEventType = "page_view" | "page_leave" | "button_click" | "link_click" | "scroll_depth" | "workflow_step";

export type AnalyticsConsent = "necessary" | "product_analytics" | "marketing";

export type AnalyticsEvent = {
  id: string;
  type: AnalyticsEventType;
  route: string;
  label?: string;
  target?: string;
  sessionId: string;
  organizationId?: string;
  userRole?: "platform" | "admin" | "customer" | "employee" | "unknown";
  viewport: "mobile" | "tablet" | "desktop";
  consent: AnalyticsConsent;
  x?: number;
  y?: number;
  scrollDepth?: number;
  durationMs?: number;
  createdAt: string;
};

export type AnalyticsSummary = {
  pageViews: Array<{ route: string; views: number; avgDurationSeconds: number; avgScrollDepth: number }>;
  buttonClicks: Array<{ route: string; label: string; clicks: number }>;
  workflowFunnel: Array<{ step: string; events: number; conversionFromPrevious: number }>;
  unusedButtons: Array<{ route: string; label: string; recommendation: string }>;
  heatmapRoutes: Array<{ route: string; clicks: number; scrollEvents: number }>;
  privacyNotes: string[];
};

export type HeatmapPoint = {
  route: string;
  x: number;
  y: number;
  clicks: number;
  viewport: AnalyticsEvent["viewport"];
};

export const analyticsPrivacyNotes = [
  "First-Party-Analyse ohne externe Trackinganbieter.",
  "Keine Formularinhalte, keine Screenshots und kein Session-Replay.",
  "Klickpositionen werden gerundet und nur aggregiert ausgewertet.",
  "Landingpage-Analyse sollte erst nach Consent aktiv sein; eingeloggte Produktanalyse ist transparent im DSGVO-Center auszuweisen."
];

export function normalizeRoute(route: string) {
  if (!route) return "/";
  return route.split("?")[0].split("#")[0] || "/";
}

export function inferViewport(width: number): AnalyticsEvent["viewport"] {
  if (width < 640) return "mobile";
  if (width < 1024) return "tablet";
  return "desktop";
}

export function roundCoordinate(value: number | undefined, bucket = 24) {
  if (typeof value !== "number" || Number.isNaN(value)) return undefined;
  return Math.max(0, Math.round(value / bucket) * bucket);
}

export function safeAnalyticsLabel(label: unknown) {
  return String(label || "Unbenannte Aktion")
    .replace(/\s+/g, " ")
    .replace(/[\n\r\t]/g, " ")
    .trim()
    .slice(0, 110) || "Unbenannte Aktion";
}

export function sanitizeAnalyticsEvent(input: Partial<AnalyticsEvent>): AnalyticsEvent | null {
  if (!input || !input.type || !input.route || !input.sessionId) return null;
  const allowedTypes: AnalyticsEventType[] = ["page_view", "page_leave", "button_click", "link_click", "scroll_depth", "workflow_step"];
  if (!allowedTypes.includes(input.type)) return null;
  const widthViewport = input.viewport || "desktop";
  return {
    id: safeAnalyticsLabel(input.id || `evt-${Date.now()}-${Math.random().toString(16).slice(2)}`),
    type: input.type,
    route: normalizeRoute(String(input.route)),
    label: input.label ? safeAnalyticsLabel(input.label) : undefined,
    target: input.target ? safeAnalyticsLabel(input.target) : undefined,
    sessionId: safeAnalyticsLabel(input.sessionId).slice(0, 80),
    organizationId: input.organizationId ? safeAnalyticsLabel(input.organizationId).slice(0, 80) : "demo-org",
    userRole: input.userRole || "unknown",
    viewport: ["mobile", "tablet", "desktop"].includes(widthViewport) ? widthViewport : "desktop",
    consent: input.consent || "product_analytics",
    x: roundCoordinate(input.x),
    y: roundCoordinate(input.y),
    scrollDepth: typeof input.scrollDepth === "number" ? Math.max(0, Math.min(100, Math.round(input.scrollDepth))) : undefined,
    durationMs: typeof input.durationMs === "number" ? Math.max(0, Math.round(input.durationMs)) : undefined,
    createdAt: input.createdAt || new Date().toISOString()
  };
}

export function buildAnalyticsSummary(events: AnalyticsEvent[]): AnalyticsSummary {
  const pageMap = new Map<string, { views: number; duration: number; durationCount: number; scroll: number; scrollCount: number }>();
  const clickMap = new Map<string, { route: string; label: string; clicks: number }>();
  const heatMap = new Map<string, { route: string; clicks: number; scrollEvents: number }>();
  const workflowOrder = ["pilot_started", "customer_created", "object_created", "qr_printed", "shift_started", "report_viewed", "customer_confirmed"];
  const workflowCounts = new Map<string, number>();

  events.forEach((event) => {
    const page = pageMap.get(event.route) || { views: 0, duration: 0, durationCount: 0, scroll: 0, scrollCount: 0 };
    if (event.type === "page_view") page.views += 1;
    if (event.type === "page_leave" && event.durationMs) {
      page.duration += event.durationMs;
      page.durationCount += 1;
    }
    if (event.type === "scroll_depth" && typeof event.scrollDepth === "number") {
      page.scroll += event.scrollDepth;
      page.scrollCount += 1;
    }
    pageMap.set(event.route, page);

    if ((event.type === "button_click" || event.type === "link_click") && event.label) {
      const key = `${event.route}::${event.label}`;
      const current = clickMap.get(key) || { route: event.route, label: event.label, clicks: 0 };
      current.clicks += 1;
      clickMap.set(key, current);
    }

    const heat = heatMap.get(event.route) || { route: event.route, clicks: 0, scrollEvents: 0 };
    if ((event.type === "button_click" || event.type === "link_click") && typeof event.x === "number" && typeof event.y === "number") heat.clicks += 1;
    if (event.type === "scroll_depth") heat.scrollEvents += 1;
    heatMap.set(event.route, heat);

    if (event.type === "workflow_step" && event.label) {
      workflowCounts.set(event.label, (workflowCounts.get(event.label) || 0) + 1);
    }
  });

  const pageViews = [...pageMap.entries()].map(([route, value]) => ({
    route,
    views: value.views,
    avgDurationSeconds: value.durationCount ? Math.round(value.duration / value.durationCount / 100) / 10 : 0,
    avgScrollDepth: value.scrollCount ? Math.round(value.scroll / value.scrollCount) : 0
  })).sort((a, b) => b.views - a.views || b.avgDurationSeconds - a.avgDurationSeconds);

  const buttonClicks = [...clickMap.values()].sort((a, b) => b.clicks - a.clicks).slice(0, 25);
  const workflowFunnel = workflowOrder.map((step, index) => {
    const eventsCount = workflowCounts.get(step) || 0;
    const previous = index === 0 ? eventsCount : workflowCounts.get(workflowOrder[index - 1]) || 0;
    return { step, events: eventsCount, conversionFromPrevious: previous ? Math.round((eventsCount / previous) * 100) : index === 0 ? 100 : 0 };
  });

  const unusedButtons = buttonClicks.filter((item) => item.clicks <= 1).map((item) => ({ ...item, recommendation: "Beschriftung, Position oder nächster Schritt prüfen." })).slice(0, 8);

  return {
    pageViews,
    buttonClicks,
    workflowFunnel,
    unusedButtons,
    heatmapRoutes: [...heatMap.values()].sort((a, b) => b.clicks - a.clicks).slice(0, 20),
    privacyNotes: analyticsPrivacyNotes
  };
}

export function aggregateHeatmap(events: AnalyticsEvent[], route?: string): HeatmapPoint[] {
  const points = new Map<string, HeatmapPoint>();
  events
    .filter((event) => (event.type === "button_click" || event.type === "link_click") && typeof event.x === "number" && typeof event.y === "number")
    .filter((event) => !route || event.route === normalizeRoute(route))
    .forEach((event) => {
      const key = `${event.route}:${event.viewport}:${event.x}:${event.y}`;
      const current = points.get(key) || { route: event.route, x: event.x || 0, y: event.y || 0, viewport: event.viewport, clicks: 0 };
      current.clicks += 1;
      points.set(key, current);
    });
  return [...points.values()].sort((a, b) => b.clicks - a.clicks).slice(0, 250);
}

export function demoAnalyticsEvents(): AnalyticsEvent[] {
  const base = new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString();
  const session = "demo-session-analytics";
  const seed: Partial<AnalyticsEvent>[] = [
    { id: "a1", type: "page_view", route: "/", sessionId: session, viewport: "desktop", consent: "product_analytics", createdAt: base },
    { id: "a2", type: "scroll_depth", route: "/", sessionId: session, viewport: "desktop", scrollDepth: 75, consent: "product_analytics", createdAt: base },
    { id: "a3", type: "button_click", route: "/", label: "Pilot starten", x: 760, y: 520, sessionId: session, viewport: "desktop", consent: "product_analytics", createdAt: base },
    { id: "a4", type: "page_view", route: "/admin/day", sessionId: session, viewport: "desktop", consent: "product_analytics", createdAt: base },
    { id: "a5", type: "page_leave", route: "/admin/day", durationMs: 172000, sessionId: session, viewport: "desktop", consent: "product_analytics", createdAt: base },
    { id: "a6", type: "button_click", route: "/admin/day", label: "Bericht freigeben", x: 1104, y: 344, sessionId: session, viewport: "desktop", consent: "product_analytics", createdAt: base },
    { id: "a7", type: "button_click", route: "/admin/objects", label: "Objekt anlegen", x: 924, y: 228, sessionId: session, viewport: "desktop", consent: "product_analytics", createdAt: base },
    { id: "a8", type: "workflow_step", route: "/admin/pilot", label: "pilot_started", sessionId: session, viewport: "desktop", consent: "product_analytics", createdAt: base },
    { id: "a9", type: "workflow_step", route: "/admin/customers", label: "customer_created", sessionId: session, viewport: "desktop", consent: "product_analytics", createdAt: base },
    { id: "a10", type: "workflow_step", route: "/admin/objects", label: "object_created", sessionId: session, viewport: "desktop", consent: "product_analytics", createdAt: base },
    { id: "a11", type: "workflow_step", route: "/admin/qr-center", label: "qr_printed", sessionId: session, viewport: "desktop", consent: "product_analytics", createdAt: base },
    { id: "a12", type: "workflow_step", route: "/employee", label: "shift_started", sessionId: session, viewport: "mobile", consent: "product_analytics", createdAt: base }
  ];
  return seed.map((item) => sanitizeAnalyticsEvent(item)!).filter(Boolean);
}
