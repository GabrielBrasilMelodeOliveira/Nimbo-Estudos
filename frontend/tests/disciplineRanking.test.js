import assert from "node:assert/strict";
import test from "node:test";
import { rankDisciplines } from "../src/pages/edital/utils/disciplineRanking.js";

const date = "2026-01-04";
const courses = [
  "História",
  "Direito",
  "Português",
  "Informática",
  "Redes",
  "Inglês",
].map((name, id) => ({ id: id + 1, name }));
const topics = courses.map((discipline) => ({
  id: discipline.id + 10,
  discipline,
}));
const record = (i, total, correct) => ({
  topic: topics[i],
  total,
  correct,
  date,
});
function rank(questions, sessions = []) {
  return rankDisciplines({
    "daily-progress": { date },
    disciplines: courses,
    topics,
    questions,
    "study-sessions": sessions,
  });
}

test("soma registros por disciplina, conta o tempo uma vez e ignora datas futuras", () => {
  const [row] = rank(
    [
      { ...record(0, 10, 10), focusDurationSeconds: 600 },
      { ...record(0, 90, 30), topic: { id: 99, discipline: courses[0] } },
      { ...record(0, 100, 100), date: "2026-01-05" },
    ],
    [
      {
        topic: { id: 11 },
        studyDate: date,
        durationSeconds: 600,
        kind: "QUESTIONS",
      },
      { discipline: courses[0], studyDate: date, durationSeconds: 900 },
      { discipline: courses[1], studyDate: date, durationSeconds: 200 },
      {
        discipline: courses[0],
        studyDate: "2026-01-05",
        durationSeconds: 3600,
      },
    ],
  );
  assert.equal(row.name, "História");
  assert.equal(row.seconds, 1500);
  assert.equal(row.accuracy, 40);
  assert.equal(row.total, 100);
  assert.equal(row.wrong, 60);
  assert.equal(row.group, "reinforce");
});
test("separa as faixas e não confunde notas altas em uma amostra pequena com domínio", () => {
  const rows = rank([
    record(0, 20, 11),
    record(1, 20, 12),
    record(2, 20, 16),
    record(3, 19, 19),
    record(4, 100, 92),
  ]);
  assert.deepEqual(
    rows.map((r) => [r.name, r.group]),
    [
      ["História", "reinforce"],
      ["Direito", "consolidate"],
      ["Redes", "strong"],
      ["Português", "strong"],
      ["Informática", "sample"],
      ["Inglês", "sample"],
    ],
  );
  assert.equal(rows.at(-1).accuracy, null);
});
test("o volume e o tempo de estudo ajustam a prioridade sem mudar a faixa", () => {
  const questions = [
    record(0, 20, 10),
    record(1, 80, 40),
    record(2, 80, 40),
    record(3, 80, 72),
  ];
  const sessions = [2, 3].map((i) => ({
    studyDate: date,
    discipline: courses[i],
    durationSeconds: 14400,
  }));
  const sorted = rank(questions, sessions);
  assert.deepEqual(
    sorted.slice(0, 4).map((r) => r.name),
    ["Português", "Direito", "História", "Informática"],
  );
  assert.equal(sorted[3].group, "strong");
  assert.equal(
    sorted[0].priority,
    rank(questions, [...sessions, ...sessions])[0].priority,
  );
});
