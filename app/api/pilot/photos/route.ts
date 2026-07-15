import { NextResponse } from "next/server";
import { createPilotPhoto, readPilotState } from "@/lib/pilot-store";
import { canAccessShift, requireApiPermission } from "@/lib/api-security";
import { checklist } from "@/lib/demo-data";

export async function GET() {
  const auth = await requireApiPermission("upload_photos");
  if (!auth.ok) return auth.response;
  const state = await readPilotState(auth.session);
  const shiftIds = new Set(state.shifts.filter((shift) => canAccessShift(auth.session, shift)).map((shift) => shift.id));
  return NextResponse.json(state.photos.filter((photo) => shiftIds.has(photo.shiftId)));
}

export async function POST(request: Request) {
  const auth = await requireApiPermission("upload_photos");
  if (!auth.ok) return auth.response;
  const input = await request.json().catch(() => ({})) as Record<string, unknown>;
  const state = await readPilotState(auth.session);
  const shiftId = String(input.shiftId || "");
  const shift = state.shifts.find((item) => item.id === shiftId);
  if (!shift || !canAccessShift(auth.session, shift)) return NextResponse.json({ ok: false, message: "Einsatz nicht gefunden oder nicht zugewiesen." }, { status: 403 });
  const taskId = typeof input.taskId === "string" && checklist.tasks.some((task) => task.id === input.taskId) ? input.taskId : undefined;
  const type = ["general", "before", "after", "defect"].includes(String(input.type)) ? String(input.type) as "general" | "before" | "after" | "defect" : "general";
  const photo = await createPilotPhoto({
    shiftId,
    taskId,
    area: String(input.area || "Objekt").slice(0, 160),
    type,
    note: String(input.note || "").slice(0, 1000),
    url: typeof input.url === "string" ? input.url.slice(0, 2000) : undefined,
    visibleToCustomer: Boolean(input.visibleToCustomer),
    sizeBytes: Math.max(0, Number(input.sizeBytes || 0))
  }, auth.session);
  return NextResponse.json(photo);
}
