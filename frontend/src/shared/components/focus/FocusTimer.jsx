import TopicLinks from "../TopicLinks.jsx";
import StudyTopics from "./StudyTopics.jsx";
import { useEffect } from "react";
import {
  Box,
  Paper,
  Stack,
  Typography,
  Button,
  Chip,
  Alert,
} from "@mui/material";
import { Play, Pause, Square, RotateCcw } from "lucide-react";
import { useFocusTimer } from "../../hooks/FocusTimerContext.jsx";
import { SearchableSelect } from "../FormControls.jsx";
import { fmtTimer } from "../../utils/utils.js";

export default function FocusTimer({
  kind,
  data,
  working,
  focusTopicId,
  focusDisciplineId,
  navigate,
}) {
  const timer = useFocusTimer();
  useEffect(() => {
    const selected = data.topics?.find(
      (topic) => String(topic.id) === String(focusTopicId),
    );
    timer.configure({
      kind,
      ...(selected
        ? {
            topicId: kind === "QUESTIONS" ? String(selected.id) : "",
            topicIds: kind === "THEORY" ? [selected.id] : [],
            disciplineId: String(selected.discipline.id),
          }
        : focusDisciplineId
          ? {
              disciplineId: String(focusDisciplineId),
              topicId: "",
              topicIds: [],
            }
          : {}),
    });
  }, [kind, focusTopicId, focusDisciplineId, timer.active]);
  const chosen =
    timer.clock.kind === "QUESTIONS"
      ? [timer.topic].filter(Boolean)
      : timer.topics.filter((t) => timer.clock.topicIds.includes(t.id));
  return (
    <Paper
      component="section"
      variant="outlined"
      aria-label={`Cronômetro de ${kind === "THEORY" ? "teoria" : "questões"}`}
      className="focus-card"
      sx={{ p: { xs: 2, md: 3 } }}
    >
      <Stack
        direction="row"
        sx={{
          justifyContent: "space-between",
          gap: 1,
          mb: 2,
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <Typography variant="h6">
          Foco em {timer.clock.kind === "THEORY" ? "teoria" : "questões"}
        </Typography>
        <Chip
          color={timer.running ? "success" : "default"}
          label={
            timer.running
              ? "Em andamento"
              : timer.active
                ? "Pausado"
                : "Pronto para começar"
          }
        />
      </Stack>
      {timer.active && timer.clock.kind !== kind && (
        <Alert severity="info" sx={{ mb: 2 }}>
          Você tem uma sessão de{" "}
          {timer.clock.kind === "THEORY" ? "teoria" : "questões"} em andamento.
          Registre ou zere esta sessão antes de iniciar outra.
        </Alert>
      )}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",
            md: "minmax(0, 1fr) minmax(260px, 1fr)",
          },
          alignItems: "center",
          gap: { xs: 2, md: 3 },
          "@container workspace (max-width: 700px)": {
            gridTemplateColumns: "minmax(0, 1fr)",
          },
        }}
      >
        <Stack spacing={2} sx={{ minWidth: 0 }}>
          <SearchableSelect
            label="Disciplina"
            disabled={timer.active || working}
            value={
              timer.clock.disciplineId || String(timer.discipline?.id || "")
            }
            onChange={(event) =>
              timer.configure({
                disciplineId: event.target.value,
                topicId: "",
                topicIds: [],
              })
            }
          >
            <option value="">Selecione a disciplina</option>
            {(data.disciplines || []).map((discipline) => (
              <option key={discipline.id} value={discipline.id}>
                {discipline.name}
              </option>
            ))}
          </SearchableSelect>
          {timer.clock.kind === "THEORY" ? (
            <StudyTopics
              topics={timer.topics}
              ids={timer.clock.topicIds}
              onChange={timer.selectTopics}
              disabled={timer.active || !timer.discipline || working}
            />
          ) : (
            <SearchableSelect
              label="Assunto"
              disabled={
                (timer.active && !timer.grouped) ||
                !timer.clock.disciplineId ||
                working
              }
              value={timer.clock.topicId}
              onChange={(event) =>
                timer.grouped
                  ? timer.changeQuestionTopic(Number(event.target.value))
                  : timer.configure({ topicId: event.target.value })
              }
            >
              <option value="">Escolha o assunto</option>
              {timer.topics
                .filter(
                  (topic) =>
                    !timer.grouped || timer.clock.topicIds.includes(topic.id),
                )
                .map((topic) => (
                  <option key={topic.id} value={topic.id}>
                    {topic.title}
                  </option>
                ))}
            </SearchableSelect>
          )}
          <Typography variant="body2" color="text.secondary">
            {timer.active
              ? "Sessão salva enquanto você navega."
              : timer.clock.kind === "THEORY"
                ? "Selecione a disciplina para iniciar."
                : "Selecione a disciplina e o assunto para iniciar."}
          </Typography>
          {chosen.map((t) => (
            <Stack
              key={t.id}
              direction="row"
              sx={{ alignItems: "center", gap: 1, flexWrap: "wrap" }}
            >
              {chosen.length > 1 && (
                <Typography variant="body2" sx={{ overflowWrap: "anywhere" }}>
                  {t.title}
                </Typography>
              )}
              <TopicLinks
                topic={t}
                navigate={navigate}
                current={
                  timer.clock.kind === "QUESTIONS" ? "questions" : "cycle"
                }
              />
              {navigate &&
                data.materials?.some((m) => m.topic?.id === t.id) && (
                  <Button
                    size="small"
                    onClick={() => navigate("materials", { topicId: t.id })}
                  >
                    Ver materiais
                  </Button>
                )}
            </Stack>
          ))}
        </Stack>
        <Stack
          className="timer-face"
          spacing={1.5}
          sx={{ alignItems: "center" }}
        >
          <Typography
            component="output"
            aria-label="Tempo de foco"
            sx={{
              fontSize: "clamp(36px, 4.2vw, 64px)",
              lineHeight: 1.05,
              letterSpacing: "-.045em",
              fontWeight: 700,
              fontVariantNumeric: "tabular-nums",
              color: "primary.dark",
            }}
          >
            {fmtTimer(timer.seconds)}
          </Typography>
          <Typography variant="overline" color="text.secondary">
            {timer.clock.targetSeconds
              ? timer.seconds >= timer.clock.targetSeconds
                ? "Tempo sugerido atingido"
                : `Meta de ${fmtTimer(timer.clock.targetSeconds)}`
              : "Tempo líquido"}
            {timer.clock.targetQuestions > 0 &&
              ` · ${timer.clock.targetQuestions} questões`}
          </Typography>
          <Stack
            direction="row"
            sx={{ gap: 1, flexWrap: "wrap", justifyContent: "center" }}
          >
            <Button
              variant="contained"
              onClick={timer.running ? timer.pause : timer.start}
              disabled={
                working ||
                timer.saving ||
                !timer.discipline ||
                (timer.clock.kind === "QUESTIONS" && !timer.topic)
              }
              startIcon={
                timer.running ? <Pause size={17} /> : <Play size={17} />
              }
            >
              {timer.running
                ? "Pausar"
                : timer.active
                  ? "Continuar"
                  : "Iniciar estudo"}
            </Button>
            <Button
              variant="outlined"
              disabled={timer.seconds < 1 || working || timer.saving}
              onClick={timer.finish}
              startIcon={<Square size={16} />}
            >
              Finalizar e registrar
            </Button>
            <Button
              disabled={!timer.active || working || timer.saving}
              onClick={() => {
                if (
                  window.confirm(
                    timer.grouped
                      ? "Descartar o tempo e todas as contagens desta sessão?"
                      : "Zerar o tempo atual sem salvar?",
                  )
                )
                  timer.reset();
              }}
              startIcon={<RotateCcw size={16} />}
            >
              Zerar
            </Button>
          </Stack>
        </Stack>
      </Box>
    </Paper>
  );
}
