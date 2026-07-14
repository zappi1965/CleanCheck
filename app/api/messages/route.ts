import { NextResponse } from "next/server";
import { appendJsonItem, readJsonFile } from "@/lib/server-store";
import { requireApiSession } from "@/lib/api-security";

const messageTypes = ["allgemein", "objekt", "einsatz", "mangel", "interne_notiz", "support"] as const;
const visibilities = ["intern", "auftraggeber", "plattform_support", "objektleiter"] as const;

type Message = {
  id: string;
  organizationId: string;
  customerOrganizationId?: string;
  createdBy: string;
  type: typeof messageTypes[number];
  visibility: typeof visibilities[number];
  subject: string;
  body: string;
  status: "offen" | "beantwortet" | "erledigt";
  createdAt: string;
};

const seed: Message[] = [
  { id: "msg-1", organizationId: "org-saubernord", customerOrganizationId: "org-mueller", createdBy: "u-customer", type: "mangel", visibility: "auftraggeber", subject: "Spiegel Damen-WC", body: "Im Damen-WC war der Spiegel noch verschmiert.", status: "offen", createdAt: "2026-07-07T09:18:00+02:00" },
  { id: "msg-2", organizationId: "org-saubernord", createdBy: "u-lead", type: "interne_notiz", visibility: "intern", subject: "Nächster Einsatz", body: "Spiegel im Damen-WC besonders prüfen. Nicht für Auftraggeber sichtbar.", status: "beantwortet", createdAt: "2026-07-07T09:22:00+02:00" }
];

function visibleToSession(message: Message, role: string, organizationId: string) {
  if (role === "platform_admin") return true;
  if (role === "customer" || role === "property_manager") return message.visibility === "auftraggeber" && message.customerOrganizationId === organizationId;
  if (role === "employee") return message.organizationId === organizationId && ["intern", "objektleiter"].includes(message.visibility);
  return message.organizationId === organizationId;
}

export async function GET() {
  const auth = await requireApiSession();
  if (!auth.ok) return auth.response;
  const items = await readJsonFile<Message[]>("messages.json", seed);
  return NextResponse.json({ ok: true, items: items.filter((item) => visibleToSession(item, auth.session.role, auth.session.organizationId)) });
}

export async function POST(request: Request) {
  const auth = await requireApiSession();
  if (!auth.ok) return auth.response;
  const input = await request.json().catch(() => ({})) as Record<string, unknown>;
  const type = messageTypes.includes(input.type as typeof messageTypes[number]) ? input.type as typeof messageTypes[number] : "allgemein";
  let visibility = visibilities.includes(input.visibility as typeof visibilities[number]) ? input.visibility as typeof visibilities[number] : "intern";
  if (["customer", "property_manager"].includes(auth.session.role)) visibility = "auftraggeber";
  if (auth.session.role === "employee" && !["intern", "objektleiter"].includes(visibility)) visibility = "objektleiter";
  const subject = String(input.subject || "").trim().slice(0, 180);
  const body = String(input.body || "").trim().slice(0, 5000);
  if (!subject || !body) return NextResponse.json({ ok: false, message: "Betreff und Nachricht sind erforderlich." }, { status: 400 });
  const isCustomer = ["customer", "property_manager"].includes(auth.session.role);
  const message: Message = {
    id: `msg-${crypto.randomUUID()}`,
    organizationId: isCustomer ? "org-saubernord" : auth.session.organizationId,
    customerOrganizationId: isCustomer ? auth.session.organizationId : typeof input.customerOrganizationId === "string" ? input.customerOrganizationId.slice(0, 100) : undefined,
    createdBy: auth.session.userId,
    type,
    visibility,
    subject,
    body,
    status: "offen",
    createdAt: new Date().toISOString()
  };
  await appendJsonItem<Message>("messages.json", message, seed);
  return NextResponse.json({ ok: true, message });
}
