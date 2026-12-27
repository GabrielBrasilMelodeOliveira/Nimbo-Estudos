import { useState } from "react";
import { Button, Stack, Box, Typography, Divider } from "@mui/material";
import { activeReview } from "../../../shared/utils/revisionLevels.js";
import { studyDay } from "../../../shared/utils/adaptivePlan.js";
import {
  fmtHours,
  fmtPercent,
  percentage,
  dateBR,
} from "../../../shared/utils/utils.js";
import AssimilationPicker from "../../../shared/components/AssimilationPicker.jsx";

export default function HistoryPanel({ data, topic, action, working }) {
  const [limit, setLimit] = useState(10);
  const [selected, setSelected] = useState(null);
  const today = studyDay(data);
  const dates = new Map();
  const entry = (day) => {
    if (!dates.has(day))
      dates.set(day, {
        day,
        seconds: 0,
        total: 0,
        correct: 0,
        reviewed: false,
        notes: [],
      });
    return dates.get(day);
  };
  const matches = (item) => item.topic?.id === topic.id;
  let seconds = 0,
    total = 0,
    correct = 0;
  for (const s of (data["study-sessions"] || []).filter(matches)) {
    entry(s.studyDate).seconds += s.durationSeconds;
    seconds += s.durationSeconds;
  }
  for (const q of (data.questions || []).filter(matches)) {
    const record = entry(q.date);
    record.total += q.total;
    record.correct += q.correct;
    if (q.notes) record.notes.push(q.notes);
    total += q.total;
    correct += q.correct;
  }
  const reviews = (data.reviews || []).filter(matches);
  for (const review of reviews)
    if (review.completedAt) entry(review.completedAt).reviewed = true;
  const next = reviews
    .filter(activeReview)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
  const rows = [...dates.values()].sort((a, b) => b.day.localeCompare(a.day));
  return (
    <Stack spacing={2}>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(3,minmax(0,1fr))",
          p: 1.5,
          gap: 1,
          bgcolor: "action.hover",
          borderRadius: 2,
        }}
      >
        {[
          ["Tempo", fmtHours(seconds)],
          ["Questões", total],
          ["Acertos", total ? fmtPercent(percentage(correct, total)) : "—"],
        ].map(([label, value]) => (
          <Box key={label}>
            <Typography variant="caption" color="text.secondary">
              {label}
            </Typography>
            <Typography fontWeight={750}>{value}</Typography>
          </Box>
        ))}
      </Box>
      {next && (
        <Stack
          direction="row"
          sx={{
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
            flexWrap: "wrap",
          }}
        >
          <Typography variant="body2">
            {next.dueDate < today ? "Revisão atrasada" : "Próxima revisão"} ·{" "}
            {dateBR(next.dueDate)}
          </Typography>
          {next.dueDate <= today && (
            <Button
              variant="outlined"
              size="small"
              onClick={() => setSelected(next)}
            >
              Concluir revisão
            </Button>
          )}
        </Stack>
      )}
      <Typography fontWeight={700}>Atividade por dia</Typography>
      {!rows.length && (
        <Typography color="text.secondary" variant="body2">
          Ao registrar uma sessão ou questões, seus resultados aparecerão aqui.
        </Typography>
      )}
      {rows.slice(0, limit).map((r) => (
        <Box key={r.day}>
          <Typography fontWeight={650} variant="body2">
            {r.day === today ? "Hoje" : dateBR(r.day)}
          </Typography>
          <Typography variant="body2" sx={{ my: 0.6 }}>
            {[
              r.seconds > 0 && fmtHours(r.seconds),
              r.total > 0 &&
                r.correct +
                  " de " +
                  r.total +
                  " acertos (" +
                  fmtPercent(percentage(r.correct, r.total)) +
                  ")",
              r.reviewed && "Revisão concluída",
            ]
              .filter(Boolean)
              .join(" · ")}
          </Typography>
          {r.notes.map((n, i) => (
            <Typography key={i} variant="body2" color="text.secondary">
              {n}
            </Typography>
          ))}
          <Divider sx={{ mt: 1 }} />
        </Box>
      ))}
      {rows.length > limit && (
        <Button onClick={() => setLimit(limit + 10)}>Ver mais dias</Button>
      )}
      {selected && (
        <AssimilationPicker
          title="Como foi a revisão?"
          subject={topic.title}
          working={working}
          onClose={() => setSelected(null)}
          submitLabel="Concluir e reagendar"
          onConfirm={(level) =>
            action(
              "reviews/" + selected.id + "/complete",
              "PATCH",
              { level },
              "Revisão concluída e próxima data agendada.",
            )
          }
        />
      )}
    </Stack>
  );
}
