import { useState } from "react";
import { Button, Stack, TextField, Typography } from "@mui/material";
import { fmtTimer } from "../../utils/utils.js";
import { splitSeconds } from "../../utils/studyTime.js";

export default function QuestionResults({ timer, working }) {
  const { clock, topics, seconds, save } = timer;
  const [draft, setDraft] = useState(() =>
    clock.topicIds.map((topicId) => {
      const count = clock.questionCounts[topicId];
      const total = count ? count.correct + count.wrong : 0;
      return {
        topicId,
        total: total ? String(total) : "",
        correct: total ? String(count.correct) : "",
        notes: "",
      };
    }),
  );
  const rows = draft.filter(
    (row) => row.total || row.correct || row.notes.trim(),
  );
  const durations = splitSeconds(seconds, rows.length);
  const enough = seconds >= rows.length;
  const update = (index, key) => (event) => {
    const value = event.target.value;
    setDraft((current) =>
      current.map((row, i) => (i === index ? { ...row, [key]: value } : row)),
    );
  };
  return (
    <form
      onSubmit={(event) =>
        save(
          event,
          rows.map((row) => ({
            ...row,
            total: Number(row.total),
            correct: Number(row.correct),
          })),
        )
      }
    >
      <Stack spacing={1.5}>
        <Typography variant="body2" color="text.secondary">
          Confira os resultados de cada assunto. O tempo será dividido
          igualmente entre os preenchidos. Deixe em branco os que não estudou.
        </Typography>
        {draft.map((row, i) => {
          const item = topics.find((t) => t.id === row.topicId);
          const index = rows.indexOf(row);
          const required = index >= 0;
          return (
            <Stack
              key={row.topicId}
              spacing={1.5}
              role="group"
              aria-label={item?.title}
              sx={{
                p: 1.5,
                border: 1,
                borderColor: "divider",
                borderRadius: 2,
              }}
            >
              <Stack
                direction="row"
                sx={{ justifyContent: "space-between", gap: 1 }}
              >
                <Typography
                  variant="subtitle2"
                  sx={{ overflowWrap: "anywhere" }}
                >
                  {item?.title || "Assunto indisponível"}
                </Typography>
                {required && enough && (
                  <Typography variant="subtitle2" color="primary">
                    {fmtTimer(durations[index])}
                  </Typography>
                )}
              </Stack>
              <Stack direction="row" spacing={1}>
                <TextField
                  size="small"
                  label="Resolvidas"
                  type="number"
                  required={required}
                  value={row.total}
                  onChange={update(i, "total")}
                  fullWidth
                  slotProps={{ htmlInput: { min: 1, max: 100000 } }}
                />
                <TextField
                  size="small"
                  label="Acertos"
                  type="number"
                  required={required}
                  value={row.correct}
                  onChange={update(i, "correct")}
                  fullWidth
                  slotProps={{ htmlInput: { min: 0, max: Number(row.total) } }}
                />
              </Stack>
              <TextField
                size="small"
                label="Observação"
                value={row.notes}
                onChange={update(i, "notes")}
                slotProps={{ htmlInput: { maxLength: 400 } }}
              />
            </Stack>
          );
        })}
        {!enough && (
          <Typography color="error" variant="body2">
            Reserve pelo menos um segundo por assunto.
          </Typography>
        )}
        <Button
          type="submit"
          variant="contained"
          disabled={working || timer.saving || !rows.length || !enough}
        >
          Salvar sessão
        </Button>
      </Stack>
    </form>
  );
}
