// Match the API's allocation in selection order, including leftover seconds.
export function splitSeconds(seconds, count) {
  return Array.from(
    { length: count },
    (_, index) =>
      Math.floor(seconds / count) + (index < seconds % count ? 1 : 0),
  );
}

export function recordTheory(action, { topicIds, ...session }) {
  const split = topicIds.length > 1;
  return action(
    split ? "study-sessions/split" : "study-sessions",
    "POST",
    split
      ? { ...session, topicIds }
      : { ...session, topicId: topicIds[0] ?? null, kind: "THEORY" },
    split
      ? `Tempo dividido entre ${topicIds.length} assuntos.`
      : "Sessão registrada! Bom trabalho.",
  );
}
