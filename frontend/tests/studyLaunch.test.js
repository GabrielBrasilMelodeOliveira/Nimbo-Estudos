import test from "node:test";
import assert from "node:assert/strict";
import { launchStudy } from "../src/shared/utils/studyLaunch.js";
import { buildChartData } from "../src/pages/analytics/utils/chartData.js";

const today = "2026-11-16";
const topic = { id: 4, title: "Redes", discipline: { id: 1, name: "TI" } };
const task = {
  id: 1,
  topic,
  category: "STUDY",
  studyKind: "QUESTIONS",
  targetQuestions: 12,
  durationMinutes: 15,
  scheduledDate: today,
};
const data = {
  "daily-progress": { date: today },
  "study-sessions": [
    { topic, kind: "QUESTIONS", durationSeconds: 215, studyDate: today },
    { topic, kind: "THEORY", durationSeconds: 600, studyDate: today },
  ],
  questions: [
    { topic, total: 7, correct: 6, date: today },
    { topic: { id: 3 }, total: 10, correct: 0, date: today },
  ],
};
test("agenda starts only the remaining time and questions of the selected block", () => {
  let started;
  launchStudy(
    data,
    { startBlock: (b) => (started = b) },
    (page, options) => {
      assert.equal(page, "hub");
      assert.deepEqual(options, { topicId: 4, studyKind: "QUESTIONS" });
    },
    task,
  );
  assert.equal(started.remainingSeconds, 685);
  assert.equal(started.targetQuestions, 5);
});
test("other dates, finished work and running sessions only open the reader", () => {
  for (const [active, overrides] of [
    [true, {}],
    [false, { scheduledDate: "2026-11-15" }],
    [false, { scheduledDate: "2026-11-17" }],
    [false, { completionOverride: true }],
    [false, { durationMinutes: 2, targetQuestions: 3 }],
  ]) {
    let page;
    launchStudy(
      data,
      { active, startBlock: () => assert.fail("unexpected timer start") },
      (p) => (page = p),
      { ...task, ...overrides },
    );
    assert.equal(page, "hub");
  }
});
test("analytics follows the account's study day, including both question results and timer sessions", () => {
  const { daily } = buildChartData(data, { topicId: 4, days: 1 });
  assert.deepEqual(daily, [
    {
      date: today,
      correct: 6,
      incorrect: 1,
      theorySeconds: 600,
      questionSeconds: 215,
    },
  ]);
});
