import test from "node:test";
import assert from "node:assert/strict";
import { createInitialDemoState } from "../lib/demo-state-shared";
import { checklist } from "../lib/demo-data";
import { validateShiftCompletion } from "../lib/proof-rules";

test("strict proof validation blocks incomplete shifts", () => {
  const state = createInitialDemoState();
  const result = validateShiftCompletion(state, "shift-today", { strictMode: true });
  assert.equal(result.canComplete, false);
  assert.ok(result.blockers.length >= 1);
});

test("proof validation improves after tasks, photos and signature", () => {
  const state = createInitialDemoState();
  state.completedTaskIds = checklist.tasks.map((task) => task.id);
  state.photos = checklist.tasks.filter((task) => task.minPhotos > 0).map((task, index) => ({
    id: `photo-${index}`,
    shiftId: "shift-today",
    taskId: task.id,
    area: task.areaId,
    type: task.photoMode === "before_after" ? "before" : "after",
    createdAt: new Date().toISOString(),
    visibleToCustomer: true
  }));
  state.signatures = [{ shiftId: "shift-today", signedBy: "Anna Kowalska", createdAt: new Date().toISOString() }];
  const result = validateShiftCompletion(state, "shift-today", { strictMode: false });
  assert.ok(result.score >= 70);
});
