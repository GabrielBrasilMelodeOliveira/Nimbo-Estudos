import { useMemo } from "react";
import { Clock3, ListChecks } from "lucide-react";
import SummaryPeriodFilter from "../../../shared/components/history/SummaryPeriodFilter.jsx";
import { studyDay } from "../../../shared/utils/adaptivePlan.js";
import {
  isWithinHistoryRange,
  summaryDateRange,
} from "../../../shared/utils/historyPeriod.js";
import {
  buildTopicMetrics,
  fmtNumber,
} from "../../../shared/utils/editalMetrics.js";
import {
  fmtHours,
  fmtPercent,
  fmtTimer,
  percentage,
} from "../../../shared/utils/utils.js";

export default function SessionMetrics({ data, ids, period, onPeriodChange }) {
  const today = studyDay(data);
  // O tempo de questões já está nas sessões. Use a mesma fonte do edital.
  const metrics = useMemo(() => {
    const range = summaryDateRange(period, today);
    return buildTopicMetrics({
      topics: data.topics,
      questions: (data.questions || []).filter((q) =>
        isWithinHistoryRange(q.date, range),
      ),
      "study-sessions": (data["study-sessions"] || []).filter((s) =>
        isWithinHistoryRange(s.studyDate, range),
      ),
    });
  }, [data, period, today]);
  const selected = new Set(ids.map(Number));
  let seconds = 0,
    total = 0,
    correct = 0;
  for (const id of selected) {
    const row = metrics.get(id);
    if (!row) continue;
    seconds += row.seconds;
    total += row.total;
    correct += row.correct;
  }
  const wrong = total - correct;
  return (
    <div
      className="session-metrics"
      role="group"
      aria-label="Histórico dos assuntos selecionados"
    >
      <SummaryPeriodFilter period={period} onChange={onPeriodChange} />
      <div className="session-metric">
        <span>
          <Clock3 size={16} aria-hidden />
          Tempo estudado
        </span>
        <strong title={fmtTimer(seconds)}>{fmtHours(seconds)}</strong>
        <span>
          {selected.size === 1
            ? "Neste assunto"
            : `Em ${selected.size} assuntos`}
        </span>
      </div>
      <div className="session-metric">
        <span>
          <ListChecks size={17} aria-hidden />
          Questões resolvidas
        </span>
        <strong>
          {fmtNumber(total)}
          {total > 0 && (
            <small aria-label="Aproveitamento">
              {fmtPercent(percentage(correct, total))}
            </small>
          )}
        </strong>
        <span className="session-results">
          <span>
            {fmtNumber(correct)} {correct === 1 ? "acerto" : "acertos"}
          </span>
          <span>
            {fmtNumber(wrong)} {wrong === 1 ? "erro" : "erros"}
          </span>
        </span>
      </div>
    </div>
  );
}
