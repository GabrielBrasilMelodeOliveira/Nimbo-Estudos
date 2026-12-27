import { TODAY } from "./utils.js";
import { activeReview } from "./revisionLevels.js";
import {
  addDays,
  startWeek,
  endWeek,
  parseDate,
  itemProgress,
  isAgendaCompleted,
  findGoal,
} from "./plannerMetrics.js";
import { plannedDisciplinesForDay } from "./dailyPlanning.js";

const sum = (rows, field) =>
  rows.reduce((total, row) => total + (Number(row[field]) || 0), 0);
const distance = (from, to) =>
  Math.round((parseDate(to) - parseDate(from)) / 86400000);
export const studyDay = (data) => data["daily-progress"]?.date || TODAY();
export const automaticCapacity = (goal) =>
  Math.min(1440, Math.max(60, Math.ceil((goal * 1.5) / 7)));
export function weeklyMinutes(data, week) {
  return (
    findGoal(data, "WEEK", startWeek(week))?.targetMinutes ??
    data.plan?.weeklyGoalMinutes ??
    0
  );
}

function topicHistory(data, today) {
  const recent = addDays(today, -29);
  const rows = new Map(
    (data.topics || []).map((topic) => [
      topic.id,
      {
        topic,
        total: 0,
        correct: 0,
        recentTotal: 0,
        recentCorrect: 0,
        errors: 0,
        last: topic.theoryCompletedAt <= today ? topic.theoryCompletedAt : null,
      },
    ]),
  );
  function touch(item, date) {
    const row = rows.get(item.topic?.id);
    if (!row || !date || date > today) return;
    if (!row.last || date > row.last) row.last = date;
    return row;
  }
  for (const session of data["study-sessions"] || [])
    touch(session, session.studyDate);
  for (const q of data.questions || []) {
    const row = touch(q, q.date);
    if (!row) continue;
    row.total += q.total;
    row.correct += q.correct;
    if (q.date >= recent) {
      row.recentTotal += q.total;
      row.recentCorrect += q.correct;
    }
  }
  for (const review of data.reviews || []) {
    if (review.cancelledAt) continue;
    if (review.completedAt) touch(review, review.completedAt);
    const row = rows.get(review.topic?.id);
    if (row && activeReview(review) && (!row.due || row.due > review.dueDate))
      row.due = review.dueDate;
  }
  for (const note of data["error-notes"] || []) {
    const row = rows.get(note.topic?.id);
    if (row && note.recurring) row.errors++;
  }
  return rows;
}

function rankTopic(row, day, nearExam, questionGoal) {
  const { topic, last, due, errors } = row;
  const discipline = topic.discipline || {};
  const weight = discipline.examWeight ?? 3;
  const review = due && due <= day;
  const days = last ? distance(last, day) : 0;
  const total = row.recentTotal || row.total;
  const correct = row.recentTotal ? row.recentCorrect : row.correct;
  // Shrink small samples towards a neutral result to avoid prioritising a single miss.
  const weakness = total ? (total - correct + 2) / (total + 8) : 0.25;
  const practice =
    !review &&
    topic.assimilationLevel !== 1 &&
    (topic.theoryDone ||
      topic.status === "COMPLETED" ||
      (total > 0 && (nearExam || questionGoal)));
  const score =
    (review ? 100 + Math.min(30, distance(due, day)) : 0) +
    weight * (nearExam ? 8 : 4) +
    (discipline.importance ?? 3) * 3 +
    (topic.importance ?? 3) * 3 +
    (5 - (discipline.confidence ?? 3)) * 2 +
    (4 - (topic.assimilationLevel ?? 2)) * 3 +
    ({ WEAK: 8, MEDIUM: 4, STRONG: 0 }[topic.mastery] ?? 4) +
    weakness * 32 +
    Math.min(12, errors * 4) +
    (last ? Math.min(21, days) : 12) +
    (practice && (nearExam || questionGoal) ? 12 : 0);
  const reasons = [];
  if (review) reasons.push(due < day ? "Revisão atrasada" : "Revisão do dia");
  if (errors)
    reasons.push(
      errors === 1 ? "1 erro recorrente" : errors + " erros recorrentes",
    );
  if (topic.assimilationLevel === 1) reasons.push("Teoria a reforçar");
  if (total)
    reasons.push(
      `${Math.round((correct * 100) / total)}% de acertos em ${total} ${total === 1 ? "questão" : "questões"}${row.recentTotal ? " nos últimos 30 dias" : ""}`,
    );
  else if (!last) reasons.push("Sem registros de estudo");
  else if (practice) reasons.push("Falta praticar questões");
  if (days >= 7) reasons.push(`${days} dias sem estudar`);
  if (weight > 3 || nearExam) reasons.push(`Peso ${weight}/5 na prova`);
  if (!reasons.length)
    reasons.push(practice ? "Praticar após a teoria" : "Avançar no edital");
  return { topic, score, review, practice, reasons };
}

