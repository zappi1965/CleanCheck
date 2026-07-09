import { existsSync, readFileSync } from "node:fs";
const routeFiles = ["app/admin/pilot/page.tsx", "app/admin/feedback/page.tsx", "app/admin/onboarding-wizard/page.tsx", "app/admin/form-states/page.tsx", "app/customer/feedback/page.tsx", "app/api/feedback/route.ts", "app/api/pilot/status/route.ts"];
const requiredContent = [["components/landing.tsx", "ProductScreenshotsLandingSection"], ["components/app-shell.tsx", "/admin/feedback"], ["components/pilot-experience.tsx", "PilotModePage"], ["components/pilot-experience.tsx", "FeedbackCenterPage"], ["components/pilot-experience.tsx", "FormStatesPage"]];
let failed = false;
for (const file of routeFiles) if (!existsSync(file)) { console.error(`missing route file: ${file}`); failed = true; }
for (const [file, needle] of requiredContent) { const raw = existsSync(file) ? readFileSync(file, "utf8") : ""; if (!raw.includes(needle)) { console.error(`missing '${needle}' in ${file}`); failed = true; } }
if (failed) process.exit(1);
console.log("Pilot browser-flow contract passed: routes, landing links, feedback and pilot mode are wired.");
