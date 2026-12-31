import { useState } from "react";
import { Stack, Typography } from "@mui/material";
import { BookOpenText, Clock3, Repeat2, Target } from "lucide-react";
import SummaryPeriodFilter from "../../../shared/components/history/SummaryPeriodFilter.jsx";
import MetricStrip from "../../../shared/components/MetricStrip.jsx";
import {
  summaryDateRange,
  isWithinHistoryRange,
} from "../../../shared/utils/historyPeriod.js";
import {
  dateBR,
  fmtHours,
  fmtPercent,
  percentage,
} from "../../../shared/utils/utils.js";
import { fmtNumber } from "../../../shared/utils/editalMetrics.js";

function summarize(data, range) {
  const includes = (day) => day && isWithinHistoryRange(day, range);
  const subjects = new Set();
  const countTopic = (topic) => {
    if (topic?.id != null) subjects.add(topic.id);
  };
  let total = 0,
    correct = 0,
    seconds = 0,
    sessions = 0,
    reviews = 0;
  for (const topic of data.topics || []) {
    if (includes(topic.theoryCompletedAt)) countTopic(topic);
  }
  for (const row of data["study-sessions"] || []) {
    if (!includes(row.studyDate)) continue;
    countTopic(row.topic);
    sessions++;
    seconds += row.durationSeconds;
  }
  for (const row of data.questions || []) {
    if (!includes(row.date)) continue;
    countTopic(row.topic);
    total += row.total;
    correct += row.correct;
  }
  for (const row of data.reviews || []) {
    if (row.cancelledAt || !includes(row.completedAt)) continue;
    countTopic(row.topic);
    reviews++;
  }
  return { topics: subjects.size, total, correct, sessions, seconds, reviews };
}

export default function PeriodMetrics({ data, today, pending, navigate }) {
  const [period, setPeriod] = useState("day");
  const range = summaryDateRange(period, today);
  const { topics, total, correct, sessions, seconds, reviews } = summarize(
    data,
    range,
  );
  return (
    <Stack spacing={1}>
      <Stack
        direction="row"
        sx={{
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1,
          flexWrap: "wrap",
        }}
      >
        <Typography variant="body2" color="text.secondary">
          Resumo ·{" "}
          {period === "all"
            ? "Histórico até " + dateBR(today)
            : range.from === range.to
              ? dateBR(today)
              : dateBR(range.from) + " a " + dateBR(range.to)}
        </Typography>
        <SummaryPeriodFilter period={period} onChange={setPeriod} />
      </Stack>
      <MetricStrip
        label="Resumo dos seus estudos"
        items={[
          {
            icon: BookOpenText,
            label: "Assuntos estudados",
            value: fmtNumber(topics),
            detail: `${Math.round(data.dashboard?.progressPercentage || 0)}% do edital concluído`,
            onClick: () => navigate("edital"),
          },
          {
            icon: Target,
            tone: "mint",
            label: "Acertos",
            value: total ? fmtPercent(percentage(correct, total)) : "—",
            detail: total === 1 ? "1 questão" : `${fmtNumber(total)} questões`,
            onClick: () => navigate("questions"),
          },
          {
            icon: Clock3,
            tone: "violet",
            label: "Tempo estudado",
            value: fmtHours(seconds),
            detail:
              sessions === 1 ? "1 sessão" : `${fmtNumber(sessions)} sessões`,
            onClick: () => navigate("cycle"),
          },
          {
            icon: Repeat2,
            tone: "amber",
            label: "Revisões concluídas",
            value: fmtNumber(reviews),
            detail: pending
              ? `${fmtNumber(pending)} a fazer até hoje`
              : "Tudo em dia",
            onClick: () => navigate("reviews"),
          },
        ]}
      />
    </Stack>
  );
}
