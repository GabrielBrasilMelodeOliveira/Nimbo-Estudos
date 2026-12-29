// For a grouped session the clock persists independent counts for each topic.
export function groupTally(clock, setClock) {
  const id = Number(clock.topicId);
  const counts = clock.questionCounts[id] || { correct: 0, wrong: 0 };
  function change(field, update) {
    setClock((current) => {
      const group = current.questionCounts;
      if (!group || !current.topicIds.includes(id)) return current;
      const row = group[id] || { correct: 0, wrong: 0 };
      return {
        ...current,
        questionCounts: {
          ...group,
          [id]: { ...row, [field]: update(row[field]) },
        },
      };
    });
  }
  return {
    ...counts,
    topicId: id,
    total: counts.correct + counts.wrong,
    setCorrect: (update) => change("correct", update),
    setWrong: (update) => change("wrong", update),
  };
}
