import test from "node:test";
import assert from "node:assert/strict";
import { analyzeUpload, defaultRetentionDays } from "../lib/upload-pipeline";

test("photo uploads receive hash, derivatives and retention category", () => {
  const result = analyzeUpload(Buffer.from("fake-image"), { bucket: "photos", mimeType: "image/jpeg", fileName: "test.jpg" });
  assert.equal(result.sha256.length, 64);
  assert.equal(result.privacy.retentionCategory, "photo_evidence");
  assert.equal(result.privacy.exifRemovalRecommended, true);
  assert.ok(result.derivativePlan.some((item) => item.type === "thumbnail"));
  assert.equal(defaultRetentionDays(result.privacy.retentionCategory), 365);
});

test("signatures are marked as biometric evidence", () => {
  const result = analyzeUpload(Buffer.from("signature"), { bucket: "signatures", mimeType: "image/png", fileName: "sig.png" });
  assert.equal(result.privacy.containsBiometricData, true);
  assert.equal(result.privacy.customerVisibilityDefault, "internal");
});
