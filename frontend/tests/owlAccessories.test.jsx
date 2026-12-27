import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { ThemeProvider } from "@mui/material";
import { theme } from "../src/shared/theme/theme.js";
import OwlCustomizer from "../src/pages/collection/components/OwlCustomizer.jsx";
import PixelOwl from "../src/shared/components/pet/PixelOwl.jsx";
import { PetArt } from "../src/shared/components/Pet.jsx";
import {
  owlDefaults,
  resolveOwlAppearance,
} from "../src/shared/components/pet/owlAppearance.js";
import { spriteAccessories } from "../src/shared/components/pet/spriteAccessories.js";

const outfit = {
  ...owlDefaults,
  headAccessory: "H_WIZARD_BLUE",
  bodyAccessory: "B_BLUE",
  weaponAccessory: "W_STAFF_MAGE",
  offhandAccessory: "S_KNIGHT_BLUE",
};

it("reserves headroom for imported hats in elevated and rotated poses", () => {
  const { rerender } = render(
    <PetArt stage={7} appearance={{ ...outfit, path: "MAGE" }} />,
  );
  expect(screen.getByRole("img").getAttribute("viewBox")).toBe("-9 -18 74 91");
  rerender(<PetArt stage={7} appearance={outfit} mood="dead" />);
  expect(screen.getByRole("img").getAttribute("viewBox")).toBe("-18 -18 96 96");
});

it("ships all 101 original CC0 sprites with matching server allowlists and transparent PNG payloads", () => {
  const server = readFileSync(
    "../backend/src/main/java/br/com/concursoti/companions/types/CompanionAccessories.java",
    "utf8",
  );
  expect(
    new Set(spriteAccessories.map((accessory) => accessory.value)).size,
  ).toBe(101);
  for (const [slot, count] of Object.entries({
    headAccessory: 43,
    bodyAccessory: 11,
    weaponAccessory: 27,
    offhandAccessory: 20,
  })) {
    expect(
      spriteAccessories.filter((accessory) => accessory.slot === slot),
    ).toHaveLength(count);
    const serverSlot = server
      .split(
        `Set<String> ${slot.replace("Accessory", "").toUpperCase()} = Set.of(`,
      )[1]
      .split(");")[0];
    for (const accessory of spriteAccessories.filter(
      (item) => item.slot === slot,
    )) {
      expect(serverSlot).toContain(`"${accessory.value}"`);
      expect(accessory.value.length).toBeLessThanOrEqual(16);
      const data = Buffer.from(accessory.dataUrl.split(",")[1], "base64");
      expect(data.subarray(1, 4).toString()).toBe("PNG");
      expect(
        [4, 6].includes(data[25]) || data.includes(Buffer.from("tRNS")),
      ).toBe(true);
      expect(
        createHash("sha1")
          .update(`blob ${data.length}\0`)
          .update(data)
          .digest("hex"),
      ).toBe(accessory.gitBlobSha);
      expect(resolveOwlAppearance({ [slot]: accessory.value })[slot]).toBe(
        accessory.value,
      );
      const svg = renderToStaticMarkup(
        <svg>
          <PixelOwl
            rank={1}
            mood="neutral"
            appearance={{ ...owlDefaults, [slot]: accessory.value }}
          />
        </svg>,
      );
      expect(svg).toContain(`data-sprite-accessory="${accessory.value}"`);
    }
  }
});

