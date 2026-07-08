import { NextResponse } from "next/server";
import { appendJsonItem } from "@/lib/server-store";
import { writePilotState } from "@/lib/pilot-store";
import type { DemoState, OfflineQueueItem } from "@/lib/demo-state-shared";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const queue = (body.queue || []) as OfflineQueueItem[];
  const state = body.state as DemoState | undefined;
  if (state?.shifts) await writePilotState({ ...state, syncStatus: "online", offlineQueue: [] });
  await appendJsonItem("sync-log.json", { id: `sync-${Date.now()}`, items: queue.length, itemTypes: queue.map((item) => item.type), createdAt: new Date().toISOString() }, []);
  return NextResponse.json({ ok: true, synced: queue.length, note: "Offline-Queue im Demo-/Pilotmodus verarbeitet. Supabase-Writes laufen über die bestehenden Pilot-APIs." });
}
