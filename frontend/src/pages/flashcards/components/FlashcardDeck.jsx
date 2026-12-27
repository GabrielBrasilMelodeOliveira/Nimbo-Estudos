import { intervalLabel } from "../utils/intervalLabel.js";
import { useState } from "react";
import { Dialog, DialogContent } from "@mui/material";
import { Maximize, Minimize } from "lucide-react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { SearchableSelect } from "../../../shared/components/FormControls.jsx";
import { useFlashcards } from "../hooks/useFlashcards.js";
import ZoomableImage from "../../../shared/components/ZoomableImage.jsx";

const ratings = [
  { value: "AGAIN", label: "Novamente", color: "error" },
  { value: "HARD", label: "Difícil", color: "warning" },
  { value: "GOOD", label: "Bom", color: "primary" },
  { value: "EASY", label: "Fácil", color: "success" },
];
export function FlashcardDeck({ model, compact = false }) {
  return model ? (
    <FlashcardDeckContent model={model} compact={compact} />
  ) : (
    <ConnectedFlashcardDeck />
  );
}
function ConnectedFlashcardDeck() {
  const model = useFlashcards();
  return <FlashcardDeckContent model={model} />;
}
function FlashcardDeckContent({ model, compact }) {
  const [full, setFull] = useState(false);
  const {
    card,
    dueCount,
    total,
    loading,
    error,
    revealed,
    setRevealed,
    saving,
    answer,
    refresh,
    reviewed,
    nextDue,
    disciplineId,
    setDisciplineId,
    disciplines,
    undo,
    canUndo,
  } = model;
  const small = compact && !full;
  const [loadedAt] = useState(Date.now);
  const deck = (
    <Stack spacing={2}>
      {small ? (
        <Stack
          direction="row"
          sx={{ gap: 1, alignItems: "center", flexWrap: "wrap" }}
        >
          <Typography variant="body2" sx={{ mr: "auto" }}>
            {dueCount} para revisar · {total} no total
          </Typography>
          {canUndo && (
            <Button size="small" disabled={saving} onClick={undo}>
              Desfazer
            </Button>
          )}
          <Button
            size="small"
            onClick={() => setFull(true)}
            startIcon={<Maximize size={15} />}
          >
            Tela cheia
          </Button>
        </Stack>
      ) : (
        <>
          {" "}
          <Button
            sx={{ alignSelf: "flex-end" }}
            startIcon={full ? <Minimize size={18} /> : <Maximize size={18} />}
            onClick={() => setFull(!full)}
          >
            {full ? "Sair da tela cheia" : "Tela cheia"}
          </Button>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            {!model.topicId && (
              <SearchableSelect
                label="Filtrar cartões por disciplina"
                value={disciplineId}
                onChange={(event) => setDisciplineId(event.target.value)}
                disabled={saving || loading}
                sx={{ flex: 1 }}
              >
                <option value="">Todas as disciplinas</option>
                {disciplines.map((discipline) => (
                  <option key={discipline.id} value={discipline.id}>
                    {discipline.name}
                  </option>
                ))}
              </SearchableSelect>
            )}
            <Button
              variant="outlined"
              onClick={undo}
              disabled={!canUndo || saving || loading}
            >
              Desfazer última avaliação
            </Button>
          </Stack>
          <Typography variant="caption" color="text.secondary">
            Atalhos: Espaço revela · 1 Novamente · 2 Difícil · 3 Bom · 4 Fácil ·
            Z desfaz. Inativos durante a digitação.
          </Typography>
          <Stack
            direction="row"
            sx={{ gap: 1, flexWrap: "wrap", alignItems: "center" }}
          >
            <Chip label={`${dueCount} para revisar`} />
            <Chip label={`${reviewed} revisados nesta sessão`} />
            <Chip label={`${total} cartões`} />
            <Button onClick={refresh} disabled={saving || loading}>
              Atualizar fila
            </Button>
          </Stack>
          <Typography variant="body2" color="text.secondary">
            Crie cartões próprios ou revise os erros registrados. Tente lembrar
            a resposta antes de revelá-la. FSRS com retenção de 90% ajusta o
            próximo intervalo conforme sua avaliação.
          </Typography>
        </>
      )}
      {error && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" onClick={refresh} disabled={saving}>
              Atualizar
            </Button>
          }
        >
          {error}
        </Alert>
      )}
      {loading ? (
        <CircularProgress aria-label="Carregando cartões" />
      ) : card ? (
        <Paper
          variant="outlined"
          sx={{
            p: small ? 0 : { xs: 2, md: 4 },
            ...(small && { border: 0, boxShadow: "none!important" }),
          }}
        >
          <Typography variant="overline">
            {card.discipline} · {card.topic}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Fonte · {card.source}
          </Typography>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: small
                ? "minmax(0,1fr)"
                : {
                    xs: "minmax(0, 1fr)",
                    md: "repeat(2, minmax(0, 1fr))",
                  },
              gap: small ? 1.5 : 3,
              alignItems: "stretch",
            }}
          >
            <Paper
              component="section"
              aria-label="Pergunta do flashcard"
              variant="outlined"
              sx={{ p: small ? 1.5 : { xs: 2, md: 3 }, minWidth: 0 }}
            >
              <Typography variant="overline" color="text.secondary">
                Pergunta
              </Typography>
              <Typography
                component="h3"
                variant="h6"
                sx={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", mt: 1 }}
              >
                {card.question}
              </Typography>
              {card.questionImageId && (
                <ZoomableImage
                  id={card.questionImageId}
                  alt="Imagem da questão"
                  key={card.questionImageId}
                />
              )}
            </Paper>
            <Paper
              component="section"
              aria-label="Resposta do flashcard"
              variant="outlined"
              sx={{
                p: small ? 1.5 : { xs: 2, md: 3 },
                minWidth: 0,
                bgcolor: "action.hover",
                minHeight: small ? 0 : 240,
              }}
            >
              <Typography variant="overline" color="primary">
                Resposta
              </Typography>
              {revealed ? (
                <>
                  <Typography
                    sx={{
                      whiteSpace: "pre-wrap",
                      overflowWrap: "anywhere",
                      mt: 1,
                    }}
                  >
                    {card.answer}
                  </Typography>
                  {card.answerImageId && (
                    <ZoomableImage
                      id={card.answerImageId}
                      alt="Imagem da resposta"
                      key={card.answerImageId}
                    />
                  )}
                </>
              ) : (
                <Stack spacing={2} sx={{ alignItems: "flex-start", mt: 3 }}>
                  <Typography variant="body2" color="text.secondary">
                    Tente lembrar antes de revelar. A pergunta continuará
                    visível durante a revisão.
                  </Typography>
                  <Button
                    variant="contained"
                    disabled={saving}
                    onClick={() => setRevealed(true)}
                  >
                    Mostrar resposta
                  </Button>
                </Stack>
              )}
            </Paper>
          </Box>
          {revealed && (
            <>
              <Typography variant="body2" sx={{ mt: 3, mb: 1 }}>
                Quanto você lembrou?
              </Typography>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "repeat(2, minmax(0, 1fr))",
                    sm: small
                      ? "repeat(2,minmax(0,1fr))"
                      : "repeat(4, minmax(0, 1fr))",
                  },
                  gap: 1,
                }}
              >
                {ratings.map((rating, index) => (
                  <Button
                    key={rating.value}
                    aria-label={rating.label}
                    variant="outlined"
                    color={rating.color}
                    disabled={saving || loading}
                    onClick={() => answer(rating.value)}
                    sx={{ flex: 1, flexDirection: "column", py: 1.5 }}
                  >
                    {index + 1} · {rating.label}
                    <Typography component="span" variant="caption">
                      {intervalLabel(card, rating.value, loadedAt)}
                    </Typography>
                  </Button>
                ))}
              </Box>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: "block", mt: 1 }}
              >
                {{
                  NEW: "Cartão novo",
                  LEARNING: "Aprendizado",
                  RELEARNING: "Reaprendizado",
                  REVIEW: "Revisão",
                }[card.stage] || "FSRS"}{" "}
                · Intervalos estimados a partir da resposta. Use “Novamente” se
                não lembrou e “Difícil” se lembrou com esforço.{" "}
                {(card.stage === "NEW" || card.stage === "LEARNING") &&
                  "“Fácil” pula as etapas em minutos e passa direto à revisão em dias."}
              </Typography>
            </>
          )}
        </Paper>
      ) : (
        <Alert severity="success">
          {total
            ? `Revisões em dia. Próximo cartão em ${nextDue.toLocaleString("pt-BR")}.`
            : "Crie seu primeiro flashcard ou registre um erro no caderno para começar."}
        </Alert>
      )}
    </Stack>
  );
  return full ? (
    <Dialog
      fullScreen
      open
      onClose={() => setFull(false)}
      aria-label="Revisar flashcards"
      slotProps={{ paper: { "data-flashcard-deck": "true" } }}
    >
      <DialogContent sx={{ p: { xs: 1.5, md: 4 } }}>{deck}</DialogContent>
    </Dialog>
  ) : (
    deck
  );
}
