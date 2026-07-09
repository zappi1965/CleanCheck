import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readdirSync, statSync } from "node:fs";

const roots = ["app", "components"];
const failures = [];

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) walk(full);
    else if (/\.tsx?$/.test(entry)) scan(full);
  }
}

function scan(file) {
  const source = readFileSync(file, "utf8");
  const regex = /<button\b([^>]*)>/g;
  for (const match of source.matchAll(regex)) {
    const attrs = match[1];
    const line = source.slice(0, match.index).split("\n").length;
    const hasAction = attrs.includes("onClick=") || attrs.includes("type=\"submit\"") || attrs.includes("type='submit'") || attrs.includes("type={\"submit\"}");
    if (!hasAction) failures.push(`${file}:${line} button without explicit onClick or submit type`);
  }
}

for (const root of roots) walk(root);

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("Button audit passed: every button has explicit onClick or type=submit.");
