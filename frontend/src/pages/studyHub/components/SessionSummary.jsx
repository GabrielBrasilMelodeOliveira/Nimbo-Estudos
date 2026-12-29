import { Button, Paper, Stack, Typography, IconButton } from "@mui/material";
import { ArrowRight, X } from "lucide-react";
import { dateBR, fmtTimer } from "../../../shared/utils/utils.js";
import CaptureError from "../../errorNotes/components/CaptureError.jsx";
import { useFocusTimer } from "../../../shared/hooks/FocusTimerContext.jsx";

export default function SessionSummary({
  data,
  action,
  working,
  topic,
  queue,
  pick,
  setPanel,
}) {
  const timer = useFocusTimer();
  const session = timer.lastSession;
  if (
    !session?.topicIds.includes(topic.id) ||
    timer.active ||
    timer.concludeTopic
  )
    return null;
  const errors = session.errorsByTopic?.[topic.id] ?? session.errors;
  const next = queue[0];
  const same = next?.topicId === topic.id;
  return (
    <Paper
      variant="outlined"
      sx={{ px: 1.5, py: 1, bgcolor: "action.hover", position: "relative" }}
    >
      <IconButton
        size="small"
        sx={{ position: "absolute", right: 6, top: 6 }}
        aria-label="Fechar resumo da sessão"
        onClick={timer.dismissSession}
      >
        <X size={17} />
      </IconButton>
      <Stack
        direction="row"
        sx={{
          gap: 0.75,
          alignItems: "center",
          flexWrap: "wrap",
          pr: 4,
          "@container workspace (max-width: 570px)": {
            pr: 0,
            "& > .MuiTypography-root": { width: "100%", pr: 4 },
          },
        }}
      >
        <Typography variant="body2" sx={{ mr: "auto", fontWeight: 700 }}>
          Sessão salva · {fmtTimer(session.durationSeconds)}
          {session.topicIds.length > 1 &&
            " · " + session.topicIds.length + " assuntos"}
          {errors > 0 && " · " + errors + (errors === 1 ? " erro" : " erros")}
        </Typography>
        {errors > 0 && (
          <CaptureError
            {...{ data, action, working, topic }}
            source={"Questões de " + dateBR(session.date) + " · " + topic.title}
          />
        )}
        <Button size="small" onClick={() => setPanel("history")}>
          Ver histórico
        </Button>
        {next && (
          <Button
            variant="contained"
            sx={{
              minWidth: 0,
              whiteSpace: "normal",
              overflowWrap: "anywhere",
              maxWidth: "100%",
              "@container workspace (max-width: 570px)": { width: "100%" },
            }}
            size="small"
            disabled={working || timer.saving || !!timer.tally.total}
            endIcon={<ArrowRight size={15} />}
            onClick={() => {
              pick(next.topic, next.studyKind);
              setPanel("notes");
              timer.startBlock(next);
            }}
          >
            {same ? "Continuar" : "Iniciar · " + next.topic.title} ·{" "}
            {next.studyKind === "QUESTIONS" ? "Questões" : "Teoria"}
            {next.targetQuestions > 0
              ? " · " +
                next.targetQuestions +
                (next.targetQuestions === 1 ? " restante" : " restantes")
              : next.durationMinutes > 0
                ? " · " +
                  fmtTimer(next.remainingSeconds ?? next.durationMinutes * 60)
                : ""}
          </Button>
        )}
      </Stack>
    </Paper>
  );
}
