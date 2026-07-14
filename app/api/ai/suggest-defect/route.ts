import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/api-security";

export async function POST(request: Request) {
  const auth = await requireApiRole(["employee", "team_lead", "service_admin", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const body = await request.json().catch(() => ({}));
  const raw = typeof body.text === "string" ? body.text : "";
  if (raw.trim().length < 3 || raw.length > 3000) return NextResponse.json({ ok: false, message: "Bitte eine Beschreibung mit 3 bis 3.000 Zeichen eingeben." }, { status: 422 });
  const text = `${raw} ${typeof body.fileName === "string" ? body.fileName.slice(0, 120) : ""}`.toLowerCase();
  const soap = text.includes("seife") || text.includes("spender");
  const light = text.includes("lampe") || text.includes("licht");
  const trash = text.includes("müll") || text.includes("deckel");
  const suggestion = soap
    ? { title: "Seifenspender prüfen", areaId: "area-wc-d", priority: "Mittel", description: "Der Seifenspender wirkt locker oder nicht vollständig funktionsfähig. Bitte Befestigung und Füllstand prüfen." }
    : light
      ? { title: "Beleuchtung prüfen", areaId: "area-entry", priority: "Hoch", description: "Eine Beleuchtung scheint ausgefallen zu sein. Bitte Leuchtmittel und technische Zuständigkeit prüfen." }
      : trash
        ? { title: "Mülleimer prüfen", areaId: "area-entry", priority: "Mittel", description: "Am Mülleimer ist möglicherweise eine Beschädigung oder ein loses Bauteil vorhanden. Austausch oder Reparatur prüfen." }
        : { title: "Mangel manuell prüfen", areaId: "area-wc-d", priority: "Mittel", description: "Bitte Bereich, Ursache und gewünschte Maßnahme ergänzen. Dieser Assistenzvorschlag muss vor Speicherung manuell bestätigt werden." };
  return NextResponse.json({ ok: true, suggestion, classification: "KI-Hinweis", requiresConfirmation: true });
}
