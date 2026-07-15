import { NextResponse } from "next/server";
import { materialSeed } from "@/lib/materials";
import { appendJsonItem, readJsonFile } from "@/lib/server-store";
import { requireApiRole } from "@/lib/api-security";

export async function GET() {
  const auth = await requireApiRole(["employee", "team_lead", "service_admin", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const items = await readJsonFile<Array<Record<string, unknown>>>("material-requests.json", materialSeed as unknown as Array<Record<string, unknown>>);
  return NextResponse.json({ ok: true, items: auth.session.role === "platform_admin" ? items : items.filter((item) => !item.organizationId || item.organizationId === auth.session.organizationId) });
}

export async function POST(request: Request) {
  const auth = await requireApiRole(["employee", "team_lead", "service_admin", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const input = await request.json().catch(() => ({})) as Record<string, unknown>;
  const name = String(input.name || input.material || "").trim().slice(0, 160);
  const quantity = Math.min(10_000, Math.max(1, Number(input.quantity || 1)));
  if (!name) return NextResponse.json({ ok: false, message: "Materialbezeichnung fehlt." }, { status: 400 });
  const item = {
    id: `material-job-${crypto.randomUUID()}`,
    organizationId: auth.session.organizationId,
    requestedBy: auth.session.userId,
    name,
    quantity,
    unit: String(input.unit || "Stück").slice(0, 40),
    objectId: String(input.objectId || "").slice(0, 100),
    note: String(input.note || "").slice(0, 1000),
    status: "requested",
    createdAt: new Date().toISOString()
  };
  await appendJsonItem("material-requests.json", item, materialSeed as unknown as Array<Record<string, unknown>>);
  return NextResponse.json({ ok: true, item, message: "Materialmeldung gespeichert und Nachbestellung vorbereitet." });
}
