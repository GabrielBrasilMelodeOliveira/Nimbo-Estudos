import { Box } from "@mui/material";
import { displayName, speciesInfo } from "./companionVisuals.js";
import { companionRank } from "./owlAppearance.js";
import { moodLabels } from "./petMotion.js";
import { robotMotion } from "./robotMotion.js";
import sheet from "./art/robots.png";

// Each 80px tile shares a centre. Anchors are measured in native pixels,
// including the transparent margin. A second row swaps the equipment pose.
const frames = {
  // row, viewport, feet, head pivot, left and right shoulders, alternate row
  cobalto: [0, 54, 60, [41, 34], [35, 38], [46, 33]],
  faisca: [1, 56, 62, [41, 35], [34, 38], [48, 37]],
  tita: [2, 76, 70, [34, 25], [23, 32], [54, 29]],
  vulcao: [3, 64, 66, [35, 37], [29, 37], [44, 31]],
  geada: [4, 62, 62, [40, 33], [30, 33], [50, 34], 11],
  atlas: [5, 80, 74, [42, 22], [29, 26], [50, 29]],
  onix: [6, 70, 63, [40, 34], [30, 36], [50, 33]],
  prisma: [7, 63, 65, [37, 38], [26, 36], [50, 36]],
  jade: [8, 56, 60, [37, 32], [32, 33], [42, 33], 12],
  orbita: [9, 66, 67, [39, 29], [32, 34], [47, 34], 13],
  cometa: [10, 54, 60, [44, 34], [38, 38], [49, 33]],
};

const activities = {
  TRAINING: "treinando com livro",
  EATING: "comendo pizza",
  SLEEPING: "dormindo",
  CELEBRATING: "comemorando",
  DEAD: "jornada encerrada",
};

function Layer({ row, column, joint, anchor }) {
  return (
    <g
      className={joint}
      style={anchor && { transformOrigin: `${anchor[0]}px ${anchor[1]}px` }}
    >
      <svg width="80" height="80" overflow="hidden">
        <image
          href={sheet}
          x={-80 * column}
          y={-80 * row}
          width="400"
          height="1120"
          style={{ imageRendering: "pixelated" }}
        />
      </svg>
    </g>
  );
}

function Pose({ row, head, left, right, className }) {
  return (
    <g className={className}>
      <Layer row={row} column={0} joint="robot-trail" anchor={head} />
      <Layer row={row} column={1} />
      <Layer row={row} column={2} joint="robot-left" anchor={left} />
      <Layer row={row} column={3} joint="robot-right" anchor={right} />
      <Layer row={row} column={4} joint="robot-head" anchor={head} />
    </g>
  );
}

function Book() {
  return (
    <g className="robot-book">
      <path fill="#07182c" d="M-12 -5h7l5 2 5-2h7V6H5L0 8l-5-2h-7z" />
      <path fill="#169bb0" d="M-11 -4h6l5 2 5-2h6v9H5L0 7l-5-2h-6z" />
      <path fill="#fff5ce" d="M-10 -5h5l5 2 5-2h5v8H5L0 5l-5-2h-5z" />
      <path
        stroke="#c48a51"
        d="M0-3v8m-9-8h4l3 1m-7 1h4l3 1m11-3H5L2-2m7 1H5L2 0"
      />
      <path fill="#f55645" d="M5 1h2v5L6 5 5 6z" />
      <path className="robot-page" fill="#fff" d="M0-3l7-3v8L0 5z" />
    </g>
  );
}

function Pizza() {
  return (
    <g className="robot-pizza">
      <path fill="#832720" d="M-5-3H6v3L0 8-7 0v-3z" />
      <path fill="#ffb635" d="M-6-2H5v2L0 7-6 0z" />
      <path fill="#fff187" d="M-5-1H4L0 6z" />
      <path fill="#e64328" d="M-4 0h2v2h-2zm5-1h2v2H1zM-1 3h2v2h-2z" />
      <path fill="#f88b31" d="M-6-3H5v2H-6z" />
    </g>
  );
}

