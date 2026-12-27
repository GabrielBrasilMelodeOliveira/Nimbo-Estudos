import { IconButton } from "@mui/material";
import { useOptionalFocusTimer } from "../../hooks/FocusTimerContext.jsx";
import { launchStudy } from "../../utils/studyLaunch.js";
import { studyDay } from "../../utils/adaptivePlan.js";
import { isAgendaCompleted } from "../../utils/plannerMetrics.js";

export default function StudyLaunchButton({
  data,
  navigate,
  working,
  item,
  children,
}) {
  const timer = useOptionalFocusTimer();
  if (!navigate || !data) return null;
  const start =
    !timer?.active &&
    item.scheduledDate === studyDay(data) &&
    !isAgendaCompleted(data, item);
  return (
    <IconButton
      disabled={working || timer?.saving}
      aria-label={(start ? "Iniciar " : "Abrir ") + item.title}
      onClick={() => launchStudy(data, timer, navigate, item)}
    >
      {children}
    </IconButton>
  );
}
