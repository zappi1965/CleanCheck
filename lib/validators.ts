import { z } from "zod";

export const EmailSchema = z.string().email().max(254);
export const NonEmptyString = z.string().trim().min(1).max(500);
export const IdSchema = z.string().trim().min(1).max(120).regex(/^[a-zA-Z0-9_:.\-]+$/);

export const LeadInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
  company: z.string().trim().min(1).max(160),
  email: EmailSchema,
  phone: z.string().trim().max(80).optional().default(""),
  industry: z.string().trim().max(120).optional().default(""),
  role: z.string().trim().max(120).optional().default(""),
  objects: z.string().trim().max(80).optional().default(""),
  employees: z.string().trim().max(80).optional().default(""),
  features: z.array(z.string().trim().max(80)).optional().default([]),
  message: z.string().trim().max(3000).optional().default(""),
  privacyAccepted: z.boolean().optional()
});

export const DefectInputSchema = z.object({
  id: z.string().optional(),
  shiftId: z.string().optional(),
  objectId: z.string().optional(),
  areaId: z.string().optional(),
  title: z.string().trim().min(2).max(160),
  description: z.string().trim().max(3000).optional().default(""),
  priority: z.enum(["Niedrig", "Mittel", "Hoch"]).optional().default("Mittel"),
  potentialExtraService: z.boolean().optional(),
  visibleToCustomer: z.boolean().optional()
});

export const RatingInputSchema = z.object({
  shiftId: z.string().trim().min(1),
  rating: z.number().min(1).max(5),
  comment: z.string().trim().max(2000).optional().default("")
});

export const CompletionInputSchema = z.object({
  shiftId: z.string().trim().min(1).default("shift-today"),
  force: z.boolean().optional().default(false)
});

export const SmartSetupInputSchema = z.object({
  industry: z.string().trim().max(120).optional(),
  objectType: z.string().trim().max(120).optional(),
  objectName: z.string().trim().max(160).optional(),
  customerName: z.string().trim().max(160).optional(),
  frequency: z.string().trim().max(80).optional(),
  rooms: z.array(z.string().trim().max(120)).optional(),
  photoLevel: z.enum(["none", "basic", "strict", "before_after"]).optional()
});

export function parseOrThrow<T>(schema: z.ZodSchema<T>, input: unknown): T {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    const message = parsed.error.issues.map((issue) => `${issue.path.join(".") || "Feld"}: ${issue.message}`).join("; ");
    throw new Error(message);
  }
  return parsed.data;
}

export function safeJsonError(error: unknown) {
  return error instanceof Error ? error.message : "Ungültige Eingabe.";
}

export const SignatureInputSchema = z.object({
  shiftId: z.string().trim().min(1).default("shift-today"),
  signerName: z.string().trim().min(2).max(160),
  signerRole: z.enum(["employee", "customer", "team_lead", "service_admin", "property_manager"]).default("employee"),
  signatureMethod: z.enum(["drawn_on_device", "typed_confirmation"]).default("drawn_on_device"),
  imageUrl: z.string().trim().max(200000).optional(),
  deviceLabel: z.string().trim().max(240).optional(),
  consentText: z.string().trim().max(1000).optional(),
  signedAt: z.string().optional(),
  locationStatus: z.enum(["not_requested", "granted", "denied", "unavailable"]).optional().default("not_requested")
});

export const TaskCompletionInputSchema = z.object({
  completed: z.boolean(),
  note: z.string().trim().max(1000).optional().default("")
});

export const CheckInInputSchema = z.object({
  qrToken: z.string().trim().max(240).optional(),
  withoutQrReason: z.string().trim().max(500).optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  locationStatus: z.enum(["not_requested", "granted", "denied", "unavailable"]).optional().default("not_requested")
});
