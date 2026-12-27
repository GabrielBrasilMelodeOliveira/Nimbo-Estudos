import { pendingBlock, studyDay } from "./adaptivePlan.js";
import { isAgendaCompleted } from "./plannerMetrics.js";

// An agenda entry is a reservation. Only today's outstanding work can start a clock.
export function launchStudy(data, timer, navigate, item) {
  const topicId = item.topic.id;
  const today = studyDay(data);
  if (
    !timer?.active &&
    item.scheduledDate === today &&
    !isAgendaCompleted(data, item)
  ) {
    timer?.startBlock(pendingBlock(data, item));
  }
  navigate("hub", { topicId, studyKind: item.studyKind });
}
