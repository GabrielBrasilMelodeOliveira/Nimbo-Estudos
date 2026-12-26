import {
  plannedDisciplinesForDay,
  nextPlannedDiscipline,
} from "../../../shared/utils/dailyPlanning.js";
import { studyDay, weeklyMinutes } from "../../../shared/utils/adaptivePlan.js";
import { activeReview } from "../../../shared/utils/revisionLevels.js";

export function useDashboard({ data, action, working, navigate }) {
  const overview = data.dashboard || {},
    today = studyDay(data);
  const allTasks = data.agenda || [],
    todayTasks = allTasks
      .filter((t) => t.scheduledDate === today)
      .sort((a, b) => (a.startTime || "99").localeCompare(b.startTime || "99"));
  const due = (data.reviews || [])
    .filter((r) => activeReview(r) && r.dueDate <= today)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const weekly = overview.weeklySeconds || 0,
    goalSeconds = weeklyMinutes(data, today) * 60;
  const daily = (overview.dailyHours || []).slice(-7);
  const greet =
    new Date().getHours() < 12
      ? "Bom dia"
      : new Date().getHours() < 18
        ? "Boa tarde"
        : "Boa noite";
  return {
    overview,
    today,
    allTasks,
    todayTasks,
    due,
    plannedDisciplines: plannedDisciplinesForDay(data, today),
    plannedDiscipline: nextPlannedDiscipline(data, today),
    weekly,
    goalSeconds,
    daily,
    greet,
  };
}
