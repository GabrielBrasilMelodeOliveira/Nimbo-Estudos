import { useState } from "react";
import { Button } from "@mui/material";
import { Check } from "lucide-react";
import { Modal } from "../../../shared/components/UI.jsx";
import RobotGallery from "../../../shared/components/pet/RobotGallery.jsx";
import {
  isRobot,
  robotIds,
  visualOf,
} from "../../../shared/components/pet/companionVisuals.js";

export default function VisualPicker({ pet, action, working, onClose }) {
  const current = visualOf(pet);
  const [chosen, setChosen] = useState(current);
  const owl = isRobot(pet.species) ? "nori" : pet.species;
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
      wide
      title="Trocar visual"
      onClose={onClose}
      subtitle="Experimente as animações. Seu nível, XP, cuidados e acessórios ficam guardados."
      footer={
        <>
          <Button onClick={onClose}>Cancelar</Button>
          <Button
            variant="contained"
            startIcon={<Check size={17} />}
            onClick={save}
            disabled={working || current === chosen}
          >
            {current === chosen
              ? "Visual atual"
              : chosen === owl
                ? "Usar coruja"
                : "Usar este visual"}
          </Button>
        </>
      }
    >
      <RobotGallery
        pet={pet}
        ids={[owl, ...robotIds]}
        selected={chosen}
        onSelect={setChosen}
      />
    </Modal>
  );
}
