import VisualPicker from "./components/VisualPicker.jsx";
import {
  isRobot,
  visualOf,
} from "../../shared/components/pet/companionVisuals.js";
import { RobotCredit } from "../../shared/components/pet/RobotGallery.jsx";
import { useState } from "react";
import OwlCustomizer from "./components/OwlCustomizer.jsx";
import { recoverCompanion } from "../../shared/utils/companionRecovery.js";
import PetProgression, {
  PetClassProgress,
} from "../../shared/components/pet/PetProgression.jsx";
import PetCareStatus from "../../shared/components/pet/PetCareStatus.jsx";
import PetVitalBars from "../../shared/components/pet/PetVitalBars.jsx";
import PetCareRewards from "../../shared/components/pet/PetCareRewards.jsx";
import PetCareRules from "../../shared/components/pet/PetCareRules.jsx";
import { Paper, Button, Stack } from "@mui/material";
import { ArrowRight, Bot, Check, LockKeyhole, Sparkles } from "lucide-react";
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
      <Paper
        component="div"
        variant="outlined"
        className="nimbo-collection-banner"
      >
        <div>
          <h2>Seus Nimbos</h2>
          <Stack
            direction="row"
            spacing={1}
            useFlexGap
            sx={{ my: 1.5, flexWrap: "wrap" }}
          >
            <Button
              variant="contained"
              startIcon={<Bot size={18} />}
              onClick={() => setDressing(pet)}
              disabled={working}
            >
              Trocar visual
            </Button>
            <Button variant="outlined" onClick={recoverCompanion}>
              Recuperar companheiro
            </Button>
          </Stack>
          <div className="collection-hero-tags" style={{ flexWrap: "wrap" }}>
            <span>
              {team.length} {team.length === 1 ? "companheiro" : "companheiros"}
            </span>
            <span>
              {team.filter((t) => t.stage >= 5).length} mestres ou além
            </span>
          </div>
          {team.some((member) => isRobot(visualOf(member))) && <RobotCredit />}
        </div>
        <PetArt
          species={visualOf(pet)}
          stage={pet?.stage || 1}
          mood={pet?.mood}
          appearance={pet?.appearance}
          activity={pet?.vitals?.activity}
          large
        />
      </Paper>
      <PetProgression pet={pet} />
      <PetCareRules />
      <div className="section-intro">
        <div>
          <h2>Coleção</h2>
        </div>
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
        {team.map((member) => (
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
                <PetClassProgress pet={member} />
                <Button
                  variant="outlined"
                  onClick={() => setDressing(member)}
                  disabled={working}
                  startIcon={<Bot size={16} />}
                >
                  Trocar visual
                </Button>
                {!isRobot(visualOf(member)) && (
                  <Button
                    variant="outlined"
                    onClick={() => setEditing(member)}
                    disabled={working}
                  >
                    Personalizar coruja
                  </Button>
                )}
              </Stack>
              <PetCareStatus pet={member} action={action} working={working} />
              <Button
                className="btn btn-subtle"
                disabled={working || member.active}
                onClick={() => activate(member.id)}
                type="button"
              >
                {member.active
                  ? "Seu companheiro atual"
                  : "Escolher este companheiro"}{" "}
                <ArrowRight size={15} />
              </Button>
            </div>
          </Paper>
        ))}
      </div>
      {team.length > 0 && !pet?.canAdopt && !pet?.collectionComplete && (
        <div className="nimbo-lock-note">
          <LockKeyhole size={18} /> Para recrutar outro aventureiro, eleve todos
          os companheiros à quinta classe do seu caminho, no nível 13. As
          classes seguintes continuam disponíveis para cada um.
        </div>
      )}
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
