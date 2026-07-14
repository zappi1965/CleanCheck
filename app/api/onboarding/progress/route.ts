import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/api-security";
import { readJsonFile, writeJsonFile } from "@/lib/server-store";

const steps = ["company", "customer", "object", "areas", "checklist", "photos", "employee", "schedule", "qr", "test"] as const;
type OnboardingStep = (typeof steps)[number];
type ProgressRow = { organizationId: string; completed: OnboardingStep[]; updatedAt: string; updatedBy: string };
function isOnboardingStep(value: unknown): value is OnboardingStep { return typeof value === "string" && (steps as readonly string[]).includes(value); }

export async function GET() {
  const auth = await requireApiRole(["service_admin", "team_lead", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const rows = await readJsonFile<ProgressRow[]>("onboarding-progress.json", []);
  const row = rows.find((item) => item.organizationId === auth.session.organizationId);
  const completed = row?.completed || [];
  return NextResponse.json({ ok: true, steps, completed, progress: Math.round((completed.length / steps.length) * 100), updatedAt: row?.updatedAt || null }, { headers: { "cache-control": "no-store" } });
}

export async function POST(request: Request) {
  const auth = await requireApiRole(["service_admin", "team_lead", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const input = await request.json().catch(() => ({}));
  const completed: OnboardingStep[] = Array.isArray(input.completed) ? Array.from(new Set(input.completed.filter(isOnboardingStep))) : [];
  const rows = await readJsonFile<ProgressRow[]>("onboarding-progress.json", []);
  const row: ProgressRow = { organizationId: auth.session.organizationId, completed, updatedAt: new Date().toISOString(), updatedBy: auth.session.userId };
  await writeJsonFile("onboarding-progress.json", [row, ...rows.filter((item) => item.organizationId !== row.organizationId)]);
  return NextResponse.json({ ok: true, steps, completed, progress: Math.round((completed.length / steps.length) * 100), message: completed.length === steps.length ? "Objekt ist einsatzbereit." : "Onboarding-Fortschritt gespeichert." });
}
