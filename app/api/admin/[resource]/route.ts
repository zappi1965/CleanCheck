import { NextResponse } from "next/server";
import { createAdminResource, deleteAdminResource, isAdminResource, readAdminResource, updateAdminResource, type AdminResource, type ResourceRecord } from "@/lib/pilot-resources";
import { requireApiRole, type ApiAuthResult } from "@/lib/api-security";
import { canUseDemoFallback } from "@/lib/runtime-mode";

const readRoles = ["service_admin", "team_lead", "platform_admin"] as const;
const mutationRoles: Record<AdminResource, Array<(typeof readRoles)[number]>> = {
  customers: ["service_admin", "platform_admin"],
  objects: ["service_admin", "team_lead", "platform_admin"],
  employees: ["service_admin", "platform_admin"],
  schedules: ["service_admin", "team_lead", "platform_admin"],
  checklists: ["service_admin", "team_lead", "platform_admin"]
};

const allowedFields: Record<AdminResource, string[]> = {
  customers: ["name", "company", "contact", "contactName", "email", "phone", "status"],
  objects: ["name", "address", "type", "active", "customerId", "gpsRequired", "signatureRequired", "photoVisibilitySetting"],
  employees: ["name", "email", "language", "status", "assignedObjects", "assignedObjectIds"],
  schedules: ["name", "objectId", "assignedEmployeeId", "scheduledStart", "scheduledEnd", "recurrence", "requiresGps", "requiresSignature", "notifyCustomer", "checklistId", "status"],
  checklists: ["name", "objectId", "tasks", "active"]
};

async function resolveResource(params: Promise<{ resource: string }>) {
  const { resource } = await params;
  return isAdminResource(resource) ? resource : null;
}

function scoped(auth: Extract<ApiAuthResult, { ok: true }>, row: ResourceRecord) {
  return auth.session.role === "platform_admin" || row.organizationId === auth.session.organizationId;
}

function sanitize(resource: AdminResource, input: Record<string, unknown>) {
  const output: Record<string, unknown> = {};
  for (const key of allowedFields[resource]) if (Object.prototype.hasOwnProperty.call(input, key)) output[key] = input[key];
  if (typeof output.name === "string") output.name = output.name.trim().slice(0, 160);
  if (typeof output.company === "string") output.company = output.company.trim().slice(0, 160);
  if (typeof output.address === "string") output.address = output.address.trim().slice(0, 300);
  if (typeof output.email === "string") output.email = output.email.trim().toLowerCase().slice(0, 254);
  if (typeof output.phone === "string") output.phone = output.phone.trim().slice(0, 40);
  if (typeof output.tasks !== "undefined" && (!Array.isArray(output.tasks) || output.tasks.length > 250)) throw new Error("Ungültige oder zu große Aufgabenliste.");
  if (Array.isArray(output.assignedObjectIds)) output.assignedObjectIds = output.assignedObjectIds.map(String).slice(0, 100);
  return output;
}

function liveMutationBlocked(auth: Extract<ApiAuthResult, { ok: true }>) {
  return auth.session.mode === "supabase" || !canUseDemoFallback();
}

export async function GET(_request: Request, { params }: { params: Promise<{ resource: string }> }) {
  const auth = await requireApiRole([...readRoles]);
  if (!auth.ok) return auth.response;
  const resource = await resolveResource(params);
  if (!resource) return NextResponse.json({ ok: false, message: "Unbekannte Ressource." }, { status: 404 });
  const items = (await readAdminResource(resource)).filter((item) => scoped(auth, item));
  return NextResponse.json({ ok: true, items }, { headers: { "cache-control": "no-store" } });
}

export async function POST(request: Request, { params }: { params: Promise<{ resource: string }> }) {
  const resource = await resolveResource(params);
  if (!resource) return NextResponse.json({ ok: false, message: "Unbekannte Ressource." }, { status: 404 });
  const auth = await requireApiRole(mutationRoles[resource]);
  if (!auth.ok) return auth.response;
  if (resource === "employees") return NextResponse.json({ ok: false, code: "use_invite_flow", message: "Benutzerkonten werden ausschließlich über den Einladungsprozess angelegt." }, { status: 409 });
  if (liveMutationBlocked(auth)) return NextResponse.json({ ok: false, code: "dedicated_live_endpoint_required", message: "Diese generische Demo-Verwaltung ist im Live-Modus deaktiviert. Verwende den RLS-geschützten Fachworkflow." }, { status: 409 });
  const input = await request.json().catch(() => ({})) as Record<string, unknown>;
  try {
    const safe = sanitize(resource, input);
    if (!(safe.name || safe.company)) return NextResponse.json({ ok: false, message: "Name fehlt." }, { status: 400 });
    return NextResponse.json({ ok: true, item: await createAdminResource(resource, { ...safe, organizationId: auth.session.organizationId, createdBy: auth.session.userId }) }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ ok: false, message: error instanceof Error ? error.message : "Ungültige Eingabe." }, { status: 400 });
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ resource: string }> }) {
  const resource = await resolveResource(params);
  if (!resource) return NextResponse.json({ ok: false, message: "Unbekannte Ressource." }, { status: 404 });
  const auth = await requireApiRole(mutationRoles[resource]);
  if (!auth.ok) return auth.response;
  if (liveMutationBlocked(auth)) return NextResponse.json({ ok: false, code: "dedicated_live_endpoint_required", message: "Diese generische Demo-Verwaltung ist im Live-Modus deaktiviert." }, { status: 409 });
  const { id, patch } = await request.json().catch(() => ({})) as { id?: unknown; patch?: Record<string, unknown> };
  if (!id) return NextResponse.json({ ok: false, message: "ID fehlt." }, { status: 400 });
  const current = (await readAdminResource(resource)).find((item) => item.id === String(id));
  if (!current || !scoped(auth, current)) return NextResponse.json({ ok: false, message: "Nicht gefunden." }, { status: 404 });
  try {
    const safe = sanitize(resource, patch || {});
    const item = await updateAdminResource(resource, String(id), { ...safe, updatedBy: auth.session.userId });
    return item ? NextResponse.json({ ok: true, item }) : NextResponse.json({ ok: false, message: "Nicht gefunden." }, { status: 404 });
  } catch (error) {
    return NextResponse.json({ ok: false, message: error instanceof Error ? error.message : "Ungültige Eingabe." }, { status: 400 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ resource: string }> }) {
  const resource = await resolveResource(params);
  if (!resource) return NextResponse.json({ ok: false, message: "Unbekannte Ressource." }, { status: 404 });
  const auth = await requireApiRole(mutationRoles[resource]);
  if (!auth.ok) return auth.response;
  if (liveMutationBlocked(auth)) return NextResponse.json({ ok: false, code: "dedicated_live_endpoint_required", message: "Diese generische Demo-Verwaltung ist im Live-Modus deaktiviert." }, { status: 409 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ ok: false, message: "ID fehlt." }, { status: 400 });
  const current = (await readAdminResource(resource)).find((item) => item.id === id);
  if (!current || !scoped(auth, current)) return NextResponse.json({ ok: false, message: "Nicht gefunden." }, { status: 404 });
  return NextResponse.json({ ok: true, ...(await deleteAdminResource(resource, id)) });
}
