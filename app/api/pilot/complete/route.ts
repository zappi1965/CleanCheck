import { NextResponse } from "next/server";
import { completePilotShift, readPilotState } from "@/lib/pilot-store";
import { validateShiftCompletion } from "@/lib/proof-rules";
import { createReportSnapshot } from "@/lib/report-snapshots";
import { appendJsonItem } from "@/lib/server-store";
import { CompletionInputSchema, parseOrThrow, safeJsonError } from "@/lib/validators";
import { requireApiSession, hasPermission } from "@/lib/api-security";
import { sendEmail } from "@/lib/email";

export async function POST(request: Request) {
  const auth = await requireApiSession();
  if (!auth.ok && process.env.AUTH_GUARD === "strict") return auth.response;
  try {
    const body = parseOrThrow(CompletionInputSchema, await request.json().catch(() => ({})));
    const state = await readPilotState();
    const validation = validateShiftCompletion(state, body.shiftId);
    const canForce = auth.ok && hasPermission(auth.session.role, "approve_reports");
    if (!validation.canComplete && !(body.force && canForce)) {
      return NextResponse.json({ ok: false, message: "Einsatz kann im strikten Modus noch nicht abgeschlossen werden.", validation }, { status: 409 });
    }
    await completePilotShift();
    const nextState = await readPilotState();
    const snapshot = createReportSnapshot(nextState, body.shiftId);
    await appendJsonItem("report-snapshots.json", snapshot, []);
    await sendEmail({ to: process.env.REPORT_NOTIFY_EMAIL || "kunde@cleancheck.demo", subject: "CleanCheck Bericht wartet auf Freigabe", text: "Ein Einsatz wurde abgeschlossen und der Bericht wartet auf Freigabe.", eventType: "shift_completed", organizationId: auth.ok ? auth.session.organizationId : undefined });
    return NextResponse.json({ ok: true, state: nextState, validation, snapshot, forced: body.force && canForce });
  } catch (error) {
    return NextResponse.json({ ok: false, message: safeJsonError(error) }, { status: 400 });
  }
}
