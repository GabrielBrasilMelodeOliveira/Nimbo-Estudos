import { groupTally } from "../utils/questionGroups.js";
import { recordTheory } from "../utils/studyTime.js";
import { createAccountSessionStorage } from "../utils/accountStorage.js";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { studyDay } from "../utils/adaptivePlan.js";
import { activeReview } from "../utils/revisionLevels.js";
import {
  elapsedMilliseconds,
  focusStorageKey,
  freshFocus,
  restoreFocus,
} from "../utils/focusClock.js";

const FocusContext = createContext(null);
export function useOptionalFocusTimer() {
  return useContext(FocusContext);
}
export function useFocusTimer() {
  const context = useContext(FocusContext);
  if (!context) throw new Error("O cronômetro precisa do FocusTimerProvider.");
  return context;
}
const tallyKey = "nimbo-question-tally-v1";
const emptyTally = { correct: 0, wrong: 0, topicId: null };
export function useQuestionTally(persist = false) {
  const [store] = useState(createAccountSessionStorage);
  const [counts, update] = useState(() => {
    if (persist) {
      try {
        const saved = JSON.parse(store.getItem(tallyKey));
        if (
          saved &&
          [saved.correct, saved.wrong].every(
            (n) => Number.isSafeInteger(n) && n >= 0,
          ) &&
          (saved.topicId == null || Number.isSafeInteger(saved.topicId))
        )
          return saved;
      } catch {
        /* unavailable storage */
      }
    }
    return emptyTally;
  });
  const total = counts.correct + counts.wrong;
  useEffect(() => {
    if (!persist) return;
    try {
      if (total) store.setItem(tallyKey, JSON.stringify(counts));
      else store.removeItem(tallyKey);
    } catch {
      /* Keep the in-memory counter available. */
    }
  }, [counts, persist, store, total]);
  function change(key, value) {
    update((previous) => ({
      ...previous,
      [key]: typeof value === "function" ? value(previous[key]) : value,
    }));
  }
  return {
    ...counts,
    total,
    topicId: total ? counts.topicId : null,
    setCorrect: (v) => change("correct", v),
    setWrong: (v) => change("wrong", v),
    setTopicId: (v) => change("topicId", v),
    clear: () => update(emptyTally),
  };
}
export function FocusTimerProvider({ data, action, working, children }) {
  const standalone = useQuestionTally(true);
  const [lastSession, setLastSession] = useState(null);
  const [sessionStorage] = useState(createAccountSessionStorage);
  const [clock, setClock] = useState(() => restoreFocus(sessionStorage));
  const [now, setNow] = useState(Date.now());
  const [recordOpen, setRecordOpen] = useState(false);
  const [result, setResult] = useState({ total: "20", correct: "", notes: "" });
  const [pendingTopics, setPendingTopics] = useState([]);
  const savingReference = useRef(false);
  const counterTransfer = useRef(null);
  const [saving, setSaving] = useState(false);
  const running = clock.runningSince !== null;
  const seconds = Math.floor(elapsedMilliseconds(clock, now) / 1000);
  const active = running || clock.elapsedMs > 0;
  const grouped =
    active && clock.kind === "QUESTIONS" && !!clock.questionCounts;
  const tally = grouped ? groupTally(clock, setClock) : standalone;
  const topic =
    clock.kind === "QUESTIONS" &&
    data.topics?.find((item) => String(item.id) === clock.topicId);
  const discipline =
    data.disciplines?.find((item) => String(item.id) === clock.disciplineId) ||
    topic?.discipline;
  const topics = (data.topics || []).filter(
    (item) => item.discipline.id === discipline?.id,
  );
  function beginGroup(ids) {
    if (!standalone.total || !ids.includes(standalone.topicId)) return {};
    const { correct, wrong, topicId } = standalone;
    standalone.clear();
    return { [topicId]: { correct, wrong } };
  }
  function changeQuestionTopic(id) {
    if (grouped && clock.topicIds.includes(id))
      setClock((current) => ({ ...current, topicId: String(id) }));
  }
  function editSessionTopics(ids, currentId) {
    if (!active || saving || recordOpen || !ids.length) return;
    if (clock.kind === "THEORY") return selectTopics(ids);
    if (!grouped && ids.length === 1 && ids[0] === topic?.id) return;
    const questionCounts = grouped ? clock.questionCounts : beginGroup(ids);
    setClock((current) => ({
      ...current,
      topicIds: ids,
      topicId: String(currentId),
      questionCounts,
    }));
  }
  function selectTopics(topicIds) {
    setClock((current) => ({ ...current, topicIds }));
  }
  useEffect(() => {
    try {
      sessionStorage.setItem(focusStorageKey, JSON.stringify(clock));
      sessionStorage.removeItem("nimbo-question-timer-v1");
    } catch {
      /* Clock still works when storage is unavailable. */
    }
  }, [clock, sessionStorage]);
  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(interval);
  }, [running]);
  const configure = (selection) =>
    setClock((current) =>
      current.runningSince !== null || current.elapsedMs > 0
        ? current
        : { ...current, ...selection },
    );
  const startBlock = (block, ids = [block.topicId]) => {
    if (active || saving || working || recordOpen || !block.topic?.discipline)
      return;
    const timestamp = Date.now();
    const questions = block.studyKind === "QUESTIONS";
    setLastSession(null);
    setClock({
      ...freshFocus(),
      kind: questions ? "QUESTIONS" : "THEORY",
      topicId: questions ? String(block.topicId) : "",
      topicIds: questions && ids.length === 1 ? [] : ids,
      ...(questions && ids.length > 1
        ? { questionCounts: beginGroup(ids) }
        : {}),
      disciplineId: String(block.topic.discipline.id),
      runningSince: timestamp,
      studyDate: studyDay(data),
      targetSeconds: block.remainingSeconds ?? block.durationMinutes * 60,
      targetQuestions: block.targetQuestions || 0,
    });
    setNow(timestamp);
  };
  const start = () => {
    if (
      working ||
      saving ||
      recordOpen ||
      !discipline ||
      (clock.kind === "QUESTIONS" && !topic) ||
      seconds >= 86400
    )
      return;
    setLastSession(null);
    const timestamp = Date.now();
    setClock((current) => ({
      ...current,
      disciplineId: String(discipline.id),
      runningSince: current.runningSince ?? timestamp,
      studyDate: current.studyDate || studyDay(data),
    }));
    setNow(timestamp);
  };
  const pause = () => {
    const timestamp = Date.now();
    const pausedClock = {
      ...clock,
      elapsedMs: elapsedMilliseconds(clock, timestamp),
      runningSince: null,
    };
    // Persist before logout can unmount this provider and change the active account.
    try {
      sessionStorage.setItem(focusStorageKey, JSON.stringify(pausedClock));
    } catch {
      /* Pausing still works when browser storage is unavailable. */
    }
    setClock(pausedClock);
    setNow(timestamp);
  };
  const reset = () => {
    setClock((current) => ({
      ...freshFocus(),
      kind: current.kind,
      disciplineId: current.disciplineId,
      topicId: current.topicId,
      topicIds: current.kind === "THEORY" ? current.topicIds : [],
    }));
    setNow(Date.now());
  };
  const openRecord = () => {
    if (elapsedMilliseconds(clock) < 1000 || saving || working) return;
    pause();
    setRecordOpen(true);
  };
  function finishWithCount(total, correct, onSaved) {
    if (
      clock.kind !== "QUESTIONS" ||
      seconds < 1 ||
      working ||
      saving ||
      recordOpen
    )
      return;
    counterTransfer.current = { onSaved, previous: result };
    setResult({ ...result, total: String(total), correct: String(correct) });
    openRecord();
  }
  function finish() {
    if (!grouped && topic && tally.total && tally.topicId === topic.id) {
      finishWithCount(tally.total, tally.correct, tally.clear);
    } else openRecord();
  }
  function closeRecord() {
    if (counterTransfer.current) setResult(counterTransfer.current.previous);
    counterTransfer.current = null;
    setRecordOpen(false);
  }
  function offerAssimilation(ids) {
    setPendingTopics(
      ids.map((id) => data.topics.find((t) => t.id === id)).filter(Boolean),
    );
  }
  const save = async (event, rows) => {
    event.preventDefault();
    if (savingReference.current || working) return;
    const durationSeconds = Math.floor(elapsedMilliseconds(clock) / 1000);
    if (
      !discipline ||
      durationSeconds < 1 ||
      (clock.kind === "THEORY" && durationSeconds < clock.topicIds.length) ||
      (grouped && (!rows?.length || rows.length > durationSeconds)) ||
      (clock.kind === "QUESTIONS" &&
        !grouped &&
        (!topic ||
          !result.correct.trim() ||
          Number(result.total) < 1 ||
          Number(result.correct) < 0 ||
          Number(result.correct) > Number(result.total)))
    )
      return;
    savingReference.current = true;
    setSaving(true);
    try {
      const questionSession = clock.kind === "QUESTIONS";
      const success = grouped
        ? await action(
            "questions/split",
            "POST",
            {
              disciplineId: discipline.id,
              date: clock.studyDate || studyDay(data),
              durationSeconds,
              results: rows,
            },
            "Tempo e resultados registrados por assunto.",
          )
        : questionSession
          ? await action(
              "questions",
              "POST",
              {
                topicId: topic.id,
                total: Number(result.total),
                correct: Number(result.correct),
                notes: result.notes,
                date: clock.studyDate || studyDay(data),
                durationSeconds,
              },
              "Sessão registrada! Bom trabalho.",
            )
          : await recordTheory(action, {
              disciplineId: discipline.id,
              topicIds: clock.topicIds,
              studyDate: clock.studyDate || studyDay(data),
              durationSeconds,
            });
      if (success) {
        setLastSession({
          topicIds: grouped
            ? rows.map((row) => row.topicId)
            : questionSession
              ? [topic.id]
              : clock.topicIds,
          errorsByTopic: grouped
            ? Object.fromEntries(
                rows.map((row) => [row.topicId, row.total - row.correct]),
              )
            : null,
          durationSeconds,
          date: clock.studyDate || studyDay(data),
          errors:
            questionSession && !grouped
              ? Number(result.total) - Number(result.correct)
              : 0,
        });
        counterTransfer.current?.onSaved();
        counterTransfer.current = null;
        setRecordOpen(false);
        reset();
        setResult({ total: "20", correct: "", notes: "" });
        if (!questionSession) offerAssimilation(clock.topicIds);
      }
    } finally {
      savingReference.current = false;
      setSaving(false);
    }
  };
  return (
    <FocusContext.Provider
      value={{
        clock,
        tally,
        grouped,
        changeQuestionTopic,
        editSessionTopics,
        lastSession,
        dismissSession: () => setLastSession(null),
        seconds,
        running,
        active,
        topic,
        discipline,
        configure,
        startBlock,
        start,
        pause,
        reset,
        finish,
        save,
        saving,
        recordOpen,
        closeRecord,
        finishWithCount,
        result,
        setResult,
        topics,
        selectTopics,
        offerAssimilation,
        concludeTopic: pendingTopics[0],
        dueReview: pendingTopics.length
          ? data.reviews?.find(
              (review) =>
                activeReview(review) &&
                review.topic?.id === pendingTopics[0].id &&
                review.dueDate <= studyDay(data),
            )
          : null,
        remainingTopics: pendingTopics.length,
        closeAssimilation: () => setPendingTopics([]),
        nextTopic: () => setPendingTopics((current) => current.slice(1)),
      }}
    >
      {children}
    </FocusContext.Provider>
  );
}
