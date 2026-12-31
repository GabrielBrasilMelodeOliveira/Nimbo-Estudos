import { intervalLabel } from "../utils/intervalLabel.js";
import { useLayoutEffect, useRef, useState } from "react";
import { cardIdentity } from "../utils/cardIdentity.js";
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
  const deckRef = useRef(null);
  const identity = cardIdentity(card);
  const previous = useRef(identity);
  useLayoutEffect(() => {
    const root = deckRef.current;
    if (!root) return;
    // Botões removidos ou desativados deixam o foco no body até o próximo
    // ciclo de foco do Dialog. Mantenha o Esc disponível durante a troca.
    const focus = document.activeElement;
    if (
      full &&
      (focus === document.body || (root.contains(focus) && focus.disabled))
    ) {
      root.focus({ preventScroll: true });
    }
    if (previous.current && previous.current !== identity) {
      const container = root.closest(
        '[role="tabpanel"], .MuiDialogContent-root, main',
      );
      if (
        root.getBoundingClientRect().top <
        (container?.getBoundingClientRect().top ?? 0)
      ) {
        root.scrollIntoView?.({ block: "start", inline: "nearest" });
      }
    }
    previous.current = identity;
  }, [identity, full, saving, loading, revealed]);
  const deck = (
    <Stack
      spacing={2}
      ref={deckRef}
      tabIndex={full ? -1 : undefined}
      sx={{ outline: "none" }}
    >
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
        <Stack
          direction="row"
          sx={{ gap: 1, flexWrap: "wrap", alignItems: "center" }}
        >
          {!model.topicId && (
            <SearchableSelect
              label="Filtrar cartões por disciplina"
              value={disciplineId}
              onChange={(event) => setDisciplineId(event.target.value)}
              disabled={saving || loading}
              sx={{ flex: "1 1 220px", maxWidth: { sm: 360 } }}
            >
              <option value="">Todas as disciplinas</option>
              {disciplines.map((discipline) => (
                <option key={discipline.id} value={discipline.id}>
                  {discipline.name}
                </option>
              ))}
            </SearchableSelect>
          )}
          <Chip size="small" label={`${dueCount} para revisar`} />
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ mr: "auto" }}
          >
            {reviewed} revisados nesta sessão
          </Typography>
          <Button size="small" onClick={refresh} disabled={saving || loading}>
            Atualizar fila
          </Button>
          <Button
            size="small"
            onClick={undo}
            disabled={!canUndo || saving || loading}
            aria-label="Desfazer última avaliação"
          >
            Desfazer
          </Button>
          <Button
            variant="outlined"
            size="small"
            startIcon={full ? <Minimize size={17} /> : <Maximize size={17} />}
            onClick={() => setFull(!full)}
          >
            {full ? "Sair da tela cheia" : "Tela cheia"}
          </Button>
        </Stack>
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
            p: small ? 0 : { xs: 1.5, md: 2.5 },
            ...(small && { border: 0, boxShadow: "none!important" }),
          }}
        >
          <Typography variant="overline">
            {card.discipline} · {card.topic}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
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
              gap: small ? 1.5 : 2,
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
                minHeight: small ? 0 : { xs: 0, md: full ? 330 : 200 },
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
                    Tente lembrar antes de revelar.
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
      {!small && (
        <details className="study-help">
          <summary>Atalhos e revisão espaçada</summary>
          <p>
            Espaço revela a resposta. Use 1, 2, 3 e 4 para avaliar e Z para
            desfazer. Os atalhos ficam inativos durante a digitação.
          </p>
          <p>
            O Nimbo reúne seus cartões e os erros vinculados. O algoritmo FSRS
            ajusta o intervalo para uma retenção de 90%.
          </p>
        </details>
      )}
    </Stack>
  );
  return full ? (
    <Dialog
      fullScreen
      open
      onClose={() => setFull(false)}
      slotProps={{
        paper: {
          "data-flashcard-deck": "true",
          "aria-label": "Revisar flashcards",
        },
      }}
    >
      <DialogContent sx={{ p: { xs: 1.5, md: 4 } }}>{deck}</DialogContent>
    </Dialog>
  ) : (
    deck
  );
}
