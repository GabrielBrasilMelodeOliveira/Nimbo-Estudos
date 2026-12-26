import { test } from "node:test";
import assert from "node:assert/strict";
import {
  adaptivePlan,
  agendaPayload,
} from "../src/shared/utils/adaptivePlan.js";

const monday = "2026-11-16";
const tuesday = "2026-11-17";
const study = (id, weight = 3) => ({
  id,
  title: "Assunto " + id,
  discipline: { id, examWeight: weight, name: "Disciplina " + id },
});
const [a, b, c, d] = [1, 2, 3, 4].map((id) => study(id));
const base = {
  topics: [a, b, c, d],
  plan: { weeklyGoalMinutes: 120, availableMinutes: [60, 60, 0, 0, 0, 0, 0] },
};
const plan = (args = {}, today = monday) =>
  adaptivePlan({ ...base, ...args }, monday, today);

test("shares availability fairly, skips rest and exam days and preserves the original plan", () => {
  const before = structuredClone(base);
  const result = plan();
  assert.equal(result.suggested, 120);
  assert.deepEqual(
    result.days.map((d) => d.budget),
    [60, 60, 0, 0, 0, 0, 0],
  );
  assert.equal(
    plan({ plan: { ...base.plan, examDate: tuesday } }).suggested,
    60,
  );
  assert.equal(plan({ plan: { ...base.plan, examDate: monday } }).suggested, 0);
  assert.equal(plan({}, tuesday).suggested, 60);
  assert.deepEqual(base, before);
});
test("weekly override, elapsed seconds and partially completed agenda blocks count once", () => {
  const task = {
    id: 9,
    title: "SQL",
    category: "STUDY",
    topic: b,
    studyKind: "THEORY",
    durationMinutes: 45,
    scheduledDate: monday,
  };
  const args = {
    agenda: [task],
    "study-sessions": [{ studyDate: monday, topic: b, durationSeconds: 1200 }],
    "agenda/goals": [
      { periodType: "WEEK", periodStart: monday, targetMinutes: 80 },
    ],
  };
  const result = plan(args);
  const partial = plan({
    ...args,
    "study-sessions": [{ studyDate: monday, topic: b, durationSeconds: 1201 }],
  });
  assert.equal(partial.queue[0].remainingSeconds, 1499);
  assert.equal(partial.suggested, 35);
  assert.equal(result.goal, 80);
  assert.equal(result.queue[0].durationMinutes, 25);
  assert.equal(result.planned, 25);
  assert.equal(result.suggested, 35);
  assert.equal(result.queue.length, 1);
  assert.equal(result.done + result.planned + result.suggested, 80);
  assert.ok(!result.suggestions.some((s) => s.topicId === b.id));
  assert.equal(
    plan({ ...args, agenda: [{ ...task, completionOverride: true }] }).planned,
    0,
  );
});
test("gives manual choices priority, reserves reviews and ignores cancelled reviews", () => {
  const data = {
    reviews: [
      { topic: a, dueDate: monday, cancelledAt: monday },
      { topic: d, dueDate: "2026-11-01" },
      { topic: c, dueDate: tuesday },
    ],
  };
  assert.equal(plan(data).queue[0].topicId, d.id);
  const result = plan({
    ...data,
    "study-plan": [{ studyDate: monday, disciplines: [b.discipline] }],
  });
  assert.equal(result.queue[0].topicId, b.id);
  assert.match(result.queue[0].reason, /Disciplina do dia/);
  assert.equal(
    result.suggestions.find((s) => s.topicId === c.id).scheduledDate,
    tuesday,
  );
  assert.ok(!result.suggestions.find((s) => s.topicId === a.id)?.review);
});
test("performance uses a recent sample, errors, recency and exam weights", () => {
  const args = {
    topics: [a, { ...b, theoryDone: true }],
    questions: [
      { date: "2026-11-14", topic: a, total: 20, correct: 18 },
      { date: "2026-11-14", topic: b, total: 20, correct: 5 },
      { date: "2026-08-10", topic: b, total: 300, correct: 300 },
    ],
    "error-notes": [{ topic: b, recurring: true }],
  };
  const first = plan(args).queue[0];
  assert.equal(first.topicId, b.id);
  assert.equal(first.studyKind, "QUESTIONS");
  assert.match(first.reason, /25%/);
  assert.match(first.reason, /erro recorrente/);
  assert.equal(plan({ topics: [a, study(2, 5)] }).queue[0].topicId, 2);
  assert.equal(
    plan({
      "study-sessions": [
        { topic: c, studyDate: "2026-10-12", durationSeconds: 12 },
      ],
    }).queue[0].topicId,
    c.id,
  );
  assert.ok(
    !plan({
      ...args,
      questions: [
        ...args.questions,
        { date: monday, topic: b, total: 5, correct: 5 },
      ],
    }).queue.some((t) => t.topicId === b.id),
  );
});
test("planning a large edital respects limits without duplicate blocks, including a fully studied day", () => {
  const topics = Array.from({ length: 549 }, (_, i) => study(i + 1));
  const args = {
    topics,
    plan: { weeklyGoalMinutes: 700 },
    "study-sessions": [{ studyDate: monday, topic: a, durationSeconds: 6000 }],
  };
  const result = plan(args);
  assert.equal(result.queue.length, 0);
  assert.equal(result.suggested, 600);
  assert.equal(
    result.suggestions.length,
    new Set(result.suggestions.map((s) => s.topicId)).size,
  );
  for (const day of result.days)
    assert.ok(
      day.used +
        day.reserved +
        day.blocks.reduce((n, b) => n + b.durationMinutes, 0) <=
        day.capacity,
    );
  const block = agendaPayload(result.suggestions[0]);
  assert.ok(!("topic" in block));
  assert.equal(block.category, "STUDY");
  assert.deepEqual(plan(args), result);
});
test("reserves remaining question goals and surfaces infeasible time", () => {
  const result = plan({
    topics: [{ ...a, theoryDone: true }],
    "agenda/goals": [
      {
        periodType: "WEEK",
        periodStart: monday,
        targetMinutes: 240,
        targetQuestions: 12,
      },
    ],
  });
  assert.equal(result.queue[0].targetQuestions, 12);
  assert.equal(result.shortfall, 210);
});

