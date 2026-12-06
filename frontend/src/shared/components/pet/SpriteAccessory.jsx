import { spriteAccessory } from "./spriteAccessories.js";

/** Original transparent CC0 PNGs, cropped by their SVG viewport, never redrawn. */
export default function SpriteAccessory({ value, slot, thumbnail = false }) {
  const accessory = spriteAccessory(value, slot);
  if (!accessory) return null;
  const [x, y, width, height] = accessory.placement;
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      data-sprite-accessory={value}
      data-accessory-slot={slot}
      x={thumbnail ? undefined : x}
      y={thumbnail ? undefined : y}
      width={thumbnail ? 40 : width}
      height={thumbnail ? 40 : height}
      viewBox={accessory.bounds.join(" ")}
      preserveAspectRatio={thumbnail ? "xMidYMid meet" : "none"}
      overflow="hidden"
      style={{ imageRendering: "pixelated", flexShrink: 0 }}
    >
      <image href={accessory.dataUrl} width="32" height="32" />
    </svg>
  );
}
