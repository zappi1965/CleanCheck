import { NextResponse } from "next/server";
import { reportTemplates, type ReportTemplate } from "@/lib/report-templates";
import { appendJsonItem, readJsonFile } from "@/lib/server-store";
import { requireApiRole } from "@/lib/api-security";

export type StoredReportTemplate = ReportTemplate & { organizationId: string; createdBy: string; updatedAt: string };

export async function GET() {
  const auth = await requireApiRole(["service_admin", "team_lead", "customer", "property_manager", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const custom = await readJsonFile<StoredReportTemplate[]>("report-templates.json", []);
  const visible = auth.session.role === "platform_admin" ? custom : custom.filter((item) => item.organizationId === auth.session.organizationId);
  return NextResponse.json({ ok: true, items: [...reportTemplates, ...visible] });
}

export async function POST(request: Request) {
  const auth = await requireApiRole(["service_admin", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const input = await request.json().catch(() => ({}));
  const name = typeof input.name === "string" ? input.name.trim().slice(0, 160) : "";
  const sections = Array.isArray(input.sections) ? input.sections.filter((item: unknown): item is string => typeof item === "string").map((item: string) => item.trim().slice(0, 120)).filter(Boolean).slice(0, 30) : [];
  const audience = ["customer", "internal", "management"].includes(String(input.audience)) ? input.audience as ReportTemplate["audience"] : "internal";
  if (name.length < 3 || !sections.length) return NextResponse.json({ ok: false, message: "Name und mindestens ein Berichtsabschnitt sind erforderlich." }, { status: 422 });
  const item: StoredReportTemplate = {
    id: `tpl-${crypto.randomUUID()}`,
    organizationId: auth.session.organizationId,
    name,
    audience,
    sections,
    branding: typeof input.branding === "string" ? input.branding.trim().slice(0, 240) : "Mandantenbranding",
    default: false,
    createdBy: auth.session.userId,
    updatedAt: new Date().toISOString()
  };
  await appendJsonItem("report-templates.json", item, []);
  return NextResponse.json({ ok: true, item, message: "Berichtsvorlage gespeichert." }, { status: 201 });
}
