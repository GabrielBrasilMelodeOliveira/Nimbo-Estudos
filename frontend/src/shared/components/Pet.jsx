import { Button, Paper, ToggleButton, ToggleButtonGroup } from "@mui/material";
import { useState } from "react";
import { ArrowRight, Dog, Bird, Sparkles } from "lucide-react";
import { owlIdentities, huskyIdentities } from "./pet/owlAppearance.js";
import {
  displayName,
  isHusky,
  speciesInfo,
  visualOf,
} from "./pet/companionVisuals.js";
import { PetArt } from "./pet/PetArt.jsx";

export { PetArt, displayName, speciesInfo };

export function PetPicker({
  onSelect,
  working,
  availableSpecies = [
    ...Object.keys(owlIdentities),
    ...Object.keys(huskyIdentities),
  ],
  compact = false,
}) {
  const [selected, setSelected] = useState(availableSpecies[0] || "nori");
  const chosen = availableSpecies.includes(selected)
    ? selected
    : availableSpecies[0];
  const huskies = availableSpecies.filter(isHusky);
  const owls = availableSpecies.filter((id) => !isHusky(id));
  return (
    <Paper
      component="section"
      variant="outlined"
      className={`nimbo-picker ${compact ? "nimbo-picker-small" : ""}`}
    >
      <div className="nimbo-intro">
        <span className="eyebrow">COMPANHEIROS DE ESTUDO</span>
        <h2>Escolha seu Nimbo</h2>
        <p>
          Corujas e huskies evoluem com os seus estudos. Em “Meu Nimbo”, você
          pode trocar de visual e manter seu progresso.
        </p>
      </div>
      {huskies.length > 0 && owls.length > 0 && (
        <ToggleButtonGroup
          exclusive
          size="small"
          sx={{ "& button": { gap: 0.75, px: 2 } }}
          aria-label="Tipo de companheiro"
          value={isHusky(chosen) ? "husky" : "owl"}
          onChange={(_, value) => {
            if (value) setSelected(value === "husky" ? huskies[0] : owls[0]);
          }}
        >
          <ToggleButton value="owl">
            <Bird size={17} /> Corujas
          </ToggleButton>
          <ToggleButton value="husky">
            <Dog size={17} /> Huskies
          </ToggleButton>
        </ToggleButtonGroup>
      )}
      <div className="nimbo-options">
        {(isHusky(chosen) ? huskies : owls).map((k) => (
          <Button
            type="button"
            className={`nimbo-choice ${chosen === k ? "active" : ""}`}
            key={k}
            onClick={() => setSelected(k)}
            aria-pressed={chosen === k}
          >
            <PetArt species={k} />
            <strong>{speciesInfo(k).short}</strong>
            <small>{speciesInfo(k).type}</small>
          </Button>
        ))}
      </div>
      <Button
        className="btn btn-primary"
        disabled={working || !chosen}
        onClick={() => onSelect(chosen)}
        type="button"
      >
        <Sparkles size={17} /> Começar com {speciesInfo(chosen).short}{" "}
        <ArrowRight size={17} />
      </Button>
    </Paper>
  );
}
export default function Pet({ pet, navigate }) {
  return (
    <Paper component="div" variant="outlined" className="nimbo-hero-card">
      <PetArt
        species={visualOf(pet)}
        stage={pet.stage}
        mood={pet.mood}
        appearance={pet.appearance}
        activity={pet.vitals?.activity}
        large
      />
      <div>
        <span className="eyebrow">SEU COMPANHEIRO</span>
        <h2>{displayName(visualOf(pet), pet.stage, pet.appearance?.path)}</h2>
        <p>{pet.xp} XP conquistados estudando.</p>
        <Button
          className="btn btn-primary"
          onClick={() => navigate("cycle")}
          type="button"
        >
          Iniciar estudo <ArrowRight size={16} />
        </Button>
      </div>
    </Paper>
  );
}
