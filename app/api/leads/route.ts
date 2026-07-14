import { NextResponse } from "next/server";
import { seedLeads } from "@/lib/demo-data";
import { readJsonFile, writeJsonFile, updateJsonItem } from "@/lib/server-store";
import { hasSupabaseServer, supabaseRest } from "@/lib/supabase-rest";
import type { Lead } from "@/lib/types";
import { LeadInputSchema, parseOrThrow, safeJsonError } from "@/lib/validators";
import { shouldFailInsteadOfFallback } from "@/lib/runtime-mode";
import { requireApiPermission } from "@/lib/api-security";
import { sendEmail } from "@/lib/email";
import { consumeRateLimit, requestFingerprint } from "@/lib/rate-limit";

const STORE = "leads.json";
const DEFAULT_ORG_ID = "00000000-0000-0000-0000-000000000001";

function statusToDb(status?: Lead["status"]) {
  return status === "Kontaktiert" ? "contacted" : status === "Demo geplant" ? "demo_scheduled" : status === "Angebot gesendet" ? "offer_sent" : status === "Gewonnen" ? "won" : status === "Verloren" ? "lost" : "new";
}

function toDbLead(lead: Partial<Lead> & { privacyAccepted?: boolean }, partial = false) {
  const row: Record<string, unknown> = {};
  const put = (key: string, value: unknown) => { if (!partial || value !== undefined) row[key] = value; };
  put("external_id", lead.id);
  put("organization_id", DEFAULT_ORG_ID);
  put("name", lead.name);
  put("company", lead.company);
  put("email", lead.email);
  put("phone", lead.phone || null);
  put("industry", lead.industry || null);
  put("role", lead.role || null);
  put("objects_count", lead.objects ? Number(lead.objects) || null : undefined);
  put("employees_count", lead.employees ? Number(lead.employees) || null : undefined);
  put("desired_features", lead.features || undefined);
  put("message", lead.message || null);
  put("privacy_accepted", lead.privacyAccepted ?? true);
  put("status", lead.status ? statusToDb(lead.status) : undefined);
  put("notes", lead.notes || null);
  put("demo_date", lead.demoDate || null);
  return row;
}

function fromDbLead(row: Record<string, unknown>): Lead {
  const statusMap: Record<string, Lead["status"]> = { new: "Neu", contacted: "Kontaktiert", demo_scheduled: "Demo geplant", offer_sent: "Angebot gesendet", won: "Gewonnen", lost: "Verloren" };
  return {
    id: String(row.external_id || row.id),
    name: String(row.name || ""),
    company: String(row.company || ""),
    email: String(row.email || ""),
    phone: String(row.phone || ""),
    industry: String(row.industry || ""),
    role: String(row.role || ""),
    objects: String(row.objects_count || ""),
    employees: String(row.employees_count || ""),
    features: Array.isArray(row.desired_features) ? row.desired_features.map(String) : [],
    message: String(row.message || ""),
    status: statusMap[String(row.status)] || "Neu",
    notes: String(row.notes || ""),
    demoDate: String(row.demo_date || ""),
    createdAt: String(row.created_at || new Date().toISOString())
  };
}

export async function GET() {
  const auth = await requireApiPermission("manage_customers");
  if (!auth.ok) return auth.response;
  if (hasSupabaseServer()) {
    try {
      const rows = await supabaseRest<Record<string, unknown>[]>("/rest/v1/leads?select=*&order=created_at.desc");
      return NextResponse.json(rows.map(fromDbLead));
    } catch (error) {
      if (shouldFailInsteadOfFallback()) throw error;
      console.warn("Supabase leads read failed, using local fallback", error);
    }
  }
  return NextResponse.json(await readJsonFile<Lead[]>(STORE, seedLeads));
}

