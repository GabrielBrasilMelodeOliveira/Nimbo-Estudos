import StudyLandscape from "../../shared/components/StudyLandscape.jsx";
import VisualPicker from "./components/VisualPicker.jsx";
import {
  isHusky,
  visualOf,
} from "../../shared/components/pet/companionVisuals.js";

import { useState } from "react";
import OwlCustomizer from "./components/OwlCustomizer.jsx";
import { recoverCompanion } from "../../shared/utils/companionRecovery.js";
import { PetClassProgress } from "../../shared/components/pet/PetProgression.jsx";
import PetCareStatus from "../../shared/components/pet/PetCareStatus.jsx";
import PetVitalBars from "../../shared/components/pet/PetVitalBars.jsx";
import PetCareRewards from "../../shared/components/pet/PetCareRewards.jsx";
import PetCareRules from "../../shared/components/pet/PetCareRules.jsx";
import { Paper, Button, Stack } from "@mui/material";
import {
  ArrowRight,
  PawPrint,
  Check,
  LockKeyhole,
  Sparkles,
} from "lucide-react";
import {
  PetArt,
  PetPicker,
  speciesInfo,
  displayName,
} from "../../shared/components/Pet.jsx";
import { useCollection } from "./hooks/useCollection.jsx";
export default function Collection({ data, action, working, navigate }) {
  const { pet, team, adopt, setAdopt, activate } = useCollection({
    data,
    action,
    working,
    navigate,
  });
  const [dressing, setDressing] = useState(null);
  const [editing, setEditing] = useState(null);
  if (!pet)
    return (
      <PetPicker
        working={working}
        onSelect={(species) =>
          action("pet", "POST", { species }, "Nimbo chegou!")
        }
      />
    );
  return (
    <div className="view-stack">
      <div className="section-toolbar">
        <span className="toolbar-info">
          <PawPrint size={18} />
          {team.length} {team.length === 1 ? "companheiro" : "companheiros"}
        </span>
        <div className="toolbar-buttons">
          <Button variant="outlined" onClick={recoverCompanion}>
            Restaurar posição
          </Button>
          {pet?.canAdopt && (
            <Button
              className="btn btn-primary"
              aria-expanded={adopt}
              onClick={() => setAdopt(!adopt)}
              type="button"
            >
              <Sparkles size={16} /> Recrutar aventureiro
            </Button>
          )}
        </div>
      </div>
      {pet?.canAdopt && adopt && (
        <PetPicker
          compact
          availableSpecies={pet.availableSpecies}
          working={working}
          onSelect={async (species) => {
            if (
              await action(
                "pet",
                "POST",
                {
                  species,
                },
                "Aventureiro recrutado!",
              )
            )
              setAdopt(false);
          }}
        />
      )}
      <div className="nimbo-collection-grid">
        {[...team]
          .sort((a, b) => Number(b.active) - Number(a.active))
          .map((member) => (
            <Paper
              component="article"
              variant="outlined"
              className={`nimbo-collection-card ${member.active ? "active" : ""}`}
              key={member.id}
            >
              <div
                className="nimbo-collection-visual"
                style={{
                  "--nimbo-tone": speciesInfo(visualOf(member)).light,
                }}
              >
                <StudyLandscape />
                <PetArt
                  species={visualOf(member)}
                  stage={member.stage}
                  mood={member.mood}
                  appearance={member.appearance}
                  activity={member.vitals?.activity}
                  large
                />
              </div>
              <div className="nimbo-collection-info">
                <div className="nimbo-collection-name">
                  <strong>
                    {displayName(
                      visualOf(member),
                      member.stage,
                      member.appearance?.path,
                    )}
                  </strong>
                  {member.active && (
                    <span>
                      <Check size={13} /> Ativo
                    </span>
                  )}
                </div>
                {visualOf(member) !== member.species && (
                  <small>
                    Companheiro original · {speciesInfo(member.species).short}
                  </small>
                )}
                <Stack spacing={1.5} sx={{ my: 2 }}>
                  <PetVitalBars
                    pet={member}
                    action={action}
                    working={working}
                    readOnly={!member.active || member.care?.dead}
                  />
                  {!member.active && (
                    <p>Em reserva: sinais vitais preservados.</p>
                  )}
                  <PetCareRewards pet={member} />
                </Stack>
                <Stack spacing={1.5} sx={{ my: 2 }}>
                  <PetClassProgress pet={member} compact />
                  <Stack direction="row" sx={{ gap: 1, flexWrap: "wrap" }}>
                    <Button
                      variant="outlined"
                      onClick={() => setDressing(member)}
                      disabled={working}
                      startIcon={<PawPrint size={16} />}
                    >
                      Trocar visual
                    </Button>

                    <Button
                      variant="contained"
                      onClick={() => setEditing(member)}
                      disabled={working}
                    >
                      {isHusky(visualOf(member))
                        ? "Personalizar husky"
                        : "Personalizar coruja"}
                    </Button>
                  </Stack>
                </Stack>
                <PetCareStatus pet={member} action={action} working={working} />
                {!member.active && (
                  <Button
                    className="btn btn-subtle"
                    disabled={working}
                    onClick={() => activate(member.id)}
                  >
                    Escolher este companheiro <ArrowRight size={15} />
                  </Button>
                )}
              </div>
            </Paper>
          ))}
      </div>
      {team.length > 0 && !pet?.canAdopt && !pet?.collectionComplete && (
        <div className="nimbo-lock-note">
          <LockKeyhole size={18} /> Para recrutar outro companheiro, leve todos
          ao nível 13.
        </div>
      )}
      <PetCareRules />
      {dressing && (
        <VisualPicker
          pet={dressing}
          onClose={() => setDressing(null)}
          action={action}
          working={working}
        />
      )}
      {editing && (
        <OwlCustomizer
          key={editing.id}
          pet={editing}
          action={action}
          working={working}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
