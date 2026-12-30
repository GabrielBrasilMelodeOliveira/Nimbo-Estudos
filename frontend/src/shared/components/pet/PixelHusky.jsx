import { keyframes } from "@emotion/react";
import { huskyPixels } from "./art/huskyPixels.js";
import { mixColor } from "./owlAppearance.js";
import { joyfulMoods } from "./petMotion.js";

export function huskyPalette({ featherColor: fur, eyeColor: eye }) {
  return {
    "#": "#091928",
    a: mixColor(fur, "#071626", 0.77),
    b: mixColor(fur, "#0e253d", 0.56),
    c: mixColor(fur, "#132e50", 0.29),
    d: fur,
    e: mixColor(fur, "#ccfaff", 0.28),
    f: mixColor(fur, "#e5fbff", 0.53),
    g: "#91b5c9",
    v: "#c3dfe6",
    w: "#edf9f9",
    W: "#ffffff",
    r: "#8a465d",
    p: "#ea8b92",
    t: "#ffc4b0",
    s: "#d15770",
    m: "#526780",
    i: mixColor(eye, "#0b385c", 0.6),
    I: eye,
    k: mixColor(eye, "#b1ffff", 0.52),
    l: "#dcffff",
  };
}

export function HuskyLayer({ name, colors, ...props }) {
  return (
    <g data-husky-layer={name} {...props}>
      {huskyPixels[name].map(([key, geometry]) => (
        <path key={key} fill={colors[key]} d={geometry} />
      ))}
    </g>
  );
}

export function HuskyFace({ mood, colors, activity }) {
  const closed = mood === "tired" || mood === "dead";
  const happy = joyfulMoods.includes(mood) || activity === "CELEBRATING";
  const mouthOpen =
    !closed &&
    activity !== "TRAINING" &&
    (happy || ["neutral", "normal", "hungry"].includes(mood));
  return (
    <g className="husky-face">
      <HuskyLayer name="eyes" colors={colors} />
      <HuskyLayer
        name="lids"
        colors={colors}
        data-eye-state={closed ? "closed" : "blinking"}
        className={closed ? undefined : "hero-eyes-closed"}
      />
      <path
        fill={colors.v}
        d="M20 14h3v-1h4v1h2v1h-6v1h-3zM38 13h4v1h1v1h-4v-1h-1z"
      />
      <path fill={colors.w} d="M23 13h3v1h-3zM39 13h2v1h-2z" />
      {happy && <path fill="#ffafa1" d="M19 26h5v1h-5zM41 25h3v1h-3z" />}
      {mood === "angry" && (
        <path
          fill={colors.a}
          d="M20 16h5v1h3v1h3v2h-4v-1h-3v-1h-4zM37 18h2v-1h3v-1h2v2h-3v1h-4z"
        />
      )}
      {mood === "sad" && (
        <>
          <path
            fill={colors.b}
            d="M20 16h4v-1h3v-1h2v2h-4v1h-5zM38 15h3v1h3v1h-4v-1h-2z"
          />
          <path
            className="pet-tear"
            fill="#66c8f0"
            d="M22 25h2v3h-2zM41 25h2v2h-2z"
          />
        </>
      )}
      <HuskyLayer name="muzzle" colors={colors} />
      {mouthOpen ? (
        <HuskyLayer name="smile" colors={colors} />
      ) : (
        <path
          fill={colors.a}
          d={
            mood === "sad" || mood === "angry"
              ? "M32 30h7v1h-7zM31 31h1v1h-1zM39 31h1v1h-1z"
              : "M30 29h1v1h4v-1h2v1h4v-1h1v1h-1v1h-4v-1h-2v1h-4v-1h-1z"
          }
        />
      )}
    </g>
  );
}

const wag = keyframes({
  "0%,100%": { transform: "rotate(-5deg)" },
  "50%": { transform: "rotate(12deg)" },
});
const perk = keyframes({
  "0%,62%,76%,100%": { transform: "rotate(0deg)" },
  "65%,71%": { transform: "rotate(-9deg)" },
  "68%": { transform: "rotate(3deg)" },
});

export function huskyMotion(mood, activity) {
  if (mood === "dead") return {};
  const calm = activity === "SLEEPING" || ["tired", "sad"].includes(mood);
  const eager =
    joyfulMoods.includes(mood) || ["CELEBRATING", "EATING"].includes(activity);
  return {
    "& .husky-tail": {
      transformOrigin: "16px 52px",
      animation: calm
        ? undefined
        : `${wag} ${eager ? ".64s" : "2.4s"} steps(5) infinite`,
    },
    "& .husky-ear-near": {
      transformOrigin: "17px 12px",
      transform: calm ? "rotate(-22deg)" : undefined,
      animation: calm ? undefined : `${perk} 6.1s steps(3) infinite`,
    },
    "& .husky-ear-far": {
      transformOrigin: "40px 12px",
      transform: calm ? "rotate(20deg)" : undefined,
      animation: calm ? undefined : `${perk} 6.1s steps(3) .2s infinite`,
    },
  };
}
