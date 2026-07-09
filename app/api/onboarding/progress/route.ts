import { NextResponse } from "next/server";

const steps = ["company", "customer", "object", "areas", "checklist", "photos", "employee", "schedule", "qr", "test"];

export async function GET() {
  return NextResponse.json({ ok: true, steps, completed: ["company", "customer"], progress: 20 });
}

export async function POST(request: Request) {
  const input = await request.json().catch(() => ({}));
  const completed = Array.isArray(input.completed) ? input.completed.filter((item) => steps.includes(item)) : [];
  return NextResponse.json({ ok: true, steps, completed, progress: Math.round((completed.length / steps.length) * 100), message: completed.length === steps.length ? "Objekt ist einsatzbereit." : "Onboarding-Fortschritt gespeichert." });
}
