import { existsSync, readFileSync } from 'node:fs';

const checks = [
  ['components/conversion-sections.tsx', 'PilotOfferSection'],
  ['components/landing.tsx', 'ConversionProofStrip'],
  ['components/landing.tsx', 'BeforeAfterSection'],
  ['components/employee.tsx', 'Was muss ich jetzt tun?'],
  ['components/qol-workflows.tsx', 'Erst Risiken lösen, dann Verwaltung.'],
  ['components/dashboard-widgets.tsx', 'Dafür bezahlen Sie'],
  ['lib/production-gates.ts', 'productionGateSummary'],
  ['app/api/live-mode/strict-check/route.ts', 'NextResponse.json']
];

for (const [file, needle] of checks) {
  if (!existsSync(file)) throw new Error(`Missing file: ${file}`);
  const text = readFileSync(file, 'utf8');
  if (!text.includes(needle)) throw new Error(`Missing '${needle}' in ${file}`);
}

console.log('Stage 22 product polish contract OK.');
