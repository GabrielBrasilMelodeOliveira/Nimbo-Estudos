import { useState } from "react";
import { studyDay } from "../../../shared/utils/adaptivePlan.js";
import { activeReview } from "../../../shared/utils/revisionLevels.js";
export function useReviews({ data, focusTopicId }) {
  const [selected, setSelected] = useState(null);
  const [topicId, setTopicId] = useState(focusTopicId);
  const focused = data.topics?.find((t) => String(t.id) === topicId);
  const history = (data.reviews || []).filter(
    (r) => !focused || r.topic?.id === focused.id,
  );
  const today = studyDay(data);
  const due = history.filter((r) => activeReview(r) && r.dueDate <= today);
  const upcoming = history.filter((r) => activeReview(r) && r.dueDate > today);
  const done = history
    .filter((r) => r.completedAt)
    .sort((a, b) => b.completedAt.localeCompare(a.completedAt));
  const [tab, setTab] = useState(
    focused && !due.length
      ? upcoming.length
        ? "upcoming"
        : done.length
          ? "done"
          : "due"
      : "due",
  );
  const current = {
    due,
    upcoming,
    done,
  }[tab];
  return {
    focused,
    clear: () => {
      setTopicId("");
      setTab("due");
    },
    tab,
    setTab,
    selected,
    setSelected,
    today,
    due,
    upcoming,
    done,
    current,
  };
}
