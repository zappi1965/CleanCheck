import { appendJsonItem, readJsonFile } from "./server-store";
import { hasSupabaseServer, supabaseRest } from "./supabase-rest";
import { shouldFailInsteadOfFallback } from "./runtime-mode";

export type RetentionPolicy = {
  id: string;
  organizationId: string;
  photoRetentionDays: number;
  voiceNoteRetentionDays: number;
  signatureRetentionDays: number;
  reportRetentionDays: number;
  deleteRequiresExport: boolean;
  updatedAt: string;
};

export type ErasureRequest = {
  id: string;
  organizationId: string;
  requesterEmail: string;
  subjectType: "employee" | "customer" | "object" | "file";
  subjectId: string;
  status: "received" | "in_review" | "export_ready" | "scheduled_for_deletion" | "completed" | "rejected";
  note?: string;
  createdAt: string;
};

export const defaultRetentionPolicy: RetentionPolicy = {
  id: "ret-default",
  organizationId: "00000000-0000-0000-0000-000000000001",
  photoRetentionDays: 365,
  voiceNoteRetentionDays: 30,
  signatureRetentionDays: 1095,
  reportRetentionDays: 2190,
  deleteRequiresExport: true,
  updatedAt: new Date().toISOString()
};

export async function getRetentionPolicy(organizationId = defaultRetentionPolicy.organizationId) {
  if (hasSupabaseServer()) {
    try {
      const rows = await supabaseRest<RetentionPolicy[]>(`/rest/v1/retention_policies?organization_id=eq.${organizationId}&select=*`);
      return rows[0] || defaultRetentionPolicy;
    } catch (error) {
      if (shouldFailInsteadOfFallback()) throw error;
    }
  }
  const rows = await readJsonFile<RetentionPolicy[]>("retention-policies", [defaultRetentionPolicy]);
  return rows.find((item) => item.organizationId === organizationId) || defaultRetentionPolicy;
}

export async function createErasureRequest(input: Omit<ErasureRequest, "id" | "status" | "createdAt">) {
  const item: ErasureRequest = { ...input, id: `erase-${Date.now()}`, status: "received", createdAt: new Date().toISOString() };
  if (hasSupabaseServer()) {
    try {
      await supabaseRest("/rest/v1/erasure_requests", { method: "POST", headers: { prefer: "return=minimal" }, body: JSON.stringify({
        id: item.id,
        organization_id: item.organizationId,
        requester_email: item.requesterEmail,
        subject_type: item.subjectType,
        subject_id: item.subjectId,
        status: item.status,
        note: item.note,
        created_at: item.createdAt
      }) });
      return item;
    } catch (error) {
      if (shouldFailInsteadOfFallback()) throw error;
    }
  }
  return appendJsonItem<ErasureRequest>("erasure-requests", item);
}

export async function listErasureRequests() {
  if (hasSupabaseServer()) {
    try {
      return await supabaseRest<ErasureRequest[]>("/rest/v1/erasure_requests?select=*&order=created_at.desc");
    } catch (error) {
      if (shouldFailInsteadOfFallback()) throw error;
    }
  }
  return readJsonFile<ErasureRequest[]>("erasure-requests", []);
}
