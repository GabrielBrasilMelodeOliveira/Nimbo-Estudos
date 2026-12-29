import {
  companionClassName,
  mixColor,
  owlIdentities,
} from "./owlAppearance.js";

const models = [
  ["cobalto", "Cobalto", "Canhão de plasma", "#419bff"],
  ["faisca", "Faísca", "Armadura de titânio", "#ffa34d"],
  ["tita", "Titã", "Punhos de impacto", "#ff5659"],
  ["vulcao", "Vulcão", "Impulso de magma", "#ff7433"],
  ["geada", "Geada", "Cristais de gelo", "#78daff"],
  ["atlas", "Atlas", "Força magnética", "#879aff"],
  ["onix", "Ônix", "Artilharia violeta", "#ca82ff"],
  ["prisma", "Prisma", "Cápsula de cristal", "#73e7ce"],
  ["jade", "Jade", "Lâmina de luz", "#56d385"],
  ["orbita", "Órbita", "Anel solar", "#ffb446"],
  ["cometa", "Cometa", "Rastro estelar", "#a08aff"],
];

export const robotIdentities = Object.fromEntries(
  models.map(([id, short, type, color], index) => [
    id,
    {
      short,
      name: `Nimbo ${short}`,
      type,
      color,
      number: String(index + 1).padStart(2, "0"),
      light: mixColor(color, "#FFFFFF", 0.78),
    },
  ]),
);
export const robotIds = Object.keys(robotIdentities);
export const isRobot = (species) => Object.hasOwn(robotIdentities, species);
export const visualOf = (pet) => pet?.visualSpecies || pet?.species || "nori";
export const speciesInfo = (species) =>
  robotIdentities[species] || owlIdentities[species] || owlIdentities.nori;
export const displayName = (species, stage = 1, path = "WARRIOR") =>
  `${speciesInfo(species).name} · ${companionClassName(stage, isRobot(species) ? "ROBOT" : path)}`;
