import { NextResponse } from "next/server";
import { appendJsonItem, readJsonFile } from "@/lib/server-store";

type Message = {
  id?: string;
  type: "allgemein" | "objekt" | "einsatz" | "mangel" | "interne_notiz" | "support";
  visibility: "intern" | "auftraggeber" | "plattform_support" | "objektleiter";
  subject: string;
  body: string;
  status: "offen" | "beantwortet" | "erledigt";
  createdAt: string;
};

const seed: Message[] = [
  { id: "msg-1", type: "mangel", visibility: "auftraggeber", subject: "Spiegel Damen-WC", body: "Im Damen-WC war der Spiegel noch verschmiert.", status: "offen", createdAt: "2026-07-07T09:18:00+02:00" },
  { id: "msg-2", type: "interne_notiz", visibility: "intern", subject: "Nächster Einsatz", body: "Spiegel im Damen-WC besonders prüfen. Nicht für Auftraggeber sichtbar.", status: "beantwortet", createdAt: "2026-07-07T09:22:00+02:00" }
];

export async function GET() {
  return NextResponse.json({ ok: true, items: await readJsonFile<Message[]>("messages.json", seed) });
}

export async function POST(request: Request) {
  const input = await request.json().catch(() => ({}));
  const message: Message = {
    id: `msg-${Date.now()}`,
    type: input.type || "allgemein",
    visibility: input.visibility || "intern",
    subject: input.subject || "Neue Nachricht",
    body: input.body || "",
    status: input.status || "offen",
    createdAt: new Date().toISOString()
  };
  await appendJsonItem<Message>("messages.json", message, seed);
  return NextResponse.json({ ok: true, message });
}
