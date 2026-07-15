import { createHash } from "crypto";
import { createInitialDemoState, nowIso, type DemoSignature } from "./demo-state-shared";
import type { PilotContext } from "./pilot-store";
import { getSupabaseConfig, supabaseUserRest } from "./supabase-rest";
import { shouldFailInsteadOfFallback } from "./runtime-mode";
import { appendJsonItem, readJsonFile } from "./server-store";

const STORE = "signatures.json";

export type DeviceSignatureInput = {
  shiftId?: string;
  signerName: string;
  signerRole?: DemoSignature["signerRole"];
  signatureMethod?: DemoSignature["signatureMethod"];
  imageUrl?: string;
  deviceLabel?: string;
  consentText?: string;
  locationStatus?: DemoSignature["locationStatus"];
  signedAt?: string;
  id?: string;
};

type UserPilotContext = PilotContext & { accessToken: string };

function canUseUserSupabase(context?: PilotContext): context is UserPilotContext {
  const mode = process.env.NEXT_PUBLIC_BACKEND_MODE || process.env.BACKEND_MODE || "demo";
  return Boolean(
    context?.mode === "supabase" &&
      context.accessToken &&
      getSupabaseConfig()?.anonKey &&
      ["supabase", "supabase-pilot", "live"].includes(mode)
  );
}

async function userRest<T>(context: UserPilotContext, path: string, init: RequestInit = {}) {
  return supabaseUserRest<T>(path, context.accessToken, init);
}

async function resolveShift(context: UserPilotContext, shiftId: string) {
  const rows = await userRest<Array<{ id: string; external_id?: string; organization_id: string }>>(
    context,
    `/rest/v1/shifts?organization_id=eq.${encodeURIComponent(context.organizationId)}&or=(external_id.eq.${encodeURIComponent(shiftId)},id.eq.${encodeURIComponent(shiftId)})&select=id,external_id,organization_id&limit=1`
  );
  return rows[0] || null;
}

export async function listDeviceSignatures(shiftId = "shift-today", context?: PilotContext) {
  if (canUseUserSupabase(context)) {
    try {
      const shift = await resolveShift(context, shiftId);
      if (!shift) return [];
      const rows = await userRest<Array<Record<string, unknown>>>(
        context,
        `/rest/v1/signatures?organization_id=eq.${encodeURIComponent(context.organizationId)}&shift_id=eq.${encodeURIComponent(shift.id)}&select=*&order=signed_at.desc`
      );
      return rows.map((row) => mapDbSignature(row, shiftId));
    } catch (error) {
      if (shouldFailInsteadOfFallback()) throw error;
      console.warn("Supabase signature list failed", error);
    }
  }
  const local = await readJsonFile<DemoSignature[]>(STORE, createInitialDemoState().signatures);
  return local.filter((item) => item.shiftId === shiftId);
}

export async function createDeviceSignature(input: DeviceSignatureInput, context?: PilotContext) {
  const signedAt = input.signedAt || nowIso();
  const shiftId = input.shiftId || "shift-today";
  const signature: DemoSignature = {
    id: input.id || `sig-${crypto.randomUUID()}`,
    shiftId,
    signedBy: input.signerName,
    signerName: input.signerName,
    signerRole: input.signerRole || "employee",
    signatureMethod: input.signatureMethod || "drawn_on_device",
    imageUrl: input.imageUrl,
    deviceLabel: input.deviceLabel,
    consentText: input.consentText || "Ich bestätige die dokumentierte Leistung / Abnahme auf diesem Gerät.",
    locationStatus: input.locationStatus || "not_requested",
    createdAt: nowIso(),
    signedAt,
    signatureHash: createHash("sha256")
      .update(JSON.stringify({ shiftId, signerName: input.signerName, imageUrl: input.imageUrl || null, signedAt }))
      .digest("hex"),
    reportId: `report-${shiftId}`,
    snapshotId: `snapshot-${shiftId}`
  };

  if (canUseUserSupabase(context)) {
    try {
      const shift = await resolveShift(context, shiftId);
      if (!shift) throw new Error("Einsatz wurde nicht gefunden oder ist nicht zugänglich.");
      const rows = await userRest<Array<Record<string, unknown>>>(context, "/rest/v1/signatures?select=*", {
        method: "POST",
        headers: { prefer: "return=representation" },
        body: JSON.stringify({
          external_id: signature.id,
          organization_id: context.organizationId,
          shift_id: shift.id,
          signed_by: context.userId,
          signer_name: signature.signerName,
          signer_role: signature.signerRole,
          signature_method: signature.signatureMethod,
          image_url: signature.imageUrl,
          device_label: signature.deviceLabel,
          consent_text: signature.consentText,
          location_status: signature.locationStatus,
          signed_at: signature.signedAt,
          signature_hash: signature.signatureHash,
          report_external_id: signature.reportId,
          snapshot_external_id: signature.snapshotId
        })
      });
      await userRest(context, "/rest/v1/audit_logs", {
        method: "POST",
        body: JSON.stringify({
          organization_id: context.organizationId,
          actor_user_id: context.userId,
          actor_role: context.role,
          action_type: "Vor-Ort-Unterschrift gespeichert",
          entity_type: "signature",
          entity_external_id: signature.id,
          after_value: signature
        })
      }).catch(() => undefined);
      return rows[0] ? mapDbSignature(rows[0], shiftId) : signature;
    } catch (error) {
      if (shouldFailInsteadOfFallback()) throw error;
      console.warn("Supabase signature create failed", error);
    }
  }

  await appendJsonItem<DemoSignature>(STORE, signature, []);
  return signature;
}

function mapDbSignature(row: Record<string, unknown>, shiftId: string): DemoSignature {
  return {
    id: String(row.external_id || row.id || `sig-${crypto.randomUUID()}`),
    shiftId,
    signedBy: String(row.signer_name || row.signed_by || "Unbekannt"),
    signerName: String(row.signer_name || "Unbekannt"),
    signerRole: String(row.signer_role || "employee") as DemoSignature["signerRole"],
    signatureMethod: String(row.signature_method || "drawn_on_device") as DemoSignature["signatureMethod"],
    imageUrl: row.image_url ? String(row.image_url) : undefined,
    deviceLabel: row.device_label ? String(row.device_label) : undefined,
    consentText: row.consent_text ? String(row.consent_text) : undefined,
    locationStatus: String(row.location_status || "not_requested") as DemoSignature["locationStatus"],
    createdAt: String(row.created_at || row.signed_at || nowIso()),
    signedAt: row.signed_at ? String(row.signed_at) : undefined,
    signatureHash: row.signature_hash ? String(row.signature_hash) : undefined,
    reportId: row.report_external_id ? String(row.report_external_id) : undefined,
    snapshotId: row.snapshot_external_id ? String(row.snapshot_external_id) : undefined
  };
}