// Level daily loads, including recorded and reserved minutes. A completed day
// must not get a new share of the remaining goal every time the page refreshes.
function allocate(days, budget) {
  let remaining = Math.min(budget, sum(days, "free"));
  for (let level = 1; remaining > 0 && level <= 1440; level++) {
    for (const day of days) {
      if (day.capacity - day.free < level && level <= day.capacity) {
        day.budget++;
        if (--remaining === 0) return;
      }
    }
  }
}

export function pendingBlock(data, item) {
  const progress = itemProgress(data, item);
  const remaining = Math.max(0, progress.targetSeconds - progress.seconds);
  const questions = Math.max(0, progress.targetQuestions - progress.questions);
  return {
    ...item,
    review:
      item.studyKind !== "QUESTIONS" &&
      data.reviews?.some(
        (r) =>
          r.topic?.id === item.topic.id &&
          activeReview(r) &&
          r.dueDate <= item.scheduledDate,
      ),
    topicId: item.topic.id,
    remainingSeconds: remaining,
    durationMinutes: Math.ceil(remaining / 60),
    targetQuestions: questions,
    reason: [
      item.startTime?.slice(0, 5),
      "Na sua agenda",
      questions ? `${questions} questões restantes` : null,
    ]
      .filter(Boolean)
      .join(" · "),
  };
}

// Moving a partially studied item would detach the original day's progress.
// Only propose one untouched block, then recompute capacity after confirmation.
function suggestReschedule(data, today, days, history, remaining) {
  const since = addDays(today, -7);
  const recent = (data.agenda || []).filter(
    (item) =>
      item.topic && item.category === "STUDY" && item.scheduledDate >= since,
  );
  const future = new Set(
    recent
      .filter((item) => item.scheduledDate >= today)
      .map((item) => item.topic.id),
  );
  const missed = recent
    .filter(
      (item) =>
        item.scheduledDate < today &&
        !item.startTime &&
        item.durationMinutes > 0 &&
        item.durationMinutes <= remaining &&
        !future.has(item.topic.id) &&
        history.has(item.topic.id) &&
        (!history.get(item.topic.id).last ||
          history.get(item.topic.id).last < item.scheduledDate) &&
        !isAgendaCompleted(data, item),
    )
    .sort(
      (a, b) =>
        b.priority - a.priority ||
        a.scheduledDate.localeCompare(b.scheduledDate),
    );
  for (const day of days) {
    const item = missed.find((item) => item.durationMinutes <= day.free);
    if (item) return { item, day: day.day };
  }
  return null;
}

