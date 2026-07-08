import test from "node:test";
import assert from "node:assert/strict";
import { buildRlsTestPlan, rlsScenarios } from "../lib/rls-test-matrix";

test("RLS matrix contains allow and deny scenarios", () => {
  const plan = buildRlsTestPlan();
  assert.equal(plan.summary.scenarios, rlsScenarios.length);
  assert.ok(plan.summary.allow > 0);
  assert.ok(plan.summary.deny > 0);
  assert.ok(plan.scenarios.some((scenario) => scenario.id === "customer-ratings-hidden-from-employee"));
});
