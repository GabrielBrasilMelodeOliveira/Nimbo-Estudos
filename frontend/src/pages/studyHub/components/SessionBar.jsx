import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  IconButton,
  Stack,
  Typography,
  ToggleButtonGroup,
  ToggleButton,
} from "@mui/material";
import { Check, Minus, Play, Pause, Square, X, Timer } from "lucide-react";
import { useFocusTimer } from "../../../shared/hooks/FocusTimerContext.jsx";
import { fmtTimer } from "../../../shared/utils/utils.js";
import { studyDay } from "../../../shared/utils/adaptivePlan.js";
import SessionMetrics from "./SessionMetrics.jsx";
import { Modal } from "../../../shared/components/UI.jsx";

export default function SessionBar({
  data,
  topic,
  block,
  mode,
  setMode,
  ids,
  bound,
  metricsPeriod,
  setMetricsPeriod,
  working,
  action,
  pick,
  navigate,
}) {
  const timer = useFocusTimer();
  const { tally, active, clock } = timer;
  const [confirm, setConfirm] = useState(false);
  const runningTopic =
    timer.topic || timer.topics.find((t) => clock.topicIds.includes(t.id));
  const target = ids.length === 1 && mode === block?.studyKind ? block : null;
  const timed = active && bound && clock.kind === "QUESTIONS";
  const foreign =
    !timer.grouped &&
    tally.total > 0 &&
    tally.topicId !== topic.id &&
    data.topics.find((t) => t.id === tally.topicId);
  const busy = working || timer.saving;
  const total = timer.grouped
    ? Object.values(clock.questionCounts).reduce(
        (sum, row) => sum + row.correct + row.wrong,
        0,
      )
    : tally.total;
  const unassigned =
    !timer.grouped && tally.total > 0 && !foreign && tally.topicId !== topic.id;

  const start = () =>
    timer.startBlock(
      {
        ...target,
        topic,
        topicId: topic.id,
        studyKind: mode,
        durationMinutes: target?.durationMinutes || 0,
      },
      ids,
    );
  const goal = active
    ? clock.targetSeconds
    : (target?.remainingSeconds ?? (target?.durationMinutes || 0) * 60);
  const questions = active ? clock.targetQuestions : target?.targetQuestions;
  async function save() {
    if (
      await action(
        "questions",
        "POST",
        {
          topicId: topic.id,
          correct: tally.correct,
          total: tally.total,
          date: studyDay(data),
          notes: "",
          durationSeconds: 0,
        },
        "Questões registradas!",
      )
    ) {
      tally.clear();
      setConfirm(false);
    }
  }
  return (
    <Stack spacing={1}>
      {active && !bound && (
        <Alert
          severity="info"
          action={
            runningTopic ? (
              <Button size="small" onClick={() => pick(runningTopic)}>
                Voltar ao estudo
              </Button>
            ) : (
              <Button size="small" onClick={() => navigate("cycle")}>
                Abrir cronômetro
              </Button>
            )
          }
        >
          O cronômetro continua em{" "}
          {runningTopic?.title || timer.discipline?.name || "outra sessão"}. O
          tempo será registrado na seleção original.
        </Alert>
      )}
      <div className="session-bar">
        <Stack sx={{ minWidth: 0, gap: 1.25, justifyContent: "center" }}>
          <Stack
            direction="row"
            sx={{
              alignItems: "center",
              gap: 1.5,
              flexWrap: "wrap",
              "@container workspace (max-width: 520px)": {
                width: "100%",
                justifyContent: "space-between",
                "& > .MuiButton-root": { flex: "1 0 auto", minWidth: 112 },
              },
            }}
          >
            {active ? (
              <Typography
                variant="body2"
                sx={{ fontWeight: 700, color: "primary.main" }}
              >
                {clock.kind === "QUESTIONS" ? "Questões" : "Teoria"} ·{" "}
                {timer.running ? "Em andamento" : "Pausado"}
              </Typography>
            ) : (
              <ToggleButtonGroup
                exclusive
                size="small"
                color="primary"
                value={mode}
                onChange={(_, v) => v && setMode(v)}
                aria-label="Tipo de estudo"
                sx={{
                  bgcolor: "background.paper",
                  "& button": { px: 1.3, py: 0.65, fontWeight: 600 },
                }}
              >
                <ToggleButton value="THEORY">Teoria</ToggleButton>
                <ToggleButton value="QUESTIONS">Questões</ToggleButton>
              </ToggleButtonGroup>
            )}
            <Stack
              direction="row"
              sx={{ alignItems: "center", gap: 1, color: "primary.dark" }}
            >
              <Timer size={19} />
              <Box>
                <Typography
                  component="output"
                  aria-label="Tempo de estudo"
                  sx={{
                    fontSize: 22,
                    fontWeight: 750,
                    fontVariantNumeric: "tabular-nums",
                    lineHeight: 1.15,
                  }}
                >
                  {fmtTimer(active ? timer.seconds : 0)}
                </Typography>
                {(goal > 0 || questions > 0) && (
                  <Typography
                    variant="caption"
                    component="div"
                    color="text.secondary"
                  >
                    {[
                      goal > 0 && "Meta " + fmtTimer(goal),
                      questions > 0 && questions + " questões",
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </Typography>
                )}
              </Box>
            </Stack>
            {!active ? (
              <Button
                variant="contained"
                startIcon={<Play size={15} />}
                disabled={busy}
                onClick={start}
              >
                Iniciar
              </Button>
            ) : (
              <>
                <Button
                  size="small"
                  variant="outlined"
                  disabled={busy}
                  onClick={timer.running ? timer.pause : timer.start}
                  startIcon={
                    timer.running ? <Pause size={15} /> : <Play size={15} />
                  }
                >
                  {timer.running ? "Pausar" : "Continuar"}
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  disabled={busy || timer.seconds < 1}
                  startIcon={<Square size={14} />}
                  onClick={timer.finish}
                >
                  {timed &&
                  total &&
                  (timer.grouped || (!foreign && !unassigned))
                    ? "Finalizar com " +
                      total +
                      (total === 1 ? " questão" : " questões")
                    : "Finalizar"}
                </Button>
              </>
            )}
          </Stack>
          {timer.grouped && !bound ? null : foreign ? (
            <Button onClick={() => pick(foreign)}>
              Contagem pendente · {foreign.title}
            </Button>
          ) : unassigned ? (
            <Button disabled={busy} onClick={() => tally.setTopicId(topic.id)}>
              Associar {tally.total}{" "}
              {tally.total === 1 ? "questão" : "questões"} a {topic.title}
            </Button>
          ) : (
            <Stack
              direction="row"
              role="group"
              aria-label="Contador de questões"
              sx={{
                alignItems: "center",
                flexWrap: "wrap",
                gap: 0.75,
                "@container workspace (max-width: 520px)": {
                  width: "100%",
                  "& > .MuiStack-root": {
                    flex: "1 0 auto",
                    justifyContent: "center",
                  },
                  "& > .MuiButton-root": { width: "100%" },
                },
              }}
            >
              {[
                [tally.correct, tally.setCorrect, "Acertos", "success", Check],
                [tally.wrong, tally.setWrong, "Erros", "error", X],
              ].map(([count, set, label, color, Icon]) => (
                <Stack
                  direction="row"
                  key={label}
                  sx={{
                    alignItems: "center",
                    bgcolor: "background.paper",
                    border: 1,
                    borderColor: "divider",
                    borderRadius: 1.5,
                  }}
                >
                  <IconButton
                    size="small"
                    aria-label={"Diminuir " + label.toLowerCase()}
                    disabled={!count || busy}
                    onClick={() => set((n) => Math.max(0, n - 1))}
                  >
                    <Minus size={14} />
                  </IconButton>
                  <Button
                    size="small"
                    color={color}
                    disabled={busy}
                    startIcon={<Icon size={15} />}
                    onClick={() => {
                      if (!timer.grouped) tally.setTopicId(topic.id);
                      set((n) => n + 1);
                    }}
                    sx={{ fontWeight: 700, px: 0.9 }}
                  >
                    {label} · {count} +
                  </Button>
                </Stack>
              ))}
              {!timed && (
                <Button
                  disabled={!tally.total || busy}
                  size="small"
                  onClick={() => setConfirm(true)}
                >
                  Salvar questões
                </Button>
              )}
            </Stack>
          )}
        </Stack>
        <SessionMetrics
          data={data}
          ids={bound ? ids : [topic.id]}
          period={metricsPeriod}
          onPeriodChange={setMetricsPeriod}
        />
      </div>
      {confirm && (
        <Modal
          title="Registrar questões"
          onClose={() => !working && setConfirm(false)}
        >
          <Stack spacing={2}>
            <Typography>
              {topic.discipline.name} · {topic.title}
            </Typography>
            <Typography>
              {tally.total} questões · {tally.correct} acertos · {tally.wrong}{" "}
              erros
            </Typography>
            {active && (
              <Typography variant="body2">
                O cronômetro continuará na sessão atual.
              </Typography>
            )}
            <Button variant="contained" disabled={working} onClick={save}>
              Confirmar resultado
            </Button>
          </Stack>
        </Modal>
      )}
    </Stack>
  );
}
