import owlCareMotion from "./owlCareMotion.js";
import { Box } from "@mui/material";
import { useMemo, useRef } from "react";

import { petMotion, moodLabels } from "./petMotion.js";
import { companionRank, resolveOwlAppearance } from "./owlAppearance.js";
import PixelCompanion from "./PixelOwl.jsx";
import useOwlGesture from "./useOwlGesture.js";
import { spriteAccessory } from "./spriteAccessories.js";

import { huskyMotion } from "./PixelHusky.jsx";
import { displayName, isHusky } from "./companionVisuals.js";

export function PetArt({
  species = "nori",
  stage = 1,
  large = false,
  mood = "neutral",
  onClick,
  appearance,
  activity = "IDLE",
}) {
  const rank = companionRank(stage);
  const husky = isHusky(species);
  const owlAppearance = useMemo(
    () => resolveOwlAppearance(appearance, species),
    [appearance, species],
  );
  const elementRef = useRef(null);
  const hasImportedHeadwear = Boolean(
    spriteAccessory(owlAppearance.headAccessory, "headAccessory"),
  );
  const viewBox =
    husky && mood === "dead"
      ? "-21 -20 100 100"
      : husky && !hasImportedHeadwear
        ? "-12 -13 80 86"
        : hasImportedHeadwear
          ? mood === "dead"
            ? "-18 -18 96 96"
            : "-9 -18 74 91"
          : mood === "dead"
            ? "-14 -9 86 86"
            : "-9 -10 74 83";
  const gesture = useOwlGesture({
    path: owlAppearance.path,
    rank,
    mood,
    elementRef,
    busy: activity !== "IDLE",
  });
  return (
    <Box
      component="svg"
      ref={elementRef}
      data-animal={husky ? "husky" : "owl"}
      data-gesture={gesture}
      data-activity={activity}
      sx={[
        petMotion(mood, gesture, rank),
        owlCareMotion(activity),
        husky && huskyMotion(mood, activity),
      ]}
      className={`nimbo-art ${large ? "nimbo-big" : ""} nimbo-${mood}`}
      viewBox={viewBox}
      shapeRendering="crispEdges"
      role="img"
      aria-label={`${husky ? "Husky" : "Coruja"} em pixel art de 16 bits: ${displayName(species, rank, owlAppearance.path)} · ${{ TRAINING: "treinando com óculos e livro", EATING: "comendo pizza", SLEEPING: "dormindo", CELEBRATING: "comemorando" }[activity] || moodLabels[mood] || "neutro"}`}
      onClick={onClick}
    >
      <PixelCompanion
        husky={husky}
        rank={rank}
        mood={activity === "SLEEPING" ? "tired" : mood}
        appearance={owlAppearance}
        activity={activity}
      />
    </Box>
  );
}
