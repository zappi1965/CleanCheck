import { requireApiRole } from "@/lib/api-security";
import { NextResponse } from "next/server";
const steps = [
  { id: "company", label: "Firma angelegt", done: true, href: "/admin/settings" }, { id: "customer", label: "Pilotkunde ausgewählt", done: true, href: "/admin/customers" }, { id: "object", label: "Objekt eingerichtet", done: true, href: "/admin/objects" }, { id: "checklist", label: "Checkliste angepasst", done: true, href: "/admin/checklist-builder" }, { id: "employee", label: "Mitarbeiter eingeladen", done: false, href: "/admin/employee-access" }, { id: "test", label: "Testeinsatz durchgeführt", done: false, href: "/employee/guided/shift-today" }, { id: "report", label: "Bericht freigegeben", done: false, href: "/admin/reports" }, { id: "review", label: "Review dokumentiert", done: false, href: "/admin/feedback" }
];
export async function GET() {
  const auth = await requireApiRole(["service_admin", "team_lead", "platform_admin"]);
  if (!auth.ok) return auth.response; const completed = steps.filter((step) => step.done).length; return NextResponse.json({ ok: true, phase: "pilot", completed, total: steps.length, progress: Math.round((completed / steps.length) * 100), next: steps.find((step) => !step.done), steps }); }
