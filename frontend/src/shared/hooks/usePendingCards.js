import { useCallback, useEffect, useState } from "react";
import { api } from "../services/api.js";

// Optional summary. A failed preview must never block the rest of the app.
export function usePendingCards(page, notes) {
  const [summary, setSummary] = useState(null);
  const [revision, invalidate] = useState(0);
  useEffect(() => {
    if (!["dashboard", "reviews", "hub"].includes(page)) {
      setSummary(null);
      return;
    }
    let active = true;
    let timeout;
    async function load() {
      try {
        const result = await api("flashcards/pending");
        if (!active) return;
        setSummary(result);
        if (result?.nextDue) {
          const delay = Date.parse(result.nextDue) - Date.now();
          if (Number.isFinite(delay) && delay < 90000)
            timeout = setTimeout(load, Math.max(5000, delay + 250));
        }
      } catch {
        if (active) setSummary(null);
      }
    }
    load();
    return () => {
      active = false;
      clearTimeout(timeout);
    };
  }, [page, notes, revision]);
  const refresh = useCallback(() => invalidate((n) => n + 1), []);
  return [summary, refresh];
}
