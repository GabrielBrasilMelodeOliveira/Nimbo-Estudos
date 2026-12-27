import test from "node:test";
import assert from "node:assert/strict";
import { intervalLabel } from "../src/pages/flashcards/utils/intervalLabel.js";
test("flashcard intervals are relative to the scheduler preview, even after time spent reading", () => {
  const start = Date.parse("2026-12-01T10:00:00Z");
  const card = {
    previewAt: new Date(start).toISOString(),
    nextReviews: {
      HARD: new Date(start + 330000).toISOString(),
      EASY: new Date(start + 8 * 86400000).toISOString(),
    },
  };
  assert.equal(intervalLabel(card, "HARD", start + 306000), "5 min 30 s");
  assert.equal(intervalLabel(card, "EASY", start + 315000), "8 dias");
});
