import { NextResponse } from "next/server";
import { requestId } from "@/lib/api-response";
import { readAdminResource, updateAdminResource } from "@/lib/pilot-resources";
import { requireApiPermission, canAccessObjectId } from "@/lib/api-security";
import { serviceObjects } from "@/lib/demo-data";
import { supabaseUserRest } from "@/lib/supabase-rest";

export async function POST(request: Request) {
  const auth = await requireApiPermission("manage_employees");
  if (!auth.ok) return auth.response;
  const id = requestId("access");
  const input = await request.json().catch(() => ({})) as { employeeId?: unknown; objectId?: unknown; objectName?: unknown };
  const employeeId = String(input.employeeId || "").trim();
  const objectId = String(input.objectId || "").trim();
  if (!employeeId || !objectId) return NextResponse.json({ ok: false, code: "missing_fields", message: "Gültige Mitarbeiter- und Objekt-ID sind erforderlich.", requestId: id }, { status: 400 });

  if (auth.session.mode === "supabase") {
    if (!auth.session.accessToken) return NextResponse.json({ ok: false, code: "reauth_required", message: "Sitzung muss erneut bestätigt werden.", requestId: id }, { status: 401 });
    try {
      const objects = await supabaseUserRest<Array<{ id: string; name: string; organization_id: string }>>(`/rest/v1/objects?or=(id.eq.${encodeURIComponent(objectId)},external_id.eq.${encodeURIComponent(objectId)})&organization_id=eq.${encodeURIComponent(auth.session.organizationId)}&select=id,name,organization_id&limit=1`, auth.session.accessToken);
      const object = objects[0];
      if (!object) return NextResponse.json({ ok: false, code: "not_found", message: "Objekt nicht gefunden.", requestId: id }, { status: 404 });
      const profiles = await supabaseUserRest<Array<{ id: string }>>(`/rest/v1/profiles?or=(id.eq.${encodeURIComponent(employeeId)},external_id.eq.${encodeURIComponent(employeeId)})&select=id&limit=1`, auth.session.accessToken);
      const profile = profiles[0];
      if (!profile) return NextResponse.json({ ok: false, code: "not_found", message: "Mitarbeiter nicht gefunden.", requestId: id }, { status: 404 });
      const memberships = await supabaseUserRest<Array<{ id: string; object_ids: string[] | null }>>(`/rest/v1/organization_members?organization_id=eq.${encodeURIComponent(auth.session.organizationId)}&user_id=eq.${encodeURIComponent(profile.id)}&active=eq.true&select=id,object_ids&limit=1`, auth.session.accessToken);
      const membership = memberships[0];
      if (!membership) return NextResponse.json({ ok: false, code: "not_found", message: "Aktive Organisationszuordnung nicht gefunden.", requestId: id }, { status: 404 });
      const objectIds = Array.from(new Set([...(membership.object_ids || []), object.id])).slice(0, 500);
      await supabaseUserRest(`/rest/v1/organization_members?id=eq.${encodeURIComponent(membership.id)}`, auth.session.accessToken, {
        method: "PATCH",
        headers: { prefer: "return=minimal" },
        body: JSON.stringify({ object_ids: objectIds })
      });
      return NextResponse.json({ ok: true, requestId: id, item: { employeeId: profile.id, objectId: object.id, objectName: object.name, assignedObjectIds: objectIds }, message: "Objektzugriff aktualisiert." });
    } catch (error) {
      console.error("access assignment failed", { requestId: id, error });
      return NextResponse.json({ ok: false, code: "assignment_failed", message: "Objektzugriff konnte nicht aktualisiert werden.", requestId: id }, { status: 502 });
    }
  }

  const object = serviceObjects.find((item) => item.id === objectId) || serviceObjects.find((item) => item.name === String(input.objectName || ""));
  if (!object) return NextResponse.json({ ok: false, code: "not_found", message: "Objekt nicht gefunden.", requestId: id }, { status: 404 });
  if (!canAccessObjectId(auth.session, object.id)) return NextResponse.json({ ok: false, code: "forbidden", message: "Kein Zugriff auf dieses Objekt.", requestId: id }, { status: 403 });
  const employee = (await readAdminResource("employees")).find((item) => item.id === employeeId && item.organizationId === auth.session.organizationId);
  if (!employee) return NextResponse.json({ ok: false, code: "not_found", message: "Mitarbeiter nicht gefunden.", requestId: id }, { status: 404 });
  const currentIds = Array.isArray(employee.assignedObjectIds) ? employee.assignedObjectIds.map(String) : [];
  const assignedObjectIds = Array.from(new Set([...currentIds, object.id])).slice(0, 100);
  const names = serviceObjects.filter((item) => assignedObjectIds.includes(item.id)).map((item) => item.name).join(", ");
  const item = await updateAdminResource("employees", employeeId, { assignedObjects: names, assignedObjectIds, accessUpdatedAt: new Date().toISOString(), accessUpdatedBy: auth.session.userId });
  return NextResponse.json({ ok: true, requestId: id, item, message: "Objektzugriff aktualisiert." });
}
