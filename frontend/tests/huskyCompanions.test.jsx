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
  huskyIdentities,
  owlPaths,
} from "../src/shared/components/pet/owlAppearance.js";
import { huskyMotion } from "../src/shared/components/pet/PixelHusky.jsx";
import { visualOf } from "../src/shared/components/pet/companionVisuals.js";
import VisualPicker from "../src/pages/collection/components/VisualPicker.jsx";
import OwlCustomizer from "../src/pages/collection/components/OwlCustomizer.jsx";

const show = (element) =>
  render(<ThemeProvider theme={theme}>{element}</ThemeProvider>);
const click = (name) => fireEvent.click(screen.getByRole("button", { name }));

it("draws each coat on the same pixel grid with independent ears, paws, tail and eyes", () => {
  const coats = Object.entries(huskyIdentities);
  expect(new Set(coats.map(([, coat]) => coat.color)).size).toBe(11);
  const { container } = show(
    <>
      {coats.map(([id]) => (
        <PetArt key={id} species={id} />
      ))}
    </>,
  );
  const sprites = container.querySelectorAll('svg[data-animal="husky"]');
  expect(sprites.length).toBe(coats.length);
  sprites.forEach((sprite, index) => {
    const [id, coat] = coats[index];
    expect(sprite.getAttribute("aria-label")).toContain(displayName(id));
    expect(displayName(id)).toContain("Husky Viajante");
    expect(sprite.getAttribute("shape-rendering")).toBe("crispEdges");
    for (const part of [
      "tail",
      "earNear",
      "earFar",
      "pawNear",
      "pawFar",
      "eyes",
      "muzzle",
    ]) {
      expect(
        sprite.querySelector(`[data-husky-layer="${part}"] path`),
      ).toBeTruthy();
    }
    expect(
      sprite.querySelector(`[data-husky-layer="body"] [fill="${coat.color}"]`),
    ).toBeTruthy();
    expect(
      sprite.querySelector("[data-husky-layer] path:not([fill])"),
    ).toBeNull();
  });
});

it.each(owlPaths)(
  "keeps all seven poses on the $label path",
  ({ value: path }) => {
    const { container } = show(
      <>
        {Array.from({ length: 7 }, (_, i) => (
          <PetArt
            key={i}
            species="husky-nori"
            stage={i + 1}
            appearance={{ path }}
          />
        ))}
      </>,
    );
    const poses = container.querySelectorAll(".hero-body");
    expect(poses.length).toBe(7);
    poses.forEach((pose, i) => {
      expect(pose.getAttribute("data-rank")).toBe(String(i + 1));
      expect(pose.getAttribute("data-pose")).toBeTruthy();
      expect(pose.querySelector(".husky-face")).toBeTruthy();
    });
  },
);

it("rests ears and tail while asleep and stops all husky motion after death", () => {
  expect(
    huskyMotion("neutral", "IDLE")["& .husky-tail"].animation,
  ).toBeTruthy();
  expect(
    huskyMotion("neutral", "SLEEPING")["& .husky-tail"].animation,
  ).toBeUndefined();
  expect(huskyMotion("dead", "IDLE")).toEqual({});
  const { container } = show(
    <PetArt species="husky-nori" activity="SLEEPING" />,
  );
  expect(container.querySelector('[data-eye-state="closed"]')).toBeTruthy();
});

it("offers only available coats and recruits the selected husky", () => {
  const select = vi.fn();
  show(
    <PetPicker
      availableSpecies={["nori", "husky-nori", "husky-noa"]}
      onSelect={select}
    />,
  );
  click("Huskies");
  expect(screen.queryByText("Canela")).toBeNull();
  fireEvent.click(screen.getByText("Sombra"));
  click("Começar com Sombra");
  expect(select).toHaveBeenCalledWith("husky-noa");
});

it("previews activities locally then saves only the visual on the selected owl", async () => {
  const action = vi.fn().mockResolvedValue(true);
  const close = vi.fn();
  const pet = {
    id: 27,
    species: "luma",
    alternateSpecies: "husky-luma",
    stage: 3,
  };
  show(<VisualPicker pet={pet} action={action} onClose={close} />);
  click("Husky");
  for (const [label, state] of [
    ["Treinar", "TRAINING"],
    ["Dormir", "SLEEPING"],
    ["Comer", "EATING"],
    ["Comemorar", "CELEBRATING"],
    ["Repouso", "IDLE"],
  ]) {
    click("Prévia: " + label);
    expect(
      document.querySelectorAll(`svg[data-animal][data-activity="${state}"]`)
        .length,
    ).toBe(2);
  }
  expect(action).not.toHaveBeenCalled();
  expect(visualOf(pet)).toBe("luma");
  click("Usar husky");
  await waitFor(() => expect(close).toHaveBeenCalledOnce());
  expect(action).toHaveBeenCalledWith(
    "pet/27/visual",
    "PUT",
    { species: "husky-luma" },
    expect.any(String),
  );
});

it("restores the correct owl and keeps the dialog open on a failed save", async () => {
  const action = vi.fn().mockResolvedValue(false),
    close = vi.fn();
  const pet = { id: 5, species: "luma", visualSpecies: "husky-luma", stage: 2 };
  show(<VisualPicker pet={pet} action={action} onClose={close} />);
  click("Coruja");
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

it("changes the coat while retaining the selected gear and career", async () => {
  const action = vi.fn().mockResolvedValue(true),
    close = vi.fn();
  const pet = {
    id: 8,
    species: "nori",
    visualSpecies: "husky-nori",
    stage: 3,
    appearance: { path: "MAGE", headAccessory: "CROWN" },
  };
  show(<OwlCustomizer pet={pet} action={action} onClose={close} />);
  expect(screen.getByText("Guarda-roupa do husky")).toBeTruthy();
  click("Pelagem #B56240");
  click("Salvar aparência");
  await waitFor(() => expect(close).toHaveBeenCalledOnce());
  expect(action).toHaveBeenCalledWith(
    "pet/8/appearance",
    "PUT",
    expect.objectContaining({
      featherColor: "#B56240",
      path: "MAGE",
      headAccessory: "CROWN",
    }),
    expect.any(String),
  );
});