export function adaptivePlan(
  data,
  anchor = studyDay(data),
  today = studyDay(data),
) {
  const week = startWeek(anchor),
    end = endWeek(week);
  const exam = data.plan?.examDate;
  const goal = weeklyMinutes(data, week);
  const limits = data.plan?.availableMinutes;
  const tasks = (data.agenda || []).filter(
    (a) =>
      a.category === "STUDY" &&
      a.scheduledDate >= week &&
      a.scheduledDate <= end,
  );
  const sessions = (data["study-sessions"] || []).filter(
    (s) => s.studyDate >= week && s.studyDate <= end,
  );
  const doneSeconds = sum(sessions, "durationSeconds");
  const history = topicHistory(data, today);
  const booked = new Set(tasks.filter((t) => t.topic).map((t) => t.topic.id));
  const pending = tasks
    .filter(
      (t) =>
        t.topic && t.scheduledDate === today && !isAgendaCompleted(data, t),
    )
    .sort(
      (a, b) =>
        (a.startTime || "99").localeCompare(b.startTime || "99") ||
        b.priority - a.priority,
    )
    .map((item) => pendingBlock(data, item));
  const days = [];
  let plannedSeconds = 0;
  const weeklyGoal = findGoal(data, "WEEK", week);
  const records = (data.questions || []).filter(
    (q) => q.date >= week && q.date <= end,
  );
  let questionGoal = (weeklyGoal?.targetQuestions || 0) - sum(records, "total");
  const topicGoal =
    weeklyGoal?.targetTopics ?? data.plan?.weeklyGoalTopics ?? 0;
  const covered = new Set(
    [
      ...sessions,
      ...records,
      ...tasks.filter((item) => item.scheduledDate >= today),
    ]
      .filter((item) => item.topic)
      .map((item) => item.topic.id),
  );
  for (let i = 0; i < 7; i++) {
    const day = addDays(week, i);
    if (day < today || (exam && day >= exam)) continue;
    const scheduled = tasks.filter(
      (a) => a.scheduledDate === day && !isAgendaCompleted(data, a),
    );
    const usedSeconds = sum(
      sessions.filter((s) => s.studyDate === day),
      "durationSeconds",
    );
    let reservedSeconds = 0;
    for (const task of scheduled) {
      const progress = itemProgress(data, task);
      reservedSeconds += Math.max(
        0,
        (task.durationMinutes || 0) * 60 - (progress?.seconds || 0),
      );
      questionGoal -= Math.max(
        0,
        (task.targetQuestions || 0) - (progress?.questions || 0),
      );
    }
    plannedSeconds += reservedSeconds;
    const capacity = limits?.[i] ?? automaticCapacity(goal);
    days.push({
      day,
      capacity,
      used: usedSeconds / 60,
      reserved: reservedSeconds / 60,
      free: Math.max(
        0,
        capacity - Math.ceil((usedSeconds + reservedSeconds) / 60),
      ),
      budget: 0,
      blocks: [],
    });
  }
  const free = sum(days, "free");
  const remaining = goal
    ? Math.max(0, goal - Math.ceil((doneSeconds + plannedSeconds) / 60))
    : free;
  allocate(days, remaining);
  const reschedule =
    week === startWeek(today)
      ? suggestReschedule(data, today, days, history, remaining)
      : null;
  let unallocated = sum(days, "budget");
  const suggestions = [];
  for (const d of days) {
    let available = d.budget;
    if (!available) continue;
    const nearExam = exam && distance(d.day, exam) <= 21;
    const priorities = new Set(
      plannedDisciplinesForDay(data, d.day).map((x) => x.id),
    );
    const loads = new Map();
    for (const study of [
      ...sessions.filter((s) => s.studyDate === d.day),
      ...tasks.filter((t) => t.scheduledDate === d.day),
    ]) {
      const id = study.discipline?.id ?? study.topic?.discipline?.id;
      loads.set(id, (loads.get(id) || 0) + 1);
    }
    const candidates = [];
    for (const row of history.values()) {
      if (booked.has(row.topic.id) || row.last === d.day) continue;
      if (row.due > d.day && row.due <= end) continue;
      candidates.push(rankTopic(row, d.day, nearExam, questionGoal > 0));
    }
    // Honour manual choices first, then rotate disciplines without hiding overdue reviews.
    while (available > 0 && candidates.length && d.blocks.length < 8) {
      const priority = (c) => {
        const id = c.topic.discipline?.id;
        const count = loads.get(id) || 0;
        const newTopic = covered.size < topicGoal && !covered.has(c.topic.id);
        return (
          c.score +
          (newTopic ? 15 : 0) +
          (priorities.has(id) && !count ? 180 : 0) -
          count * 24
        );
      };
      const best = candidates.reduce((a, b) =>
        priority(b) > priority(a) ||
        (priority(b) === priority(a) && b.topic.id < a.topic.id)
          ? b
          : a,
      );
      candidates.splice(candidates.indexOf(best), 1);
      const { topic, practice, review, reasons } = best;
      const id = topic.discipline?.id;
      const preferred = priorities.has(id) && !loads.get(id);
      if (preferred) reasons.unshift("Disciplina do dia");
      const missing = Math.max(1, topicGoal - covered.size);
      const target = Math.min(
        review ? 20 : practice ? 30 : 45,
        Math.max(10, Math.ceil(unallocated / missing)),
      );
      const minutes = Math.min(
        available,
        available <= target + 5 ? available : target,
      );
      const questions =
        practice && questionGoal > 0
          ? Math.min(questionGoal, Math.max(1, Math.floor((minutes * 2) / 3)))
          : 0;
      const reason = reasons.join(" · ");
      const block = {
        topic,
        topicId: topic.id,
        category: "STUDY",
        studyKind: practice ? "QUESTIONS" : "THEORY",
        title: topic.title.slice(0, 180),
        scheduledDate: d.day,
        durationMinutes: minutes,
        priority: review ? 3 : 2,
        targetQuestions: questions,
        reason,
        review: !!review,
      };
      d.blocks.push(block);
      suggestions.push(block);
      covered.add(topic.id);
      unallocated -= minutes;
      available -= minutes;
      questionGoal -= questions;
      booked.add(topic.id);
      loads.set(id, (loads.get(id) || 0) + 1);
    }
    unallocated -= available;
  }
  const suggested = sum(suggestions, "durationMinutes");
  const queue = [
    ...pending,
    ...suggestions.filter((s) => s.scheduledDate === today),
  ];
  return {
    week,
    end,
    exam,
    goal,
    done: doneSeconds / 60,
    planned: plannedSeconds / 60,
    days,
    queue,
    reschedule,
    suggestions,
    suggested,
    shortfall: goal ? Math.max(0, remaining - suggested) : 0,
  };
}

export function agendaPayload(block) {
  const {
    title,
    category,
    topicId,
    studyKind,
    scheduledDate,
    durationMinutes,
    priority,
    targetQuestions,
  } = block;
  return {
    title,
    category,
    topicId,
    studyKind,
    scheduledDate,
    durationMinutes,
    priority,
    targetQuestions,
    repeatWeekly: false,
    startTime: null,
    notes: block.review ? "Revisão espaçada" : "",
  };
}
