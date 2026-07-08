import { NextResponse } from "next/server";
import { appendJsonItem, readJsonFile } from "@/lib/server-store";
import { requireApiSession } from "@/lib/api-security";

export type ReportDownloadLog = { id: string; reportId: string; userId?: string; role?: string; ip?: string; userAgent?: string; createdAt: string };

export async function GET() {
  const auth = await requireApiSession();
  if (!auth.ok && process.env.AUTH_GUARD === "strict") return auth.response;
  return NextResponse.json({ ok: true, items: await readJsonFile<ReportDownloadLog[]>("report-download-logs", []) });
}

export async function POST(request: Request) {
  const auth = await requireApiSession();
  if (!auth.ok && process.env.AUTH_GUARD === "strict") return auth.response;
  const body = await request.json().catch(() => ({}));
  const item: ReportDownloadLog = {
    id: `download-${Date.now()}`,
    reportId: String(body.reportId || "report-shift-today"),
    userId: auth.ok ? auth.session.userId : undefined,
    role: auth.ok ? auth.session.role : undefined,
    userAgent: request.headers.get("user-agent") || undefined,
    ip: request.headers.get("x-forwarded-for") || undefined,
    createdAt: new Date().toISOString()
  };
  await appendJsonItem<ReportDownloadLog>("report-download-logs", item);
  return NextResponse.json({ ok: true, item });
}