it("keeps imported outfits attached to the animated layers through every class evolution", () => {
  for (const path of ["WARRIOR", "MAGE", "RANGER"]) {
    for (let rank = 1; rank <= 7; rank++) {
      const markup = renderToStaticMarkup(
        <svg>
          <PixelOwl
            rank={rank}
            mood="neutral"
            appearance={{ ...outfit, path }}
          />
        </svg>,
      );
      const document = new DOMParser().parseFromString(markup, "image/svg+xml");
      expect(document.querySelectorAll("[data-sprite-accessory]")).toHaveLength(
        4,
      );
      expect(
        document.querySelector(
          '.hero-head [data-accessory-slot="headAccessory"]',
        ),
      ).toBeTruthy();
      expect(
        document.querySelector(
          '.hero-cape [data-accessory-slot="bodyAccessory"]',
        ),
      ).toBeTruthy();
      expect(
        document.querySelector(
          '.hero-weapon [data-accessory-slot="weaponAccessory"]',
        ),
      ).toBeTruthy();
      expect(
        document.querySelector('[data-equipment="class-mantle"]'),
      ).toBeNull();
      expect(
        document.querySelector(
          '[data-equipment="sword"], [data-equipment="staff"], [data-equipment="bow"], [data-equipment="shield"]',
        ),
      ).toBeNull();
      expect(document.querySelector(".hero-eye-foundation")).toBeTruthy();
      if (rank >= 3)
        expect(document.querySelector(`[data-armor="${path}"]`)).toBeTruthy();
      if (path === "RANGER" && rank >= 3)
        expect(
          document.querySelector('[data-equipment="quiver"]'),
        ).toBeTruthy();
    }
  }
});

it("replaces weapon and shield independently, preserves defaults and hides equipment for care scenes", () => {
  const { container, rerender } = render(
    <svg>
      <PixelOwl
        rank={7}
        mood="neutral"
        appearance={{ ...owlDefaults, weaponAccessory: "W_SPEAR" }}
      />
    </svg>,
  );
  expect(container.querySelector('[data-equipment="sword"]')).toBeNull();
  expect(container.querySelector('[data-equipment="shield"]')).toBeTruthy();
  rerender(
    <svg>
      <PixelOwl
        rank={7}
        mood="neutral"
        appearance={{ ...owlDefaults, offhandAccessory: "S_LGOLD" }}
      />
    </svg>,
  );
  expect(container.querySelector('[data-equipment="sword"]')).toBeTruthy();
  expect(container.querySelector('[data-equipment="shield"]')).toBeNull();
  for (const activity of ["TRAINING", "EATING", "SLEEPING"]) {
    rerender(
      <svg>
        <PixelOwl
          rank={7}
          mood="neutral"
          appearance={outfit}
          activity={activity}
        />
      </svg>,
    );
    expect(
      container.querySelector(
        '[data-accessory-slot="weaponAccessory"], [data-accessory-slot="offhandAccessory"]',
      ),
    ).toBeNull();
    expect(
      container.querySelector('[data-accessory-slot="headAccessory"]') !== null,
    ).toBe(activity === "EATING");
  }
  rerender(
    <svg>
      <PixelOwl rank={7} mood="neutral" appearance={outfit} />
    </svg>,
  );
  expect(container.querySelectorAll("[data-sprite-accessory]")).toHaveLength(4);
  expect(
    resolveOwlAppearance({
      weaponAccessory: "S_LGOLD",
      offhandAccessory: "W_SPEAR",
    }),
  ).toEqual(owlDefaults);
});

it("searches thumbnails by name and persists the four independent accessory choices", async () => {
  const user = userEvent.setup();
  const action = vi.fn().mockResolvedValue(true);
  const onClose = vi.fn();
  const pet = {
    id: 4,
    species: "nori",
    stage: 1,
    level: 1,
    xp: 0,
    appearance: owlDefaults,
  };
  render(
    <ThemeProvider theme={theme}>
      <OwlCustomizer pet={pet} action={action} onClose={onClose} />
    </ThemeProvider>,
  );
  for (const [field, search, label] of [
    ["Acessório de cabeça", "arcano azul", "Chapéu arcano azul"],
    ["Acessório do corpo", "capa azul", "Capa azul"],
    ["Arma", "dourado", "Cajado dourado"],
    ["Escudo ou objeto", "azul e ouro", "Escudo azul e ouro"],
  ]) {
    const input = screen.getByRole("combobox", { name: field });
    await user.clear(input);
    await user.type(input, search);
    await user.click(screen.getByRole("option", { name: label, exact: true }));
  }
  fireEvent.click(screen.getByRole("button", { name: "Salvar aparência" }));
  await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
  expect(action).toHaveBeenCalledWith(
    "pet/4/appearance",
    "PUT",
    outfit,
    expect.any(String),
  );
});
