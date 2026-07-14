import { access, readFile } from "node:fs/promises";

const requiredFiles = [
  "lib/analytics.ts",
  "components/analytics-provider.tsx",
  "components/analytics-dashboard.tsx",
  "app/api/analytics/events/route.ts",
  "app/api/analytics/summary/route.ts",
  "app/api/analytics/heatmap/route.ts",
  "app/admin/analytics/page.tsx",
  "app/platform/analytics/page.tsx",
  "database/production-analytics.sql"
];

for (const file of requiredFiles) await access(file);

const layout = await readFile("app/layout.tsx", "utf8");
if (!layout.includes("<AnalyticsProvider />")) throw new Error("AnalyticsProvider fehlt im RootLayout");

const shell = await readFile("components/app-shell.tsx", "utf8");
if (!shell.includes("/admin/analytics") || !shell.includes("/platform/analytics")) throw new Error("Analytics-Seiten fehlen in der Navigation");

const route = await readFile("app/api/onboarding/progress/route.ts", "utf8");
if (!route.includes("isOnboardingStep") || route.includes("filter((item)")) throw new Error("Onboarding-Type-Fix fehlt");

console.log("Analytics/Heatmap flow files present and onboarding type fix detected.");
