import { keyframes } from "@emotion/react";

const rotate = (angle) =>
  keyframes({
    "0%, 22%, 85%, 100%": { transform: "rotate(0deg)" },
    "50%, 63%": { transform: `rotate(${angle}deg)` },
  });
const drift = (y) =>
  keyframes({
    "0%, 100%": { transform: "translateY(0px)" },
    "50%": { transform: `translateY(${y}px)` },
  });
const rest = keyframes({
  "0%, 100%": { transform: "rotate(9deg)" },
  "50%": { transform: "translateY(1px) rotate(13deg)" },
});
const lift = keyframes({
  "0%, 100%": { transform: "translate(0, 0)" },
  "40%, 60%": { transform: "translate(-3px, -6px) rotate(-8deg)" },
});
const open = keyframes({
  "0%, 60%, 100%": { opacity: 1 },
  "61%, 84%": { opacity: 0 },
});
const close = keyframes({
  "0%, 60%, 100%": { opacity: 0 },
  "61%, 84%": { opacity: 1 },
});
const turn = keyframes({
  "0%,70%": { transform: "scaleX(1)" },
  "100%": { transform: "scaleX(-1)" },
});
const pulse = keyframes({
  "0%,100%": { opacity: 0.65 },
  "50%": { opacity: 1 },
});
const nod = rotate(7),
  glance = rotate(-5),
  tilt = rotate(13);
const fist = rotate(-8),
  salute = rotate(10),
  wave = rotate(-19);
const float = drift(-2),
  bounce = drift(-5),
  read = drift(-1);

export function robotMotion(activity, species) {
  if (activity === "DEAD")
    return {
      "&&": { filter: "grayscale(1)" },
      "& .robot-head": { transform: "rotate(12deg)" },
    };
  const studying = activity === "TRAINING",
    sleeping = activity === "SLEEPING",
    cheer = activity === "CELEBRATING",
    eating = activity === "EATING";
  const duration = sleeping ? "5s" : cheer ? "0.9s" : "3.2s";
  return {
    "& .robot-body": {
      animation: cheer
        ? `${bounce} .8s steps(5) infinite`
        : species === "prisma"
          ? `${float} 2.8s steps(2) infinite`
          : undefined,
    },
    "& .robot-left": {
      animation: `${cheer || studying ? salute : nod} ${duration} steps(4) infinite`,
    },
    "& .robot-right": {
      animation: `${cheer || eating ? wave : fist} ${duration} steps(5) infinite`,
    },
    "& .robot-trail": {
      animation: `${species === "cometa" ? tilt : glance} 2.6s steps(5) infinite`,
    },
    "& .robot-head": sleeping
      ? {
          transform: "rotate(11deg)",
          animation: `${rest} 4s steps(3) infinite`,
        }
      : {
          animation: `${studying || eating ? tilt : glance} ${eating ? "1.8s" : duration} steps(4) infinite`,
        },
    "& .robot-original": { animation: `${open} 5.5s step-end infinite` },
    "& .robot-alternate": {
      opacity: 0,
      animation: `${close} 5.5s step-end infinite`,
    },
    "& .robot-signal, & .robot-confetti": {
      animation: `${float} 1.5s steps(3) infinite`,
    },
    "& .robot-confetti + .robot-confetti": { animationDelay: "-.75s" },
    "& .robot-field": { animation: `${pulse} 2.2s steps(4) infinite` },
    "& .robot-book": { animation: `${read} 2s steps(2) infinite` },
    "& .robot-page": { animation: `${turn} 3s steps(5) infinite` },
    "& .robot-pizza": {
      animation: eating ? `${lift} 1.8s steps(6) infinite` : undefined,
    },
    "@media (prefers-reduced-motion: reduce)": {
      "&, & *": { animation: "none !important" },
    },
  };
}
