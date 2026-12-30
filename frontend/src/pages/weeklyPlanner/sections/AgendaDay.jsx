import { studyDay } from "../../../shared/utils/adaptivePlan.js";
import {
  Button,
  Paper,
  Stack,
  Checkbox,
  Typography,
  Chip,
} from "@mui/material";
import { AgendaCard } from "../components/AgendaCard.jsx";
import {
  itemProgress,
  isAgendaCompleted,
  unplannedStudies,
} from "../../../shared/utils/plannerMetrics.js";
import { fmtHours } from "../../../shared/utils/utils.js";

export function AgendaDay({
  day,
  data,
  items,
  reviews,
  finishedReviews,
  working,
  dates,
  onComplete,
  onEdit,
  navigate,
  onMove,
  onReview,
  onStudyReview,
  showRecorded = true,
  search = "",
}) {
  return (
    <Stack spacing={1.25}>
      {items.map((item) => (
        <AgendaCard
          today={studyDay(data)}
          key={item.id}
          item={item}
          progress={itemProgress(data, item)}
          completed={isAgendaCompleted(data, item)}
          working={working}
          dates={dates}
          onComplete={onComplete}
          onEdit={onEdit}
          navigate={navigate}
          data={data}
          onMove={onMove}
        />
      ))}
      {reviews.map((review) => (
        <Paper
          key={`review-${review.id}`}
          component="article"
          aria-label={`Revisão de ${review.topic.title}`}
          variant="outlined"
          className="agenda-review"
        >
          <Stack direction="row" sx={{ alignItems: "center", gap: 0.5 }}>
            <Checkbox
              size="small"
              sx={{ p: 0.5, ml: -0.5 }}
              checked={false}
              disabled={working}
              onChange={() => onReview(review)}
              slotProps={{
                input: {
                  "aria-label": `Concluir revisão de ${review.topic.title}`,
                },
              }}
            />
            <Typography
              variant="caption"
              color="primary"
              fontWeight={650}
              title="Revisão espaçada"
            >
              Revisão
            </Typography>
          </Stack>
          <Typography
            component="h3"
            variant="subtitle2"
            sx={{ minWidth: 0, overflowWrap: "anywhere", lineHeight: 1.4 }}
          >
            {review.topic.title}
          </Typography>
          {onStudyReview && (
            <Button
              size="small"
              variant="outlined"
              aria-label={`Estudar ${review.topic.title}`}
              onClick={() => onStudyReview(review)}
            >
              Estudar
            </Button>
          )}
        </Paper>
      ))}
      {showRecorded &&
        unplannedStudies(data, day)
          .filter((item) =>
            item.topic.title
              .toLocaleLowerCase("pt-BR")
              .includes(search.trim().toLocaleLowerCase("pt-BR")),
          )
          .map((item) => (
            <Paper
              key={item.key}
              variant="outlined"
              sx={{
                p: 1,
                bgcolor: "action.hover",
                borderLeft: "3px solid",
                borderLeftColor: "primary.main",
              }}
            >
              <Chip
                size="small"
                color="primary"
                variant="outlined"
                label="Registrado"
                sx={{ fontSize: 11 }}
              />
              <Typography
                variant="body2"
                sx={{ mt: 1, overflowWrap: "anywhere" }}
              >
                {item.topic.title}
              </Typography>
              <Typography variant="caption">
                {item.kind === "QUESTIONS" ? "Questões" : "Teoria"} ·{" "}
                {fmtHours(item.seconds)}
              </Typography>
            </Paper>
          ))}
      {finishedReviews.length > 0 && (
        <Typography variant="caption" color="text.secondary">
          {finishedReviews.length} revisões concluídas
        </Typography>
      )}
    </Stack>
  );
}