test("offers a free date to recover a missed block, never moves partial work or schedules over a day off", () => {
  const task = {
    id: 7,
    topic: a,
    scheduledDate: "2026-11-15",
    durationMinutes: 25,
    category: "STUDY",
    studyKind: "THEORY",
  };
  const args = {
    agenda: [task],
    plan: { weeklyGoalMinutes: 60, availableMinutes: [0, 60, 0, 0, 0, 0, 0] },
  };
  assert.deepEqual(plan(args).reschedule, { item: task, day: tuesday });
  assert.equal(
    plan({
      ...args,
      "study-sessions": [
        { studyDate: task.scheduledDate, topic: a, durationSeconds: 1 },
      ],
    }).reschedule,
    null,
  );
  assert.equal(
    plan({ ...args, agenda: [task, { ...task, scheduledDate: monday }] })
      .reschedule,
    null,
  );
  assert.equal(
    plan({ ...args, agenda: [{ ...task, completionOverride: true }] })
      .reschedule,
    null,
  );
  assert.equal(
    plan({ ...args, plan: { ...args.plan, examDate: tuesday } }).reschedule,
    null,
  );
});

test("shortens sessions to spread a limited time budget across the weekly topic goal", () => {
  const result = plan({
    plan: { ...base.plan, weeklyGoalMinutes: 60, weeklyGoalTopics: 4 },
  });
  assert.deepEqual(
    result.suggestions.map((item) => item.durationMinutes),
    [15, 15, 15, 15],
  );
  assert.equal(new Set(result.suggestions.map((item) => item.topicId)).size, 4);
});
