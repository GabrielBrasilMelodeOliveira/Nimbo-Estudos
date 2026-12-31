import { ToggleButton, ToggleButtonGroup } from "@mui/material";

export default function SummaryPeriodFilter({ period, onChange }) {
  return (
    <ToggleButtonGroup
      exclusive
      size="small"
      color="primary"
      value={period}
      aria-label="Período do resumo"
      onChange={(_, next) => next && onChange(next)}
      sx={{
        bgcolor: "background.paper",
        "& button": {
          px: { xs: 0.5, sm: 1.5 },
          py: 0.5,
          flex: "1 0 auto",
          color: "text.secondary",
        },
        "& button.Mui-selected, & button.Mui-selected:hover": {
          bgcolor: "primary.main",
          color: "primary.contrastText",
        },
      }}
    >
      <ToggleButton value="day">Hoje</ToggleButton>
      <ToggleButton value="week">7 dias</ToggleButton>
      <ToggleButton value="month">30 dias</ToggleButton>
      <ToggleButton value="all">Todo o período</ToggleButton>
    </ToggleButtonGroup>
  );
}
