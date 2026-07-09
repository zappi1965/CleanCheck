import { existsSync, readFileSync } from "node:fs";

const requiredFiles = [
  "app/admin/launch-room/page.tsx",
  "app/admin/ux-review/page.tsx",
  "app/admin/release-notes/page.tsx",
  "app/admin/continuous-improvement/page.tsx",
  "app/api/ux-audit/route.ts",
  "app/api/release-notes/route.ts",
  "components/final-polish.tsx",
  "lib/release.ts",
  "database/production-final-polish.sql"
];

const missing = requiredFiles.filter((file) => !existsSync(file));
if (missing.length) {
  console.error("Missing Stage 24 files:\n" + missing.join("\n"));
  process.exit(1);
}

const shell = readFileSync("components/app-shell.tsx", "utf8");
for (const token of ["GroupedNav", "Launch Room", "UX-Review", "Release Notes", "cleanCheckRelease"]) {
  if (!shell.includes(token)) {
    console.error(`App shell is missing ${token}`);
    process.exit(1);
  }
}

const globals = readFileSync("app/globals.css", "utf8");
for (const token of ["overflow-wrap: anywhere", "touch-target", "focus-visible"]) {
  if (!globals.includes(token)) {
    console.error(`Global CSS is missing ${token}`);
    process.exit(1);
  }
}

console.log("Stage 24 final polish checks passed.");
