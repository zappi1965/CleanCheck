import { NextResponse } from "next/server";
import { createAdminResource, deleteAdminResource, isAdminResource, readAdminResource, updateAdminResource } from "@/lib/pilot-resources";
import { requireApiRole } from "@/lib/api-security";

async function resolveResource(params: Promise<{ resource: string }>) {
  const { resource } = await params;
  if (!isAdminResource(resource)) return null;
  return resource;
}

async function ensureAdmin() {
  const auth = await requireApiRole(["service_admin", "team_lead", "platform_admin"]);
  if (!auth.ok && process.env.AUTH_GUARD === "strict") return auth.response;
  return null;
}

export async function GET(_request: Request, { params }: { params: Promise<{ resource: string }> }) {
  const blocked = await ensureAdmin();
  if (blocked) return blocked;
  const resource = await resolveResource(params);
  if (!resource) return NextResponse.json({ ok: false, message: "Unbekannte Ressource." }, { status: 404 });
  return NextResponse.json({ ok: true, items: await readAdminResource(resource) });
}

export async function POST(request: Request, { params }: { params: Promise<{ resource: string }> }) {
  const blocked = await ensureAdmin();
  if (blocked) return blocked;
  const resource = await resolveResource(params);
  if (!resource) return NextResponse.json({ ok: false, message: "Unbekannte Ressource." }, { status: 404 });
  const input = await request.json().catch(() => ({}));
  return NextResponse.json({ ok: true, item: await createAdminResource(resource, input) });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ resource: string }> }) {
  const blocked = await ensureAdmin();
  if (blocked) return blocked;
  const resource = await resolveResource(params);
  if (!resource) return NextResponse.json({ ok: false, message: "Unbekannte Ressource." }, { status: 404 });
  const { id, patch } = await request.json().catch(() => ({}));
  if (!id) return NextResponse.json({ ok: false, message: "ID fehlt." }, { status: 400 });
  const item = await updateAdminResource(resource, String(id), patch || {});
  return item ? NextResponse.json({ ok: true, item }) : NextResponse.json({ ok: false, message: "Nicht gefunden." }, { status: 404 });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ resource: string }> }) {
  const blocked = await ensureAdmin();
  if (blocked) return blocked;
  const resource = await resolveResource(params);
  if (!resource) return NextResponse.json({ ok: false, message: "Unbekannte Ressource." }, { status: 404 });
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ ok: false, message: "ID fehlt." }, { status: 400 });
  return NextResponse.json({ ok: true, ...(await deleteAdminResource(resource, id)) });
}
