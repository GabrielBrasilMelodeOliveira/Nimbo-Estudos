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

test("review rejects invalid groups and oversized batches without silently filtering", () => {
  for (const drafts of [
    [],
    [{ discipline: "", text: "SQL" }],
    [{ discipline: "Dados", text: "a".repeat(201) }],
    [{ discipline: "Dados", text: Array(351).fill("SQL").join("\n") }],
    Array.from({ length: 61 }, (_, index) => ({
      discipline: `Disciplina ${index}`,
      text: "",
    })),
  ])
    assert.ok(reviewGroups(drafts).error);
  assert.deepEqual(reviewGroups([{ discipline: "Física", text: "" }]).groups, [
    { discipline: "Física", topics: [] },
  ]);
});
