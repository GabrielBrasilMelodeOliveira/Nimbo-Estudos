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
import { PetPicker } from "../../shared/components/Pet.jsx";
import { dateBR, fmtHours } from "../../shared/utils/utils.js";
import { area } from "./utils/pageDefinitions.jsx";
import { useDashboard } from "./hooks/useDashboard.jsx";
export default function Dashboard({ data, action, working, navigate }) {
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
    greet,
  } = useDashboard({
    data,
    action,
    working,
    navigate,
  });
  return (
    <div className="ux-home">
      {!data.pet && (
        <PetPicker
          working={working}
          onSelect={(species) =>
            action(
              "pet",
              "POST",
              {
                species,
              },
              "Nimbo chegou!",
            )
          }
        />
      )}
      <NextStudy
        data={data}
        navigate={navigate}
        working={working}
        action={action}
        greet={greet}
        plannedDiscipline={plannedDiscipline}
      />
      <section className="ux-home-summary" aria-label="Resumo dos seus estudos">
        <Paper
          component={Button}
          variant="outlined"
          type="button"
          onClick={() => navigate("edital")}
          className="ux-summary-item"
        >
          <BookOpenText size={20} />
          <span>Edital</span>
          <strong>{Math.round(overview.progressPercentage || 0)}%</strong>
          <small>
            {overview.completedTopics || 0} de {overview.totalTopics || 0}{" "}
            assuntos
          </small>
        </Paper>
        <Paper
          component={Button}
          variant="outlined"
          type="button"
          onClick={() => navigate("questions")}
          className="ux-summary-item"
        >
          <Target size={20} />
          <span>Acertos (30 dias)</span>
          <strong>
            {overview.recentTotal
              ? `${Math.round(overview.recentAccuracy || 0)}%`
              : "—"}
          </strong>
          <small>{overview.recentTotal || 0} questões</small>
        </Paper>
        <Paper
          component={Button}
          variant="outlined"
          type="button"
          onClick={() => navigate("cycle")}
          className="ux-summary-item"
        >
          <Clock3 size={20} />
          <span>Esta semana</span>
          <strong>{fmtHours(weekly)}</strong>
          <small>
            {goalSeconds ? `Meta: ${fmtHours(goalSeconds)}` : "Tempo líquido"}
          </small>
        </Paper>
        <Paper
          component={Button}
          variant="outlined"
          type="button"
          onClick={() => navigate("reviews")}
          className="ux-summary-item"
        >
          <Repeat2 size={20} />
          <span>Revisões a fazer</span>
          <strong>{due.length}</strong>
          <small>{due.length ? "Até hoje" : "Tudo em dia"}</small>
        </Paper>
      </section>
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
                    <IconButton
                      aria-label={`Iniciar ${task.title}`}
                      onClick={() =>
                        navigate(
                          task.studyKind === "QUESTIONS"
                            ? "questions"
                            : "cycle",
                          { topicId: task.topic.id },
                        )
                      }
                    >
                      <ArrowRight size={16} />
                    </IconButton>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="ux-quiet-empty">
              Sem compromissos avulsos para hoje.
            </p>
          )}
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
            {unplannedStudies(data, today).map((record) => (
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
          ) : (
            <p className="ux-quiet-empty">
              Nenhuma revisão atrasada ou marcada para hoje.
            </p>
          )}
          {due.length > 4 && (
            <span className="ux-inline-note">
              +{due.length - 4} revisões pendentes
            </span>
          )}
        </Paper>
      </div>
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
