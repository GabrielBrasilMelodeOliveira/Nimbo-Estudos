import { useFocusTimer } from "../../../shared/hooks/FocusTimerContext.jsx";
import { studyDay } from "../../../shared/utils/adaptivePlan.js";
import { recordTheory } from "../../../shared/utils/studyTime.js";
import { useState } from "react";
export function useStudyCycle({ data, action }) {
  const timer = useFocusTimer();
  const [showManual, setShowManual] = useState(false);
  const [manual, setManual] = useState({
    disciplineId: "",
    topicIds: [],
    hours: "0",
    minutes: "30",
    studyDate: studyDay(data),
  });
  const seconds = (Number(manual.hours) * 60 + Number(manual.minutes)) * 60;
  const saveManual = async (e) => {
    e.preventDefault();
    if (seconds <= 0 || seconds < manual.topicIds.length) return;
    if (
      await recordTheory(action, {
        disciplineId: Number(manual.disciplineId),
        topicIds: manual.topicIds,
        durationSeconds: seconds,
        studyDate: manual.studyDate,
      })
    ) {
      if (manual.studyDate === studyDay(data) && manual.topicIds.length)
        timer.offerAssimilation(manual.topicIds);
      setShowManual(false);
      setManual({
        disciplineId: "",
        topicIds: [],
        hours: "0",
        minutes: "30",
        studyDate: studyDay(data),
      });
    }
  };
  const manualTopics = (data.topics || []).filter(
    (topic) => String(topic.discipline.id) === manual.disciplineId,
  );
  return {
    showManual,
    setShowManual,
    manual,
    setManual,
    saveManual,
    manualTopics,
    seconds,
    history: data["study-sessions"] || [],
  };
}
