import { useState } from "react";
import {
  Box,
  Button,
  ButtonBase,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { Check, BookOpen, Moon, Pizza, Sparkles, PawPrint } from "lucide-react";
import { Modal } from "../../../shared/components/UI.jsx";
import { PetArt } from "../../../shared/components/pet/PetArt.jsx";
import {
  alternateOf,
  isHusky,
  speciesInfo,
  visualOf,
} from "../../../shared/components/pet/companionVisuals.js";

const previews = [
  ["IDLE", "Repouso", PawPrint],
  ["TRAINING", "Treinar", BookOpen],
  ["EATING", "Comer", Pizza],
  ["SLEEPING", "Dormir", Moon],
  ["CELEBRATING", "Comemorar", Sparkles],
];

export default function VisualPicker({ pet, action, working, onClose }) {
  const current = visualOf(pet);
  const [chosen, setChosen] = useState(current);
  const [activity, setActivity] = useState("IDLE");
  const other = alternateOf(pet);
  const choices = isHusky(current) ? [other, current] : [current, other];
  const save = async () => {
    if (
      await action(
        `pet/${pet.id}/visual`,
        "PUT",
        { species: chosen },
        "Visual atualizado!",
      )
    )
      onClose();
  };
  return (
    <Modal
      title="Trocar visual"
      onClose={onClose}
      subtitle="Seu Nimbo mantém o nível, o vínculo, os cuidados e os equipamentos."
      footer={
        <>
          <Button onClick={onClose} disabled={working}>
            Cancelar
          </Button>
          <Button
            variant="contained"
            startIcon={<Check size={17} />}
            onClick={save}
            disabled={working || chosen === current}
          >
            {chosen === current
              ? "Visual atual"
              : isHusky(chosen)
                ? "Usar husky"
                : "Usar coruja"}
          </Button>
        </>
      }
    >
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(2,minmax(0,1fr))",
          gap: { xs: 1, sm: 2 },
        }}
      >
        {choices.map((id) => {
          const info = speciesInfo(id);
          const selected = id === chosen;
          return (
            <ButtonBase
              key={id}
              aria-label={info.type}
              aria-pressed={selected}
              onClick={() => setChosen(id)}
              disabled={working}
              sx={{
                flexDirection: "column",
                gap: 0.5,
                borderRadius: 2,
                px: 0.75,
                pt: 2,
                pb: 1.75,
                backgroundImage: `radial-gradient(ellipse at 50% 36%,${info.color}36, transparent 74%)`,
                border: "2px solid",
                borderColor: selected ? "primary.main" : "divider",
                "&.Mui-focusVisible": {
                  outline: "3px solid",
                  outlineColor: "primary.main",
                  outlineOffset: 2,
                },
                "&:hover": { borderColor: "primary.main" },
                "& .nimbo-art": { width: "100%", maxHeight: 215 },
              }}
            >
              {selected && (
                <Box
                  sx={{
                    position: "absolute",
                    right: 8,
                    top: 8,
                    display: "grid",
                    p: 0.375,
                    color: "primary.contrastText",
                    bgcolor: "primary.main",
                    borderRadius: "50%",
                  }}
                >
                  <Check size={15} />
                </Box>
              )}
              <PetArt
                species={id}
                stage={pet.stage}
                activity={activity}
                appearance={
                  current === id ? pet.appearance : pet.alternateAppearance
                }
              />
              <Typography component="strong" sx={{ fontWeight: 750 }}>
                {info.type}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {info.name}
              </Typography>
            </ButtonBase>
          );
        })}
      </Box>
      <Typography variant="body2" sx={{ mt: 2.5, mb: 1, fontWeight: 600 }}>
        Prévia das animações
      </Typography>
      <ToggleButtonGroup
        fullWidth
        exclusive
        value={activity}
        onChange={(_, next) => next && setActivity(next)}
        aria-label="Prévia das animações"
        sx={{
          "& button": {
            gap: 0.5,
            px: 0.25,
            py: 1,
            flexDirection: "column",
            fontSize: { xs: 10, sm: 12 },
          },
          "& .Mui-selected": { color: "primary.main" },
        }}
      >
        {previews.map(([value, label, Icon]) => (
          <ToggleButton
            key={value}
            value={value}
            aria-label={`Prévia: ${label}`}
          >
            <Icon size={18} />
            {label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Modal>
  );
}