function Signal({ mood, activity }) {
  if (activity === "SLEEPING" || mood === "tired")
    return (
      <path
        className="robot-signal"
        fill="#dbfaff"
        stroke="#1c3b62"
        strokeWidth=".65"
        paintOrder="stroke"
        d="M0 0h6v1L2 5h4v1H0V5l4-4H0zm6-7h8v2L9 0h5v2H6V0l5-5H6z"
      />
    );
  if (mood === "angry")
    return <path fill="#f7493e" d="M0 0h3v7H0zm0 8h3v3H0z" />;
  if (mood === "sad") return <path fill="#43caff" d="M2 0l3 6-1 2H1L0 6z" />;
  if (mood === "hungry") return <Pizza />;
  if (
    ["happy", "radiant", "proud", "excited", "legendary"].includes(mood) ||
    activity === "CELEBRATING"
  )
    return (
      <path
        className="robot-signal"
        fill="#ff5374"
        d="M-4 0h3l1 1 1-1h3v3L0 7l-4-4z"
      />
    );
  return null;
}

export default function PixelRobot({
  species,
  stage = 1,
  large,
  mood = "neutral",
  activity = "IDLE",
  onClick,
  thumbnail = false,
}) {
  const [base, span, feet, head, left, right, alternate] = frames[species];
  const dead = mood === "dead" || activity === "DEAD";
  const state = dead ? "DEAD" : activity;
  const relaxed = ["TRAINING", "SLEEPING", "EATING", "DEAD"].includes(state);
  const row = relaxed && alternate ? alternate : base;
  const swap = alternate && state === "IDLE" && !thumbnail;
  const rank = companionRank(stage);
  const margin = (80 - span) / 2;
  const color = speciesInfo(species).color;
  const joints = { head, left, right };
  return (
    <Box
      component="svg"
      role="img"
      shapeRendering="crispEdges"
      className={`nimbo-art nimbo-${mood} ${large ? "nimbo-big" : ""}`}
      aria-label={`Robô em pixel art: ${displayName(species, rank)} · ${activities[state] || moodLabels[mood] || "neutro"}`}
      data-robot={species}
      data-activity={state}
      sx={thumbnail ? undefined : robotMotion(state, species)}
      viewBox={`${margin} ${margin} ${span} ${span}`}
      onClick={onClick}
    >
      {!thumbnail && (
        <>
          <ellipse
            cx="40"
            cy={feet + 0.5}
            rx={span * 0.31}
            ry="1.75"
            fill="#0d1d3b"
            opacity=".22"
          />
          {!dead && rank >= 3 && (
            <g
              className="robot-field"
              fill={color}
              transform={`translate(40 ${feet})`}
            >
              <path d="M-19 0h6v1h-6zM13 0h6v1h-6zM-14 2h28v1h-28z" />
              {rank >= 5 && (
                <path d="M-22-4h2v2h-2zm41-2h2v2h-2zM-19-10h1v3h-1zm40 0h1v2h-1z" />
              )}
              {rank >= 6 && (
                <path fill="#f9b546" d="M-13-1h6l3 3h-6zM13-1H7L4 2h6z" />
              )}
              {rank === 7 && <path d="M-25-14l6 4v4l-6-4zm50 0-6 4v4l6-4z" />}
            </g>
          )}
        </>
      )}
      <g className="robot-body">
        <Pose
          row={row}
          {...joints}
          className={swap ? "robot-original" : undefined}
        />
        {swap && (
          <Pose row={alternate} {...joints} className="robot-alternate" />
        )}
        {state === "TRAINING" && (
          <g transform={`translate(40 ${head[1] + 12})`}>
            <Book />
          </g>
        )}
        {state === "EATING" && (
          <g transform={`translate(${head[0] + 4} ${head[1] + 5})`}>
            <Pizza />
          </g>
        )}
      </g>
      {!thumbnail && !dead && (
        <>
          {["IDLE", "SLEEPING", "CELEBRATING"].includes(state) && (
            <g transform={`translate(${48 + span * 0.1} ${margin + 9})`}>
              <Signal mood={mood} activity={state} />
            </g>
          )}
          {state === "CELEBRATING" && (
            <g transform={`translate(40 ${margin + 8})`}>
              <path
                className="robot-confetti"
                fill="#ffcd46"
                d="M-20 0h2v3h-2zm9-6h1v5h-1zm-2 2h5v1h-5zM18 2h2v3h-2zM6-6h2v2H6z"
              />
              <path
                className="robot-confetti"
                fill={color}
                d="M-22 12h2v3h-2zm4-16h3v2h-3zM20 12h2v3h-2zM1-6h2v2H1z"
              />
            </g>
          )}
        </>
      )}
    </Box>
  );
}
