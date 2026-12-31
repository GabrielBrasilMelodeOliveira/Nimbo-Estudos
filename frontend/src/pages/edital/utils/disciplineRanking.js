import { studyDay } from "../../../shared/utils/adaptivePlan.js";

export const minimumQuestions = 20;
export const groups = {
  reinforce: "Reforçar",
  consolidate: "Consolidar",
  strong: "Pontos fortes",
  sample: "Poucos dados",
};
const order = Object.keys(groups);

function classify(total, accuracy) {
  if (total < minimumQuestions) return "sample";
  if (accuracy < 60) return "reinforce";
  if (accuracy < 80) return "consolidate";
  return "strong";
}

export function rankDisciplines(data) {
  const today = studyDay(data);
  const rows = new Map(
    (data.disciplines || []).map(({ id, name }) => [
      String(id),
      { id: String(id), name, total: 0, correct: 0, seconds: 0 },
    ]),
  );
  const byTopic = new Map(
    (data.topics || []).map((t) => [String(t.id), t.discipline?.id]),
  );
  function find(record) {
    const id =
      record.topic?.discipline?.id ??
      byTopic.get(String(record.topic?.id)) ??
      record.discipline?.id;
    return rows.get(String(id));
  }
  for (const q of data.questions || []) {
    if (q.date > today) continue;
    const row = find(q);
    if (!row) continue;
    row.total += Number(q.total) || 0;
    row.correct += Number(q.correct) || 0;
  }
  // As sessões já incluem o tempo das questões e também os estudos sem assunto.
  for (const session of data["study-sessions"] || []) {
    if (session.studyDate > today) continue;
    const row = find(session);
    if (row) row.seconds += Number(session.durationSeconds) || 0;
  }
  return Array.from(rows.values(), (row) => {
    const { total, correct, seconds } = row;
    const wrong = total - correct;
    const accuracy = total ? (correct * 100) / total : null;
    const group = classify(total, accuracy);
    // Mesmo ajuste de amostras do plano adaptativo. O tempo só desempata
    // desempenhos próximos dentro de cada faixa, sem mudar a classificação.
    const errorRate = (wrong + 2) / (total + 8);
    const effort = Math.min(seconds / (4 * 3600), 1);
    const priority = errorRate * (1 + effort * 0.1);
    return { ...row, wrong, accuracy, group, priority };
  }).sort((a, b) => {
    const groupOrder = order.indexOf(a.group) - order.indexOf(b.group);
    if (groupOrder) return groupOrder;
    if (a.group === "strong") {
      if (a.accuracy !== b.accuracy) return b.accuracy - a.accuracy;
    } else if (a.group !== "sample" && a.priority !== b.priority) {
      return b.priority - a.priority;
    }
    return (
      b.total - a.total ||
      b.seconds - a.seconds ||
      a.name.localeCompare(b.name, "pt-BR")
    );
  });
}
