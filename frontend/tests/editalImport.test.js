import { test } from "node:test";
import assert from "node:assert/strict";
import { reviewGroups } from "../src/pages/edital/utils/editalImport.js";

test("review counts existing and repeated content while keeping C++ and C# separate", () => {
  const review = reviewGroups(
    [
      { discipline: " programacao ", text: "sql\nC++\nC#\nC++" },
      { discipline: "Astronomia", text: "Órbitas" },
      { discipline: "astronomia", text: "orbitas" },
    ],
    [{ id: 1, name: "Programação" }],
    [{ discipline: { id: 1, name: "Programação" }, title: "SQL" }],
  );
  assert.equal(review.addedDisciplines, 1);
  assert.equal(review.addedTopics, 3);
  assert.equal(review.skippedTopics, 3);
  assert.equal(review.groups.length, 3);
});

test("review rejects invalid fields without silently filtering", () => {
  for (const drafts of [
    [],
    [{ discipline: "", text: "SQL" }],
    [{ discipline: "Dados", text: "a".repeat(201) }],
  ])
    assert.ok(reviewGroups(drafts).error);
  assert.deepEqual(reviewGroups([{ discipline: "Física", text: "" }]).groups, [
    { discipline: "Física", topics: [] },
  ]);
});

test("review includes every discipline and topic in a large syllabus", () => {
  const drafts = Array.from({ length: 80 }, (_, index) => ({
    discipline: `Matéria ${index + 1}`,
    text: Array.from(
      { length: index === 0 ? 400 : 10 },
      (_, topic) => `Assunto ${topic + 1}`,
    ).join("\n"),
  }));
  const review = reviewGroups(drafts);
  assert.equal(review.error, undefined);
  assert.equal(review.addedDisciplines, 80);
  assert.equal(review.addedTopics, 1190);
  assert.equal(review.total, 1190);
  assert.equal(review.groups[0].topics.length, 400);
  assert.equal(review.groups.at(-1).discipline, "Matéria 80");
  assert.equal(review.groups.at(-1).topics.at(-1), "Assunto 10");
});
