# Stage 25 – Build Fix + Analytics & Heatmap

## Build-Fix

Der Vercel/Railway-Build scheiterte an:

```txt
app/api/onboarding/progress/route.ts
Parameter 'item' implicitly has an 'any' type.
```

Fix:

- `steps` ist jetzt `as const` typisiert.
- `OnboardingStep` wurde eingeführt.
- `isOnboardingStep(value: unknown)` filtert die Completion-Liste typsicher.

## Analytics / Heatmap

Ergänzt wurde eine DSGVO-schonende First-Party-Analyse:

- `components/analytics-provider.tsx`
- `components/analytics-dashboard.tsx`
- `lib/analytics.ts`
- `/api/analytics/events`
- `/api/analytics/summary`
- `/api/analytics/heatmap`
- `/admin/analytics`
- `/platform/analytics`
- `database/production-analytics.sql`

Keine Session-Replays, keine Formularinhalte, keine Screenshots. Klickpunkte werden gerundet und aggregiert.

## Prüfung

```bash
npm run e2e:analytics
npm run audit:buttons
npm run typecheck
npm run build
```
