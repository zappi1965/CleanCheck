import test from "node:test";
import assert from "node:assert/strict";
import { correctiveActions, inspectionTemplates, isModuleKey, platformModules, resources } from "../lib/platform-modules";

test("all six platform modules are unique and enabled for demo", () => {
  assert.equal(platformModules.length, 6);
  assert.equal(new Set(platformModules.map((m) => m.key)).size, 6);
  assert.ok(platformModules.every((m) => m.enabled && m.templates.length >= 3));
});

test("every new branch module has linked resources, templates and actions", () => {
  for (const moduleConfig of platformModules.filter((m) => m.key !== "cleancheck")) {
    assert.ok(resources.some((resource) => resource.module === moduleConfig.key), `${moduleConfig.key} resource missing`);
    assert.ok(inspectionTemplates.some((template) => template.module === moduleConfig.key), `${moduleConfig.key} template missing`);
    assert.ok(correctiveActions.some((action) => action.module === moduleConfig.key), `${moduleConfig.key} action missing`);
  }
});

test("module route validation rejects unknown module keys", () => {
  assert.equal(isModuleKey("foodcheck"), true);
  assert.equal(isModuleKey("../../admin"), false);
  assert.equal(isModuleKey("unknown"), false);
});
