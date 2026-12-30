import {
  companionClassName,
  huskyIdentities,
  owlIdentities,
} from "./owlAppearance.js";

export const isHusky = (species) => Object.hasOwn(huskyIdentities, species);
const known = (id) => isHusky(id) || Object.hasOwn(owlIdentities, id);
export const visualOf = (pet) =>
  [pet?.visualSpecies, pet?.species].find(known) || "nori";
export const alternateOf = (pet) => {
  if (known(pet.alternateSpecies)) return pet.alternateSpecies;
  const current = visualOf(pet);
  return isHusky(current) ? current.slice("husky-".length) : "husky-" + current;
};
export const speciesInfo = (species) =>
  huskyIdentities[species] || owlIdentities[species] || owlIdentities.nori;
export const displayName = (species, stage = 1, path = "WARRIOR") =>
  `${speciesInfo(species).name} · ${companionClassName(stage, path, isHusky(species))}`;
