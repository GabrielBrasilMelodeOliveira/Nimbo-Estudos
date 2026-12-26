import { designColors } from "../../../shared/theme/designColors.js";
import { useState } from "react";
import {
  Box,
  Paper,
  Stack,
  Typography,
  IconButton,
  Button,
  Chip,
  Tabs,
  Tab,
  useMediaQuery,
} from "@mui/material";
import { Plus } from "lucide-react";
import { TODAY, dateBR } from "../../../shared/utils/utils.js";
import { parseDate } from "../../../shared/utils/plannerMetrics.js";
import { WD } from "../utils/pageDefinitions.jsx";

export function WeekBoard({
  today = TODAY(),
  dates,
  working,
  itemsForDay,
  renderDay,
  renderPlan,
  onDrop,
  onAdd,
}) {
  const [dragOverDay, setDragOverDay] = useState(null);
  const compact = useMediaQuery("(max-width:1199px)");
  const [selectedDay, setSelectedDay] = useState(today);
  const visibleDay = dates.includes(selectedDay)
    ? selectedDay
    : dates.includes(today)
      ? today
      : dates[0];
  const visibleDates = compact
    ? dates.filter((day) => day === visibleDay)
    : dates;
  return (
    <Box sx={{ minWidth: 0, pb: 1 }} role="region" aria-label="Quadro semanal">
      {compact && (
        <>
          <Tabs
            value={visibleDay || false}
            onChange={(_, day) => setSelectedDay(day)}
            aria-label="Dia da semana"
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
            sx={{ borderBottom: "1px solid", borderColor: "divider" }}
          >
            {dates.map((day, index) => (
              <Tab
                key={day}
                value={day}
                id={`agenda-tab-${day}`}
                aria-controls={`agenda-day-${day}`}
                aria-label={`${WD[index]} ${dateBR(day)} · ${itemsForDay(day).length} atividades`}
                label={`${WD[index]} ${parseDate(day).getDate()} (${itemsForDay(day).length})`}
                sx={{ minWidth: 80, minHeight: 48, px: 1 }}
              />
            ))}
          </Tabs>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: "block", px: 1.5, pt: 1 }}
          >
            Escolha um dia. Para reagendar uma atividade, use o botão Mover no
            card.
          </Typography>
        </>
      )}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: compact
            ? "minmax(0, 1fr)"
            : "repeat(7, minmax(0, 1fr))",
          gap: 1,
          p: 1.5,
        }}
      >
        {visibleDates.map((day) => (
          <Paper
            component="section"
            variant="outlined"
            key={day}
            data-agenda-day={day}
            id={`agenda-day-${day}`}
            role={compact ? "tabpanel" : undefined}
            aria-labelledby={compact ? `agenda-tab-${day}` : undefined}
            onDragOver={(event) => {
              if (
                !working &&
                event.dataTransfer.types.includes("application/x-nimbo-agenda")
              ) {
                event.preventDefault();
                event.dataTransfer.dropEffect = "move";
                setDragOverDay(day);
              }
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget))
                setDragOverDay(null);
            }}
            onDrop={(event) => {
              event.preventDefault();
              setDragOverDay(null);
              const id = event.dataTransfer.getData(
                "application/x-nimbo-agenda",
              );
              if (id && !working) onDrop(id, day);
            }}
            sx={{
              p: 1,
              minHeight: compact ? undefined : 280,
              minWidth: 0,
              bgcolor:
                dragOverDay === day
                  ? "action.selected"
                  : day === today
                    ? designColors.selected
                    : designColors.background,
              borderColor: dragOverDay === day ? "primary.main" : "divider",
            }}
          >
            <Stack
              direction="row"
              sx={{ alignItems: "center", gap: 1, mb: 1.5 }}
            >
              <Typography variant="subtitle2">
                {WD[dates.indexOf(day)]} {parseDate(day).getDate()}
              </Typography>
              <Chip label={itemsForDay(day).length} size="small" />
              <IconButton
                sx={{ ml: "auto" }}
                disabled={working}
                aria-label={`Adicionar atividade em ${dateBR(day)}`}
                onClick={() => onAdd(day, true)}
              >
                <Plus size={18} />
              </IconButton>
            </Stack>
            {renderPlan?.(day)}
            {renderDay(day)}
            {!itemsForDay(day).length && (
              <Button
                fullWidth
                size="small"
                disabled={working}
                sx={{ mt: 1 }}
                onClick={() => onAdd(day, true)}
              >
                Planejar atividade
              </Button>
            )}
          </Paper>
        ))}
      </Box>
    </Box>
  );
}
