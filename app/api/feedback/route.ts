import { NextResponse } from "next/server";
import { appendJsonItem, readJsonFile } from "@/lib/server-store";

type FeedbackItem = { id: string; audience: "admin" | "customer"; type: "bug" | "idea" | "workflow" | "question"; subject: string; body: string; route?: string; status: "offen" | "in_pruefung" | "umgesetzt"; priority: "normal" | "hoch"; createdAt: string };

const seed: FeedbackItem[] = [
  { id: "fb-ui-1", audience: "admin", type: "bug", subject: "DSGVO-Box verdeckte Menüpunkt", body: "In der Sidebar wurde ein Listenpunkt verdeckt. In Stage 17 behoben, als Regressionspunkt weiter beobachtet.", route: "/admin", status: "umgesetzt", priority: "hoch", createdAt: "2026-07-08T18:00:00+02:00" },
  { id: "fb-flow-1", audience: "customer", type: "workflow", subject: "Monatsbericht soll schneller auffindbar sein", body: "Auftraggeber erwartet Monatswert direkt im Portal. Link wurde im Kundenportal ergänzt.", route: "/customer/monthly", status: "in_pruefung", priority: "normal", createdAt: "2026-07-08T18:15:00+02:00" }
];

export async function GET() { return NextResponse.json({ ok: true, items: await readJsonFile<FeedbackItem[]>("feedback.json", seed) }); }

export async function POST(request: Request) {
  const input = await request.json().catch(() => ({}));
  const item: FeedbackItem = { id: `fb-${Date.now()}`, audience: input.audience === "customer" ? "customer" : "admin", type: ["bug", "idea", "workflow", "question"].includes(input.type) ? input.type : "question", subject: String(input.subject || "Neue Rückmeldung").slice(0, 160), body: String(input.body || "").slice(0, 2000), route: String(input.route || "").slice(0, 200), status: "offen", priority: input.type === "bug" ? "hoch" : "normal", createdAt: new Date().toISOString() };
  await appendJsonItem<FeedbackItem>("feedback.json", item, seed);
  return NextResponse.json({ ok: true, item });
}
