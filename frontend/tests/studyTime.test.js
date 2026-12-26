import { test } from "node:test";
import assert from "node:assert/strict";
import { splitSeconds, recordTheory } from "../src/shared/utils/studyTime.js";

test("distributes seconds in selection order and preserves totals", () => {
  assert.deepEqual(splitSeconds(125, 3), [42, 42, 41]);
  for (const total of [60, 301, 1800, 86399, 86400]) {
    for (let count = 1; count <= 60; count++) {
      const parts = splitSeconds(total, count);
      assert.equal(
        parts.reduce((a, b) => a + b, 0),
        total,
      );
      assert.ok(Math.max(...parts) - Math.min(...parts) <= 1);
    }
  }
});
test("records the total in a single request for any topic count", () => {
  const session = {
    disciplineId: 7,
    studyDate: "2026-12-01",
    durationSeconds: 1800,
  };
  const calls = [];
  const action = (path, method, body) => calls.push({ path, method, body });
  for (const topicIds of [[], [9], [9, 2, 7]])
    recordTheory(action, { ...session, topicIds });
  assert.deepEqual(calls, [
    {
      path: "study-sessions",
      method: "POST",
      body: { ...session, topicId: null, kind: "THEORY" },
    },
    {
      path: "study-sessions",
      method: "POST",
      body: { ...session, topicId: 9, kind: "THEORY" },
    },
    {
      path: "study-sessions/split",
      method: "POST",
      body: { ...session, topicIds: [9, 2, 7] },
    },
  ]);
});
