import { NextResponse } from "next/server";
import { sendEmail } from "@/lib/email";
import { requireApiPermission } from "@/lib/api-security";
import { EmailSchema, NonEmptyString, parseOrThrow, safeJsonError } from "@/lib/validators";
import { z } from "zod";

const EmailRequestSchema = z.object({
  to: EmailSchema,
  subject: NonEmptyString.max(160),
  html: z.string().max(10000).optional(),
  text: z.string().max(5000).optional(),
  eventType: z.string().max(120).optional()
});

export async function POST(request: Request) {
  const auth = await requireApiPermission("message_customers");
  if (!auth.ok && process.env.AUTH_GUARD === "strict") return auth.response;
  try {
    const input = parseOrThrow(EmailRequestSchema, await request.json().catch(() => ({})));
    const result = await sendEmail({ ...input, organizationId: auth.ok ? auth.session.organizationId : undefined });
    return NextResponse.json({ ok: result.ok, result });
  } catch (error) {
    return NextResponse.json({ ok: false, message: safeJsonError(error) }, { status: 400 });
  }
}
