import catalog from "./art/accessories/catalog.json";

export const spriteAccessories = catalog.items;
const accessoriesById = new Map(
  spriteAccessories.map((accessory) => [accessory.value, accessory]),
);

export function spriteAccessory(value, slot) {
  const accessory = accessoriesById.get(value);
  return accessory?.slot === slot ? accessory : undefined;
}

export function accessoriesForSlot(slot) {
  return spriteAccessories.filter((accessory) => accessory.slot === slot);
}
