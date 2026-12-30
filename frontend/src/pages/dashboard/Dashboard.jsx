import StudyLaunchButton from "../../shared/components/planning/StudyLaunchButton.jsx";
import NextStudy from "./sections/NextStudy.jsx";
import DayClosing from "../../shared/sections/dayClosing/DayClosing.jsx";
import { unplannedStudies } from "../../shared/utils/plannerMetrics.js";
import { Paper, Stack, Typography, Chip } from "@mui/material";
import StudySummary from "./sections/StudySummary.jsx";
import { Checkbox, IconButton } from "@mui/material";
import { isAgendaCompleted } from "../../shared/utils/plannerMetrics.js";
import { Button } from "@mui/material";
import {
  ArrowRight,
  BookOpenText,
  CalendarDays,
  Clock3,
  Repeat2,
  Target,
} from "lucide-react";
import MetricStrip from "../../shared/components/MetricStrip.jsx";
import { dateBR, fmtHours } from "../../shared/utils/utils.js";
import { area } from "./utils/pageDefinitions.jsx";
import { useDashboard } from "./hooks/useDashboard.jsx";
export default function Dashboard({
  data,
  action,
  working,
  navigate,
  pendingCards,
}) {
  const {
    overview,
    today,
    todayTasks,
    due,
    plannedDisciplines,
    plannedDiscipline,
    weekly,
    goalSeconds,
    daily,
  } = useDashboard({
    data,
    action,
    working,
    navigate,
  });
  const extraStudies = unplannedStudies(data, today);
  return (
    <div className="ux-home">
      <NextStudy
        data={data}
        navigate={navigate}
        working={working}
        action={action}
        plannedDiscipline={plannedDiscipline}
      />
      <MetricStrip
        label="Resumo dos seus estudos"
        items={[
          {
            icon: BookOpenText,
            label: "Edital",
            value: Math.round(overview.progressPercentage || 0) + "%",
            detail: `${overview.completedTopics || 0} de ${overview.totalTopics || 0} assuntos`,
            onClick: () => navigate("edital"),
          },
          {
            icon: Target,
            tone: "mint",
            label: "Acertos (30 dias)",
            value: overview.recentTotal
              ? Math.round(overview.recentAccuracy || 0) + "%"
              : "—",
            detail: `${overview.recentTotal || 0} questões`,
            onClick: () => navigate("questions"),
          },
          {
            icon: Clock3,
            tone: "violet",
            label: "Esta semana",
            value: fmtHours(weekly),
            detail: goalSeconds
              ? `Meta de ${fmtHours(goalSeconds)}`
              : "Tempo líquido",
            onClick: () => navigate("cycle"),
          },
          {
            icon: Repeat2,
            tone: "amber",
            label: "Revisões a fazer",
            value: due.length,
            detail: due.length ? "Até hoje" : "Tudo em dia",
            onClick: () => navigate("reviews"),
          },
        ]}
      />
      <div className="ux-home-columns">
        <Paper component="section" variant="outlined" className="ux-home-panel">
          <div className="ux-home-panel-head">
            <h3>
              <CalendarDays size={19} /> Agenda de hoje
            </h3>
            <Button type="button" onClick={() => navigate("weekly")}>
              Ver agenda <ArrowRight size={16} />
            </Button>
          </div>
          {todayTasks.length ? (
            <div className="ux-today-list">
              {todayTasks.map((task) => (
                <div
                  className={`ux-today-task ${isAgendaCompleted(data, task) ? "is-complete" : ""}`}
                  key={task.id}
                >
                  <Checkbox
                    checked={isAgendaCompleted(data, task)}
                    disabled={working}
                    slotProps={{
                      input: {
                        "aria-label": `${isAgendaCompleted(data, task) ? "Reabrir" : "Concluir"} ${task.title}`,
                      },
                    }}
                    onChange={(event) =>
                      action(
                        `agenda/${task.id}/completion`,
                        "PATCH",
                        {
                          completed: event.target.checked,
                          expectedVersion: task.version ?? 0,
                        },
                        "Atividade atualizada.",
                      )
                    }
                  />
                  <span className="ux-task-label">
                    <strong>{task.title}</strong>
                    <small>
                      {task.startTime ? `${task.startTime.slice(0, 5)} · ` : ""}
                      {area[task.category] || "Pessoal"}
                    </small>
                  </span>
                  {task.topic && (
                    <StudyLaunchButton
                      {...{ data, working, navigate }}
                      item={task}
                    >
                      <ArrowRight size={16} />
                    </StudyLaunchButton>
                  )}
                </div>
              ))}
            </div>
          ) : !extraStudies.length && !plannedDisciplines.length ? (
            <p className="ux-quiet-empty">Sem atividades para hoje.</p>
          ) : null}
          <Stack spacing={1} sx={{ mt: 1 }}>
            {plannedDisciplines.map((discipline) => (
              <Button
                key={discipline.id}
                variant="outlined"
                onClick={() =>
                  navigate("cycle", { disciplineId: discipline.id })
                }
              >
                Estudo planejado · {discipline.name}
              </Button>
            ))}
            {extraStudies.map((record) => (
              <Stack
                key={record.key}
                direction="row"
                sx={{ gap: 1, alignItems: "center", py: 1 }}
              >
                <Chip size="small" color="primary" label="Registrado" />
                <Typography variant="body2">
                  {record.topic.title} · {fmtHours(record.seconds)}
                  {record.questions ? ` · ${record.questions} questões` : ""}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Paper>
        <Paper component="section" variant="outlined" className="ux-home-panel">
          <div className="ux-home-panel-head">
            <h3>
              <Repeat2 size={19} /> Próximas revisões
            </h3>
            <Button type="button" onClick={() => navigate("reviews")}>
              Ver revisões <ArrowRight size={16} />
            </Button>
          </div>
          {due.length ? (
            <div className="ux-reviews-list">
              {due.slice(0, 4).map((item) => (
                <div className="ux-review-item" key={item.id}>
                  <span className="ux-review-dot" />
                  <div>
                    <strong>{item.topic?.title || "Assunto"}</strong>
                    <small>
                      {item.dueDate < today
                        ? `Venceu em ${dateBR(item.dueDate)}`
                        : "Para hoje"}
                    </small>
                  </div>
                  <IconButton
                    aria-label={`Revisar ${item.topic?.title}`}
                    onClick={() =>
                      navigate("reviews", { topicId: item.topic?.id })
                    }
                  >
                    <ArrowRight size={16} />
                  </IconButton>
                </div>
              ))}
            </div>
          ) : !pendingCards?.total ? (
            <p className="ux-quiet-empty">Você está em dia com as revisões.</p>
          ) : null}
          {pendingCards?.total > 0 && (
            <Button
              variant="outlined"
              size="small"
              onClick={() => navigate("flashcards")}
            >
              Revisar flashcards ({pendingCards.total})
            </Button>
          )}
          {due.length > 4 && (
            <span className="ux-inline-note">
              +{due.length - 4} revisões pendentes
            </span>
          )}
        </Paper>
      </div>
      {!data.pet && (
        <Button variant="outlined" onClick={() => navigate("collection")}>
          Escolher meu companheiro de estudo <ArrowRight size={16} />
        </Button>
      )}
      <DayClosing data={data} action={action} working={working} />
      <StudySummary
        today={today}
        daily={daily}
        questions={data.questions || []}
        weekly={weekly}
        goalSeconds={goalSeconds}
        navigate={navigate}
      />
    </div>
  );
}
