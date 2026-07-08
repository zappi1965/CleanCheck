import { createHash } from "crypto";
import { createInitialDemoState, nowIso, type DemoSignature } from "./demo-state-shared";
import { hasSupabaseServer, supabaseRest } from "./supabase-rest";
import { shouldFailInsteadOfFallback } from "./runtime-mode";
import { appendJsonItem, readJsonFile } from "./server-store";

const DEMO_ORG_UUID = "00000000-0000-0000-0000-000000000001";
const DEMO_SHIFT_UUID = "50000000-0000-0000-0000-000000000001";
const DEMO_EMPLOYEE_UUID = "30000000-0000-0000-0000-000000000004";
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
};

export async function listDeviceSignatures(shiftId = "shift-today") {
  if (hasSupabaseServer()) {
    try {
      const rows = await supabaseRest<Array<Record<string, unknown>>>(`/rest/v1/signatures?shift_id=eq.${DEMO_SHIFT_UUID}&select=*&order=signed_at.desc`);
      return rows.map(mapDbSignature);
    } catch (error) {
      if (shouldFailInsteadOfFallback()) throw error;
      console.warn("Supabase signature list failed", error);
    }
  }
  const local = await readJsonFile<DemoSignature[]>(STORE, createInitialDemoState().signatures);
  return local.filter((item) => item.shiftId === shiftId);
}

export async function createDeviceSignature(input: DeviceSignatureInput, actorUserId = DEMO_EMPLOYEE_UUID) {
  const signature: DemoSignature = {
    id: `sig-${Date.now()}`,
    shiftId: input.shiftId || "shift-today",
    signedBy: input.signerName,
    signerName: input.signerName,
    signerRole: input.signerRole || "employee",
    signatureMethod: input.signatureMethod || "drawn_on_device",
    imageUrl: input.imageUrl,
    deviceLabel: input.deviceLabel,
    consentText: input.consentText || "Ich bestätige die dokumentierte Leistung / Abnahme auf diesem Gerät.",
    locationStatus: input.locationStatus || "not_requested",
    createdAt: nowIso(),
    signedAt: input.signedAt || nowIso(),
    signatureHash: createHash("sha256").update(JSON.stringify({ shiftId: input.shiftId || "shift-today", signerName: input.signerName, imageUrl: input.imageUrl, signedAt: input.signedAt || nowIso() })).digest("hex"),
    reportId: "report-shift-today",
    snapshotId: "snapshot-shift-today"
  };

  if (hasSupabaseServer()) {
    try {
      const rows = await supabaseRest<Array<Record<string, unknown>>>("/rest/v1/signatures?select=*", {
        method: "POST",
        headers: { prefer: "return=representation" },
        body: JSON.stringify({
          external_id: signature.id,
          organization_id: DEMO_ORG_UUID,
          shift_id: DEMO_SHIFT_UUID,
          signed_by: actorUserId,
          signer_name: signature.signerName,
          signer_role: signature.signerRole,
          signature_method: signature.signatureMethod,
          image_url: signature.imageUrl,
          device_label: signature.deviceLabel,
          consent_text: signature.consentText,
          location_status: signature.locationStatus,
          signed_at: signature.signedAt,
          signature_hash: signature.signatureHash,
          report_id: signature.reportId,
          snapshot_id: signature.snapshotId
        })
      });
      await supabaseRest("/rest/v1/audit_logs", {
        method: "POST",
        body: JSON.stringify({
          organization_id: DEMO_ORG_UUID,
          actor_user_id: actorUserId,
          actor_role: signature.signerRole || "employee",
          action_type: "Vor-Ort-Unterschrift gespeichert",
          entity_type: "signature",
          entity_external_id: signature.id,
          after_value: signature
        })
      }).catch(() => undefined);
      return rows[0] ? mapDbSignature(rows[0]) : signature;
    } catch (error) {
      if (shouldFailInsteadOfFallback()) throw error;
      console.warn("Supabase signature create failed", error);
    }
  }

  await appendJsonItem<DemoSignature>(STORE, signature, []);
  return signature;
}

function mapDbSignature(row: Record<string, unknown>): DemoSignature {
  return {
    id: String(row.external_id || row.id || `sig-${Date.now()}`),
    shiftId: "shift-today",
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
    reportId: row.report_id ? String(row.report_id) : undefined,
    snapshotId: row.snapshot_id ? String(row.snapshot_id) : undefined
  };
}
