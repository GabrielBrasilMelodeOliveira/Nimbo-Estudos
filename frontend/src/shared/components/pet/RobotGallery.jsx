import { useState } from "react";
import {
  Box,
  ButtonBase,
  Link,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  BookOpen,
  Check,
  Moon,
  Pizza,
  Sparkles,
  UserRound,
} from "lucide-react";
import { PetArt } from "./PetArt.jsx";
import { isRobot, speciesInfo } from "./companionVisuals.js";

const activities = [
  ["IDLE", "Em espera", UserRound],
  ["TRAINING", "Treinar", BookOpen],
  ["EATING", "Comer", Pizza],
  ["SLEEPING", "Dormir", Moon],
  ["CELEBRATING", "Comemorar", Sparkles],
];

export function RobotCredit() {
  return (
    <Typography variant="caption" color="text.secondary">
      Robôs inspirados na pixel art de{" "}
      <Link
        href="https://www.deviantart.com/megared225/art/32-Bit-Style-Sprites-Attept-628432662"
        target="_blank"
        rel="noopener noreferrer"
      >
        MegaRed225
      </Link>
    </Typography>
  );
}

export default function RobotGallery({ ids, selected, onSelect, pet }) {
  const [activity, setActivity] = useState("IDLE");
  const info = speciesInfo(selected);
  return (
    <Box sx={{ containerType: "inline-size" }}>
      <Box
        sx={{
          display: "grid",
          gap: 2,
          gridTemplateColumns: "minmax(230px, 1fr) minmax(0, 2fr)",
          "@container (max-width: 700px)": {
            gridTemplateColumns: "minmax(0,1fr)",
            gap: 1.5,
          },
        }}
      >
        <Stack
          spacing={1}
          sx={{
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#0a2533",
            color: "#fff",
            p: 2,
            borderRadius: 3,
            position: "relative",
            overflow: "hidden",
            backgroundImage: `radial-gradient(ellipse at 50% 40%, ${info.color}4d, transparent 67%), linear-gradient(#b2fff808 1px,transparent 1px), linear-gradient(90deg,#b2fff808 1px,transparent 1px)`,
            backgroundSize: "cover, 22px 22px, 22px 22px",
            "@container (max-width: 700px)": {
              p: 1.5,
              display: "grid",
              gridTemplateColumns: "minmax(90px,1fr) minmax(0,1.6fr)",
              textAlign: "center",
              columnGap: 1,
            },
            "& .nimbo-art": {
              width: "min(100%, 246px)",
              height: 236,
              gridRow: "1 / 4",
              "@container (max-width: 700px)": { height: 120 },
            },
          }}
        >
          <PetArt
            key={selected}
            species={selected}
            stage={pet?.stage}
            activity={activity}
            appearance={pet?.appearance}
          />
          <Typography
            variant="overline"
            sx={{
              fontSize: 11,
              color: "#bbedec",
              letterSpacing: 1.6,
              lineHeight: 1.4,
            }}
          >
            {info.number ? `ROBÔ  /  ${info.number}` : "CORUJA"}
          </Typography>
          <Box sx={{ textAlign: "center" }} aria-live="polite">
            <Typography
              variant="h6"
              component="div"
              sx={{ fontWeight: 800, lineHeight: 1.2 }}
            >
              {info.name}
            </Typography>
            <Typography variant="caption" sx={{ color: "#d5eef4" }}>
              {isRobot(selected) ? info.type : "Com seus acessórios"}
            </Typography>
          </Box>
          <ToggleButtonGroup
            exclusive
            value={activity}
            size="small"
            aria-label="Prévia de atividade"
            onChange={(_, next) => next && setActivity(next)}
            sx={{
              justifySelf: "center",
              "& .MuiToggleButton-root": {
                color: "#e4f8ff",
                borderColor: "#ffffff40",
                p: "clamp(5px, 1.2cqw, 10px)",
                "&.Mui-selected, &.Mui-selected:hover": {
                  color: "#062936",
                  bgcolor: "#9bf1da",
                },
                "&:hover": { bgcolor: "#ffffff29" },
              },
            }}
          >
            {activities.map(([key, label, Icon]) => (
              <ToggleButton
                key={key}
                value={key}
                aria-label={`Prévia: ${label}`}
              >
                <Tooltip title={label}>
                  <Icon size={16} />
                </Tooltip>
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Stack>
        <Stack spacing={1} sx={{ justifyContent: "center" }}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(4,minmax(0,1fr))",
              gap: 1,
              "@container (max-width: 420px)": {
                gridTemplateColumns: "repeat(3,minmax(0,1fr))",
                gap: 0.75,
              },
            }}
          >
            {ids.map((id) => {
              const model = speciesInfo(id);
              const current = id === selected;
              return (
                <ButtonBase
                  key={id}
                  type="button"
                  onClick={() => onSelect(id)}
                  aria-pressed={current}
                  aria-label={model.name}
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 0.5,
                    py: 1,
                    borderRadius: 1.5,
                    backgroundImage: `radial-gradient(ellipse at 50% 37%, ${model.color}30, transparent 72%)`,
                    border: "1px solid",
                    borderColor: current ? "primary.main" : "divider",
                    backgroundColor: current
                      ? "action.selected"
                      : "background.paper",
                    boxShadow: current
                      ? (theme) =>
                          `inset 0 0 0 1px ${theme.palette.primary.main}`
                      : "none",
                    "&:hover": {
                      bgcolor: "action.hover",
                      borderColor: "primary.main",
                    },
                    "&.Mui-focusVisible": {
                      outline: "3px solid",
                      outlineOffset: 1,
                      outlineColor: "primary.main",
                    },
                    "& .nimbo-art": {
                      height: "clamp(62px, 8.9cqw, 100px)",
                      width: "90%",
                      filter: "none",
                      "@container (max-width: 420px)": { height: 51 },
                    },
                  }}
                >
                  {current && (
                    <Box
                      sx={{
                        position: "absolute",
                        top: 5,
                        right: 5,
                        bgcolor: "primary.main",
                        color: "primary.contrastText",
                        borderRadius: "50%",
                        display: "grid",
                        p: 0.25,
                      }}
                    >
                      <Check size={13} />
                    </Box>
                  )}
                  <PetArt species={id} appearance={pet?.appearance} thumbnail />
                  <Typography
                    component="span"
                    variant="caption"
                    sx={{ fontWeight: 700 }}
                  >
                    {isRobot(id) ? model.short : "Coruja"}
                  </Typography>
                </ButtonBase>
              );
            })}
          </Box>
          <RobotCredit />
        </Stack>
      </Box>
    </Box>
  );
}