export async function POST(request: Request) {
  const rate = consumeRateLimit(requestFingerprint(request, "leads"), 10, 15 * 60 * 1000);
  if (!rate.allowed) return NextResponse.json({ ok: false, message: "Zu viele Anfragen. Bitte später erneut versuchen." }, { status: 429, headers: { "retry-after": String(rate.retryAfterSeconds) } });
  try {
    const parsed = parseOrThrow(LeadInputSchema, await request.json().catch(() => ({})));
    if (parsed.privacyAccepted !== true) return NextResponse.json({ ok: false, message: "Datenschutz-Zustimmung fehlt." }, { status: 400 });
    const nextLead: Lead = {
      id: `lead-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`,
      name: parsed.name,
      company: parsed.company,
      email: parsed.email,
      phone: parsed.phone || "",
      industry: parsed.industry || "",
      role: parsed.role || "",
      objects: parsed.objects || "",
      employees: parsed.employees || "",
      features: parsed.features || [],
      message: parsed.message || "",
      status: "Neu",
      createdAt: new Date().toISOString()
    };
    if (hasSupabaseServer()) {
      try {
        const rows = await supabaseRest<Record<string, unknown>[]>("/rest/v1/leads?select=*", {
          method: "POST",
          headers: { prefer: "return=representation" },
          body: JSON.stringify(toDbLead(nextLead))
        });
        const saved = fromDbLead(rows[0]);
        await sendEmail({ to: process.env.LEAD_NOTIFY_EMAIL || "admin@cleancheck.demo", subject: `Neuer CleanCheck Lead: ${saved.company}`, text: `${saved.name} (${saved.email}) hat eine Demo angefragt.`, eventType: "lead_created", organizationId: DEFAULT_ORG_ID });
        return NextResponse.json(saved);
      } catch (error) {
        if (shouldFailInsteadOfFallback()) throw error;
        console.warn("Supabase leads insert failed, using local fallback", error);
      }
    }
    const current = await readJsonFile<Lead[]>(STORE, seedLeads);
    await writeJsonFile(STORE, [nextLead, ...current.filter((item) => item.id !== nextLead.id)]);
    return NextResponse.json(nextLead);
  } catch (error) {
    return NextResponse.json({ ok: false, message: safeJsonError(error) }, { status: 400 });
  }
}

function sanitizeLeadPatch(input: Partial<Lead>) {
  const patch: Partial<Lead> = {};
  const text = (value: unknown, max: number) => typeof value === "string" ? value.trim().slice(0, max) : undefined;
  const statuses: Lead["status"][] = ["Neu", "Kontaktiert", "Demo geplant", "Angebot gesendet", "Gewonnen", "Verloren"];
  if (statuses.includes(input.status as Lead["status"])) patch.status = input.status;
  const notes = text(input.notes, 3000);
  if (notes !== undefined) patch.notes = notes;
  const demoDate = text(input.demoDate, 40);
  if (demoDate !== undefined) patch.demoDate = demoDate;
  const phone = text(input.phone, 80);
  if (phone !== undefined) patch.phone = phone;
  return patch;
}

export async function PATCH(request: Request) {
  const auth = await requireApiPermission("manage_customers");
  if (!auth.ok) return auth.response;
  const body = await request.json().catch(() => ({})) as { id: string; patch: Partial<Lead> };
  if (!body.id) return NextResponse.json({ ok: false, message: "Lead-ID fehlt." }, { status: 400 });
  const patch = sanitizeLeadPatch(body.patch || {});
  if (!Object.keys(patch).length) return NextResponse.json({ ok: false, message: "Keine gültigen Änderungen übermittelt." }, { status: 422 });
  if (hasSupabaseServer()) {
    try {
      const rows = await supabaseRest<Record<string, unknown>[]>(`/rest/v1/leads?or=(external_id.eq.${encodeURIComponent(body.id)},id.eq.${encodeURIComponent(body.id)})&select=*`, {
        method: "PATCH",
        headers: { prefer: "return=representation" },
        body: JSON.stringify(toDbLead({ ...patch, id: body.id }, true))
      });
      return NextResponse.json(fromDbLead(rows[0]));
    } catch (error) {
      if (shouldFailInsteadOfFallback()) throw error;
      console.warn("Supabase leads update failed, using local fallback", error);
    }
  }
  const updated = await updateJsonItem<Lead>(STORE, body.id, patch, seedLeads);
  return NextResponse.json(updated);
}
