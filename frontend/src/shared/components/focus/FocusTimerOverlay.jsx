import QuestionResults from "./QuestionResults.jsx";
import StudyTopics from "./StudyTopics.jsx";
import { Button, Paper, Stack, Typography, TextField } from "@mui/material";
import { useFocusTimer } from "../../hooks/FocusTimerContext.jsx";
import { Modal } from "../UI.jsx";
import AssimilationPicker from "../AssimilationPicker.jsx";
import { fmtTimer, dateBR } from "../../utils/utils.js";

export default function FocusTimerOverlay({ page, navigate, working, action }) {
  const timer = useFocusTimer();
  const timerPage = timer.clock.kind === "THEORY" ? "cycle" : "questions";
  const activeTopic =
    timer.topic ||
    timer.topics.find((t) => timer.clock.topicIds.includes(t.id));
  return (
    <>
      {timer.active && page !== "hub" && page !== timerPage && (
        <Paper
          role="region"
          aria-label="Cronômetro em andamento"
          elevation={6}
          sx={{
            position: "fixed",
            bottom: "max(12px, env(safe-area-inset-bottom))",
            left: "calc(var(--sidebar-width, 0px) + 12px)",
            zIndex: 1150,
            p: 1.5,
            width: "min(620px, calc(100% - var(--sidebar-width, 0px) - 24px))",
            maxHeight: "45dvh",
            overflowY: "auto",
            border: "1px solid",
            borderColor: "divider",
          }}
        >
          <Stack
            direction="row"
            sx={{ gap: 1.5, alignItems: "center", flexWrap: "wrap" }}
          >
            <Button
              sx={{
                flex: "1 1 150px",
                minWidth: 0,
                overflowWrap: "anywhere",
                justifyContent: "flex-start",
              }}
              onClick={() =>
                activeTopic
                  ? navigate("hub", { topicId: activeTopic.id })
                  : navigate(timerPage)
              }
            >
              {timer.discipline?.name || "Sessão de foco"}
            </Button>
            <Typography
              component="output"
              sx={{ fontVariantNumeric: "tabular-nums", fontWeight: 700 }}
            >
              {fmtTimer(timer.seconds)}
            </Typography>
            <Button
              disabled={working || timer.saving}
              onClick={timer.running ? timer.pause : timer.start}
            >
              {timer.running ? "Pausar" : "Continuar"}
            </Button>
            <Button
              variant="contained"
              disabled={timer.seconds < 1 || working || timer.saving}
              onClick={timer.finish}
            >
              Finalizar e registrar
            </Button>
          </Stack>
        </Paper>
      )}
      {timer.recordOpen && (
        <Modal
          title="Registrar sessão de foco"
          onClose={() => {
            if (!timer.saving) timer.closeRecord();
          }}
        >
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Typography>
              {timer.discipline?.name}
              {!timer.grouped && timer.topic && " · " + timer.topic.title}
            </Typography>
            <Typography fontWeight={700}>
              {fmtTimer(timer.seconds)} · {dateBR(timer.clock.studyDate)}
            </Typography>
            {timer.grouped ? (
              <QuestionResults timer={timer} working={working} />
            ) : (
              <form onSubmit={timer.save}>
                <Stack spacing={2}>
                  {timer.clock.kind === "THEORY" && (
                    <StudyTopics
                      topics={timer.topics}
                      ids={timer.clock.topicIds}
                      onChange={timer.selectTopics}
                      disabled={working || timer.saving}
                      seconds={timer.seconds}
                    />
                  )}
                  {timer.clock.kind === "QUESTIONS" && (
                    <>
                      <TextField
                        label="Questões resolvidas"
                        type="number"
                        required
                        value={timer.result.total}
                        onChange={(event) =>
                          timer.setResult({
                            ...timer.result,
                            total: event.target.value,
                          })
                        }
                        slotProps={{ htmlInput: { min: 1, max: 100000 } }}
                      />
                      <TextField
                        label="Acertos"
                        type="number"
                        required
                        value={timer.result.correct}
                        onChange={(event) =>
                          timer.setResult({
                            ...timer.result,
                            correct: event.target.value,
                          })
                        }
                        slotProps={{
                          htmlInput: {
                            min: 0,
                            max: Number(timer.result.total),
                          },
                        }}
                      />
                      <TextField
                        label="Observação"
                        multiline
                        minRows={2}
                        value={timer.result.notes}
                        onChange={(event) =>
                          timer.setResult({
                            ...timer.result,
                            notes: event.target.value,
                          })
                        }
                        slotProps={{ htmlInput: { maxLength: 400 } }}
                      />
                    </>
                  )}
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={
                      working ||
                      timer.saving ||
                      (timer.clock.kind === "THEORY" &&
                        timer.seconds < timer.clock.topicIds.length)
                    }
                  >
                    Salvar sessão
                  </Button>
                </Stack>
              </form>
            )}
          </Stack>
        </Modal>
      )}
      {timer.concludeTopic && (
        <AssimilationPicker
          key={timer.concludeTopic.id}
          title={
            timer.dueReview
              ? "Como foi a revisão pendente?"
              : "Atualizar assimilação deste assunto?"
          }
          submitLabel={
            timer.dueReview
              ? "Concluir e reagendar"
              : timer.remainingTopics > 1
                ? "Confirmar e avançar"
                : "Confirmar revisão"
          }
          subject={timer.concludeTopic.title}
          working={working}
          onClose={timer.closeAssimilation}
          onConfirm={async (level) => {
            const topic = timer.concludeTopic;
            if (timer.dueReview) {
              if (
                await action(
                  `reviews/${timer.dueReview.id}/complete`,
                  "PATCH",
                  { level },
                  "Revisão concluída e reagendada.",
                )
              )
                timer.nextTopic();
              return;
            }
            const success = await action(
              topic.theoryDone
                ? `topics/${topic.id}/assimilate`
                : `topics/${topic.id}`,
              topic.theoryDone ? "POST" : "PUT",
              topic.theoryDone
                ? { level }
                : {
                    disciplineId: topic.discipline.id,
                    title: topic.title,
                    status: topic.status,
                    mastery: topic.mastery,
                    importance: topic.importance || 3,
                    summaryDone: topic.summaryDone,
                    theoryDone: true,
                    assimilationLevel: level,
                  },
              "Assimilação atualizada.",
            );
            if (success) timer.nextTopic();
          }}
        />
      )}
    </>
  );
}
