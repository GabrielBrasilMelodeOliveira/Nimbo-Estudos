import { useState } from "react";
import { Alert, Button, Chip, Stack, Typography } from "@mui/material";
import { ListPlus, Pencil } from "lucide-react";
import { Modal } from "../../../shared/components/UI.jsx";
import StudyTopics from "../../../shared/components/focus/StudyTopics.jsx";

export default function SessionTopics({
  topic,
  topics,
  ids,
  counts,
  questions,
  busy,
  pick,
  apply,
}) {
  const [draft, setDraft] = useState(null);
  const selected = ids
    .map((id) => topics.find((t) => t.id === id))
    .filter(Boolean);
  const multiple = ids.length > 1;
  const blocked =
    draft &&
    ids.some(
      (id) =>
        !draft.includes(id) && (counts?.[id]?.correct || counts?.[id]?.wrong),
    );
  return (
    <Stack
      direction="row"
      sx={{
        gap: 0.75,
        flexWrap: "wrap",
        alignItems: "center",
        minWidth: 0,
        ...(multiple && { width: "100%" }),
      }}
    >
      {multiple &&
        selected.map((item) => {
          const active = topic.id === item.id;
          const count = counts?.[item.id];
          return (
            <Chip
              key={item.id}
              clickable
              color={active ? "primary" : "default"}
              variant={active ? "filled" : "outlined"}
              aria-pressed={active}
              title={item.title}
              label={
                item.title +
                (count ? " · " + (count.correct + count.wrong) : "")
              }
              onClick={() => pick(item)}
              sx={{ maxWidth: "100%" }}
            />
          );
        })}
      <Button
        size="small"
        onClick={() => setDraft(ids)}
        disabled={busy}
        startIcon={multiple ? <Pencil size={15} /> : <ListPlus size={17} />}
      >
        {multiple ? "Editar assuntos" : "Adicionar assuntos"}
      </Button>
      {multiple && (
        <Typography variant="caption" color="text.secondary">
          {questions
            ? "Alterne entre os assuntos para contar os acertos e erros de cada um."
            : "O tempo será dividido igualmente entre os assuntos."}
        </Typography>
      )}
      {draft && (
        <Modal
          title="Assuntos da sessão"
          subtitle={topic.discipline.name}
          onClose={() => setDraft(null)}
        >
          <Stack spacing={2} sx={{ pt: 1 }}>
            <StudyTopics
              topics={topics}
              ids={draft}
              onChange={setDraft}
              disabled={busy}
              label="Assuntos selecionados"
              placeholder="Buscar assunto"
              hint={
                questions
                  ? "Cada assunto tem seu contador. O tempo será dividido entre os assuntos com questões registradas."
                  : "O tempo será dividido igualmente entre os assuntos."
              }
            />
            {blocked && (
              <Alert severity="warning">
                Para remover um assunto com questões contadas, zere a contagem
                dele primeiro.
              </Alert>
            )}
            <Stack direction="row" sx={{ justifyContent: "flex-end", gap: 1 }}>
              <Button onClick={() => setDraft(null)}>Cancelar</Button>
              <Button
                variant="contained"
                disabled={
                  busy ||
                  blocked ||
                  !draft.length ||
                  draft.some((id) => !topics.some((t) => t.id === id))
                }
                onClick={() => {
                  apply(draft);
                  setDraft(null);
                }}
              >
                Aplicar seleção
              </Button>
            </Stack>
          </Stack>
        </Modal>
      )}
    </Stack>
  );
}
