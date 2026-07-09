import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const requiredRoutes = [
  'app/admin/day/page.tsx',
  'app/admin/smart-setup/page.tsx',
  'app/admin/qr-center/page.tsx',
  'app/employee/scan/page.tsx',
  'app/employee/guided/[id]/page.tsx',
  'app/employee/signature/page.tsx',
  'app/admin/reports/page.tsx',
  'app/customer/reports/page.tsx',
  'app/customer/actions/page.tsx',
  'app/customer/monthly/page.tsx'
];

for (const route of requiredRoutes) {
  readFileSync(route, 'utf8');
}

const shell = readFileSync('components/app-shell.tsx', 'utf8');
assert.match(shell, /Tagesleitstand/);
assert.match(shell, /Globale Suche/);
assert.match(shell, /DSGVO-Center/);

const workflow = readFileSync('components/qol-workflows.tsx', 'utf8');
assert.match(workflow, /Mangel → Aktion → Angebot/);
assert.match(workflow, /End-to-End Hauptflow/);
assert.match(workflow, /Monatsübersicht/);

console.log('E2E main-flow contract OK');
