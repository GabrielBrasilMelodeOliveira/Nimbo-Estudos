import { readFileSync } from "node:fs";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { ThemeProvider } from "@mui/material";
import { theme } from "../src/shared/theme/theme.js";
import {
  PetArt,
  PetPicker,
  displayName,
} from "../src/shared/components/Pet.jsx";
import {
  robotIds,
  visualOf,
} from "../src/shared/components/pet/companionVisuals.js";
import { robotMotion } from "../src/shared/components/pet/robotMotion.js";
import VisualPicker from "../src/pages/collection/components/VisualPicker.jsx";

const show = (element) =>
  render(<ThemeProvider theme={theme}>{element}</ThemeProvider>);
const click = (name) => fireEvent.click(screen.getByRole("button", { name }));

it("keeps all eleven models in sync with the server and renders fourteen layered poses", () => {
  const service = readFileSync(
    "../backend/src/main/java/br/com/concursoti/companions/services/PetService.java",
    "utf8",
  );
  const list = service.split("ROBOTS = List.of(")[1].split(");")[0];
  expect(JSON.parse("[" + list + "]")).toEqual(robotIds);
  expect(robotIds).toHaveLength(11);
  const { container } = show(
    <>
      {robotIds.map((id) => (
        <PetArt key={id} species={id} />
      ))}
    </>,
  );
  const rows = new Set();
  for (const id of robotIds) {
    const robot = container.querySelector(`[data-robot="${id}"]`);
    expect(robot.getAttribute("aria-label")).toContain(displayName(id));
    expect(robot.getAttribute("shape-rendering")).toBe("crispEdges");
    for (const head of robot.querySelectorAll(".robot-head image")) {
      rows.add(head.getAttribute("y"));
      expect(head.getAttribute("href")).toContain("robots.png");
    }
  }
  expect(rows.size).toBe(14);
  expect(
    robotMotion("IDLE", "jade")["@media (prefers-reduced-motion: reduce)"][
      "&, & *"
    ].animation,
  ).toBe("none !important");
});

it("shows only recruitable robots and submits the selected species", () => {
  const select = vi.fn();
  show(
    <PetPicker availableSpecies={["nori", "jade", "onix"]} onSelect={select} />,
  );
  click("Robôs");
  expect(screen.queryByRole("button", { name: "Nimbo Atlas" })).toBeNull();
  click("Nimbo Ônix");
  click("Começar com Ônix");
  expect(select).toHaveBeenCalledWith("onix");
});

it("previews activities locally and saves only the visual on the selected member", async () => {
  const action = vi.fn().mockResolvedValue(true);
  const close = vi.fn();
  const pet = { id: 27, species: "luma", stage: 3 };
  show(<VisualPicker pet={pet} action={action} onClose={close} />);
  click("Nimbo Jade");
  for (const [label, state] of [
    ["Treinar", "TRAINING"],
    ["Dormir", "SLEEPING"],
    ["Comer", "EATING"],
    ["Comemorar", "CELEBRATING"],
  ]) {
    click("Prévia: " + label);
    expect(
      document.querySelector(`[data-robot="jade"][data-activity="${state}"]`),
    ).toBeTruthy();
  }
  expect(action).not.toHaveBeenCalled();
  expect(visualOf(pet)).toBe("luma");
  click("Usar este visual");
  await waitFor(() => expect(close).toHaveBeenCalledOnce());
  expect(action).toHaveBeenCalledWith(
    "pet/27/visual",
    "PUT",
    { species: "jade" },
    expect.any(String),
  );
});

it("retains the owl identity on reset and keeps the dialog open if saving fails", async () => {
  const action = vi.fn().mockResolvedValue(false),
    close = vi.fn();
  const pet = { id: 5, species: "luma", visualSpecies: "geada", stage: 2 };
  show(<VisualPicker pet={pet} action={action} onClose={close} />);
  expect(visualOf(pet)).toBe("geada");
  click("Nimbo Lavanda");
  click("Usar coruja");
  await waitFor(() =>
    expect(action).toHaveBeenCalledWith(
      "pet/5/visual",
      "PUT",
      { species: "luma" },
      expect.any(String),
    ),
  );
  expect(close).not.toHaveBeenCalled();
});
