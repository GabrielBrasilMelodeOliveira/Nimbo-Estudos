import StudyLandscape from "../../../shared/components/StudyLandscape.jsx";
import { useState, useMemo } from "react";
import { Button, Box, Paper, Stack, Typography } from "@mui/material";
import { ArrowRight, CalendarDays, Timer } from "lucide-react";
import { adaptivePlan, studyDay } from "../../../shared/utils/adaptivePlan.js";
import { useOptionalFocusTimer } from "../../../shared/hooks/FocusTimerContext.jsx";
import AdaptivePlanner, {
  blockType,
  emptyReason,
} from "../../../shared/components/planning/AdaptivePlanner.jsx";
import TopicLinks from "../../../shared/components/TopicLinks.jsx";
import { fmtHours } from "../../../shared/utils/utils.js";

export default function NextStudy({
  data,
  navigate,
  action,
  working,
  plannedDiscipline,
}) {
  const timer = useOptionalFocusTimer();
  const today = studyDay(data);
  const plan = useMemo(() => adaptivePlan(data, today, today), [data, today]);
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState(null);
  const selected =
    plan.queue.find((b) => (b.id || "new-" + b.topicId) === choice) ||
    plan.queue[0];
  const active = timer?.active;
  const topic = active
    ? timer.topic ||
      timer.topics.find((t) => timer.clock.topicIds.includes(t.id))
    : selected?.topic;
  const fallback = !data.topics?.length && plannedDiscipline;
  const ready = active || selected || fallback;
  const launch = () => {
    if (active)
      return topic ? navigate("hub", { topicId: topic.id }) : navigate("cycle");
    if (selected) {
      timer?.startBlock(selected);
      return navigate("hub", {
        topicId: selected.topicId,
        studyKind: selected.studyKind,
      });
    }
    if (fallback) return navigate("cycle", { disciplineId: fallback.id });
    navigate(data.topics?.length ? "weekly" : "edital");
  };
  return (
    <div className="next-layout">
      <Paper
        component="section"
        variant="outlined"
        className="ux-home-focus"
        aria-label="Próximo passo de estudo"
      >
        <StudyLandscape />
        <div className="ux-home-focus-top">
          <span className="ux-kicker">
            {active ? "Sessão de estudo" : "Seu próximo passo"}
          </span>
          <span className="ux-focus-reason">
            {active
              ? timer.running
                ? "Em andamento"
                : "Pausado"
              : selected
                ? [
                    blockType(selected),
                    selected.durationMinutes
                      ? selected.durationMinutes + " min"
                      : null,
                    selected.targetQuestions
                      ? selected.targetQuestions + " questões"
                      : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")
                : fallback
                  ? "Planejado para hoje"
                  : "Plano adaptativo"}
          </span>
        </div>
        <h2>
          {active
            ? topic?.title || timer.discipline?.name
            : selected?.topic.title ||
              fallback?.name ||
              (!data.topics?.length
                ? "Pronto para começar?"
                : plan.goal && plan.done >= plan.goal
                  ? "Meta semanal atingida!"
                  : "Sem novos blocos para hoje")}
        </h2>
        <p>
          {active
            ? [
                topic && timer.discipline?.name,
                timer.clock.kind === "QUESTIONS" ? "Questões" : "Teoria",
                timer.clock.topicIds.length > 1 &&
                  timer.clock.topicIds.length + " assuntos",
              ]
                .filter(Boolean)
                .join(" · ")
            : selected
              ? [selected.topic.discipline?.name, selected.reason]
                  .filter(Boolean)
                  .join(" · ")
              : fallback
                ? "Disciplina escolhida na sua agenda."
                : plan.suggestions.length
                  ? "Confira os próximos dias no plano adaptativo."
                  : emptyReason(data, plan, today)}
        </p>
        <div className="ux-home-focus-actions">
          <Button
            className="btn btn-primary"
            onClick={launch}
            disabled={working}
          >
            <Timer size={17} />
            {active
              ? "Voltar ao cronômetro"
              : selected
                ? "Iniciar próximo estudo"
                : fallback
                  ? "Estudar esta disciplina"
                  : data.topics?.length
                    ? "Ver agenda"
                    : "Abrir meu edital"}{" "}
            <ArrowRight size={16} />
          </Button>
          <Button className="btn btn-subtle" onClick={() => setOpen(true)}>
            <CalendarDays size={17} />
            Plano adaptativo
          </Button>
          {ready && <TopicLinks topic={topic} navigate={navigate} />}
        </div>
      </Paper>
      {!active && plan.queue.length > 1 && (
        <Paper component="section" variant="outlined" className="queue-panel">
          <Typography
            component="span"
            variant="subtitle2"
            color="text.secondary"
          >
            <strong>Plano de hoje</strong>{" "}
            {fmtHours(
              plan.queue.reduce((sum, b) => sum + b.durationMinutes * 60, 0),
            )}{" "}
            restantes
          </Typography>
          <Stack className="queue-items" sx={{ mt: 1, gap: 0.6 }}>
            {plan.queue.map((b, index) => (
              <Button
                key={b.id || "new-" + b.topicId}
                size="small"
                variant="text"
                title={b.topic.title}
                aria-pressed={selected === b}
                onClick={() => setChoice(b.id || "new-" + b.topicId)}
                sx={{ maxWidth: "100%", gap: 1 }}
              >
                <Box
                  component="span"
                  sx={{
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    textAlign: "left",
                  }}
                >
                  <b>{index + 1}</b> {b.topic.title}
                </Box>
                <Box component="span" sx={{ whiteSpace: "nowrap" }}>
                  {b.durationMinutes
                    ? b.durationMinutes + " min"
                    : b.targetQuestions + " questões"}
                </Box>
              </Button>
            ))}
          </Stack>
        </Paper>
      )}
      {open && (
        <AdaptivePlanner
          data={data}
          working={working}
          action={action}
          navigate={navigate}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}
