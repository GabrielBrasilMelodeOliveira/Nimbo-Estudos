// The preview starts when the answer is submitted. It isn't a countdown.
export function intervalLabel(card, rating, loadedAt) {
  const seconds = Math.round(
    (Date.parse(card.nextReviews?.[rating]) -
      (card.previewAt ? Date.parse(card.previewAt) : loadedAt)) /
      1000,
  );
  if (!Number.isFinite(seconds) || seconds <= 0) return "—";
  if (seconds < 60) return seconds + " s";
  if (seconds < 3600)
    return (
      Math.floor(seconds / 60) +
      " min" +
      (seconds % 60 ? " " + (seconds % 60) + " s" : "")
    );
  if (seconds < 86400) return Math.round(seconds / 3600) + " h";
  const days = Math.round(seconds / 86400);
  return days === 1 ? "1 dia" : days + " dias";
}
