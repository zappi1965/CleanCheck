import { NextResponse } from "next/server";
import { requestId } from "@/lib/api-response";
import { createAdminResource } from "@/lib/pilot-resources";
import { requireLiveService } from "@/lib/live-mode";

export async function POST(request: Request) {
  const id = requestId("invite");
  const input = await request.json().catch(() => ({}));
  if (!String(input.email || "").includes("@")) return NextResponse.json({ ok: false, code: "invalid_email", message: "E-Mail-Adresse fehlt oder ist ungültig.", requestId: id }, { status: 400 });
  const gate = requireLiveService("Mitarbeitereinladung");
  const item = await createAdminResource("employees", {
    id: input.id || `u-${Date.now()}`,
    name: input.name || String(input.email).split("@")[0],
    email: input.email,
    role: input.role || "employee",
    language: input.language || "de",
    assignedObjects: input.object || input.assignedObjects || "noch nicht zugewiesen",
    status: gate.ok ? "eingeladen" : "vorbereitet",
    inviteMode: gate.ok ? gate.mode : gate.code,
    createdAt: new Date().toISOString()
  });
  return NextResponse.json({ ok: true, requestId: id, item, liveGate: gate, message: gate.ok ? "Einladung vorbereitet/gespeichert." : gate.message });
}
