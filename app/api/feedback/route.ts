import { NextResponse } from "next/server";
import { appendJsonItem, readJsonFile } from "@/lib/server-store";
import { requireApiSession } from "@/lib/api-security";

type FeedbackItem = { id: string; organizationId: string; createdBy: string; audience: "admin" | "customer"; type: "bug" | "idea" | "workflow" | "question"; subject: string; body: string; route?: string; status: "offen" | "in_pruefung" | "umgesetzt"; priority: "normal" | "hoch"; createdAt: string };

export async function GET() {
  const auth = await requireApiSession();
  if (!auth.ok) return auth.response;
  const all = await readJsonFile<FeedbackItem[]>("feedback.json", []);
  const items = auth.session.role === "platform_admin" ? all : all.filter((item) => item.organizationId === auth.session.organizationId && (["service_admin", "team_lead"].includes(auth.session.role) || item.createdBy === auth.session.userId));
  return NextResponse.json({ ok: true, items: items.slice(0, 200) });
}

export async function POST(request: Request) {
  const auth = await requireApiSession();
  if (!auth.ok) return auth.response;
  const input = await request.json().catch(() => ({}));
  const subject = typeof input.subject === "string" ? input.subject.trim().slice(0, 160) : "";
  const body = typeof input.body === "string" ? input.body.trim().slice(0, 4000) : "";
  if (subject.length < 3 || body.length < 3) return NextResponse.json({ ok: false, message: "Betreff und Beschreibung sind erforderlich." }, { status: 422 });
  const type = ["bug", "idea", "workflow", "question"].includes(String(input.type)) ? input.type as FeedbackItem["type"] : "question";
  const item: FeedbackItem = {
    id: `fb-${crypto.randomUUID()}`,
    organizationId: auth.session.organizationId,
    createdBy: auth.session.userId,
    audience: ["customer", "property_manager"].includes(auth.session.role) ? "customer" : "admin",
    type,
    subject,
    body,
    route: typeof input.route === "string" && input.route.startsWith("/") ? input.route.slice(0, 200) : undefined,
    status: "offen",
    priority: type === "bug" ? "hoch" : "normal",
    createdAt: new Date().toISOString()
  };
  await appendJsonItem("feedback.json", item, []);
  return NextResponse.json({ ok: true, item }, { status: 201 });
}
