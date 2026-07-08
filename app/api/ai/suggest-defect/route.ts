import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const text = `${body.text || ""} ${body.fileName || ""}`.toLowerCase();
  const soap = text.includes("seife") || text.includes("spender");
  const light = text.includes("lampe") || text.includes("licht");
  const trash = text.includes("müll") || text.includes("deckel");
  const suggestion = soap
    ? { title: "Seifenspender prüfen", areaId: "area-wc-d", priority: "Mittel", description: "Der Seifenspender wirkt locker oder nicht vollständig funktionsfähig. Bitte Befestigung und Füllstand prüfen." }
    : light
      ? { title: "Lampe defekt", areaId: "area-entry", priority: "Hoch", description: "Eine Beleuchtung scheint ausgefallen zu sein. Bitte Leuchtmittel beziehungsweise technische Zuständigkeit prüfen." }
      : trash
        ? { title: "Mülleimer beschädigt", areaId: "area-entry", priority: "Mittel", description: "Am Mülleimer ist eine Beschädigung oder ein loses Bauteil erkennbar. Austausch oder Reparatur prüfen." }
        : { title: "Mangel prüfen", areaId: "area-wc-d", priority: "Mittel", description: "Bitte Bereich, Ursache und gewünschte Maßnahme ergänzen. Dieser KI-Vorschlag muss vor Speicherung geprüft werden." };
  return NextResponse.json({ ok: true, suggestion, rule: "KI/Assistenz ist im MVP regelbasiert simuliert und nie automatisch final." });
}
