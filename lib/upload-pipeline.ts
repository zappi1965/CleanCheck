import { createHash } from "crypto";

export type UploadPurpose = "photos" | "voice-notes" | "signatures" | "reports";

export type UploadPipelineResult = {
  sha256: string;
  sizeBytes: number;
  mimeType: string;
  originalName: string;
  derivativePlan: Array<{ type: "thumbnail" | "report_preview" | "compressed"; status: "queued" | "skipped"; reason?: string }>;
  privacy: {
    exifRemovalRecommended: boolean;
    containsBiometricData: boolean;
    retentionCategory: "photo_evidence" | "voice_note" | "signature" | "report";
    customerVisibilityDefault: "internal" | "customer_approved";
  };
  warnings: string[];
};

export function analyzeUpload(bytes: Buffer, input: { mimeType?: string; fileName?: string; bucket: UploadPurpose }): UploadPipelineResult {
  const mimeType = input.mimeType || "application/octet-stream";
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  const warnings: string[] = [];
  const derivativePlan: UploadPipelineResult["derivativePlan"] = [];

  if (input.bucket === "photos") {
    derivativePlan.push({ type: "thumbnail", status: "queued" });
    derivativePlan.push({ type: "report_preview", status: "queued" });
    derivativePlan.push({ type: "compressed", status: "queued" });
    if (!mimeType.startsWith("image/")) warnings.push("Der Bucket photos erwartet Bilddateien.");
  } else if (input.bucket === "signatures") {
    derivativePlan.push({ type: "thumbnail", status: "queued" });
    derivativePlan.push({ type: "compressed", status: "skipped", reason: "Signatur bleibt unverändert als Nachweis." });
  } else if (input.bucket === "voice-notes") {
    derivativePlan.push({ type: "compressed", status: "skipped", reason: "Audio-Komprimierung wird providerabhängig nachgerüstet." });
  } else {
    derivativePlan.push({ type: "report_preview", status: "queued" });
  }

  const retentionCategory = input.bucket === "photos" ? "photo_evidence" : input.bucket === "voice-notes" ? "voice_note" : input.bucket === "signatures" ? "signature" : "report";
  return {
    sha256,
    sizeBytes: bytes.length,
    mimeType,
    originalName: input.fileName || "upload.bin",
    derivativePlan,
    privacy: {
      exifRemovalRecommended: input.bucket === "photos",
      containsBiometricData: input.bucket === "signatures",
      retentionCategory,
      customerVisibilityDefault: input.bucket === "photos" ? "customer_approved" : "internal"
    },
    warnings
  };
}

export function defaultRetentionDays(category: UploadPipelineResult["privacy"]["retentionCategory"]) {
  if (category === "voice_note") return 30;
  if (category === "photo_evidence") return 365;
  if (category === "signature") return 365 * 3;
  return 365 * 6;
}
