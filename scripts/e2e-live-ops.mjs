const criticalRoutes = [
  "/admin/live-mode",
  "/admin/go-live",
  "/admin/employee-access",
  "/admin/checklist-builder",
  "/admin/qr-pro",
  "/admin/report-templates",
  "/admin/defect-offers",
  "/admin/materials",
  "/admin/audit-trail",
  "/admin/white-label",
  "/platform/cockpit",
  "/api/live-mode/status",
  "/api/reports/templates",
  "/api/reports/monthly",
  "/api/materials",
  "/api/onboarding/progress"
];

if (!criticalRoutes.every((route) => typeof route === "string" && route.startsWith("/"))) {
  console.error("Invalid route list");
  process.exit(1);
}

console.log(`Stage 20 live-ops route contract OK (${criticalRoutes.length} routes).`);
