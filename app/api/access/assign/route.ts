import { NextResponse } from "next/server";
import { requestId } from "@/lib/api-response";
import { updateAdminResource } from "@/lib/pilot-resources";

export async function POST(request: Request) {
  const id = requestId("access");
  const input = await request.json().catch(() => ({}));
  if (!input.employeeId || !input.objectName) return NextResponse.json({ ok: false, code: "missing_fields", message: "employeeId und objectName sind erforderlich.", requestId: id }, { status: 400 });
  const item = await updateAdminResource("employees", String(input.employeeId), { assignedObjects: input.objectName, accessUpdatedAt: new Date().toISOString() });
  return NextResponse.json({ ok: true, requestId: id, item, message: "Objektzugriff aktualisiert." });
}
