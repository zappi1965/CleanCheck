# CleanCheck Stage 16 Deployment Fix Notes

Dieser Fullbuild basiert auf Stage 15 und behebt den Vercel/Next.js-15 Buildfehler:

```txt
useSearchParams() should be wrapped in a suspense boundary at page "/employee/scan"
```

## Änderungen gegenüber Stage 15

- `app/employee/scan/page.tsx` importiert jetzt `Suspense` aus React.
- `QrScannerDemo` wird in eine Suspense Boundary gelegt.
- Ein kleiner, serverseitig renderbarer Fallback wurde ergänzt.
- Node/Vercel/Railway-Fixes aus Stage 15 bleiben enthalten:
  - Node.js 24.x
  - öffentliche npm Registry
  - stabilisiertes `npm ci`
  - `vercel.json`
  - `railway.json`
  - `nixpacks.toml`
  - `Procfile`

## Empfohlenes Deployment

Nach Austausch der Dateien:

```bash
npm ci --registry=https://registry.npmjs.org/ --no-audit --no-fund --prefer-online
npm run typecheck
npm test
npm run build
```

Dann committen und pushen. In Vercel danach:

```txt
Redeploy -> Redeploy without Build Cache
```
