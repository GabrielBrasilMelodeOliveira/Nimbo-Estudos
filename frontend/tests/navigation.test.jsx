import React from "react";
import { it, expect, vi } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider, GlobalStyles } from "@mui/material";
import { version } from "../package.json";
import App from "../src/App.jsx";
import * as apiService from "../src/shared/services/api.js";
import { theme } from "../src/shared/theme/theme.js";
import { globalStyles } from "../src/shared/theme/globalStyles.js";

it("opens independent flashcards below Study and identifies the running release", async () => {
  vi.spyOn(apiService, "api").mockImplementation(async (path) => {
    const resources = {
      plan: { name: "Concurso de teste" },
      dashboard: {},
      analytics: {},
      pet: null,
    };
    return Object.hasOwn(resources, path) ? resources[path] : [];
  });
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  render(
    <ThemeProvider theme={theme}>
      <GlobalStyles styles={globalStyles} />
      <App />
    </ThemeProvider>,
  );
  const user = userEvent.setup();
  await screen.findByText("Pronto para começar?");
  expect(screen.getByText(`Nimbo v${version}`)).toBeTruthy();
  const navigation = screen.getByRole("navigation");
  const labels = within(navigation)
    .getAllByRole("button")
    .map((button) => button.textContent);
  expect(labels.indexOf("Flashcards")).toBe(labels.indexOf("Estudar") + 1);
  await user.click(
    within(navigation).getByRole("button", { name: "Flashcards", exact: true }),
  );
  await screen.findByText(
    "Crie seu primeiro flashcard ou registre um erro no caderno para começar.",
  );
  await user.click(
    screen.getByRole("button", { name: "Abrir caderno de erros" }),
  );
  expect(
    await screen.findByRole("button", { name: "Anotar erro" }),
  ).toBeTruthy();
  expect(screen.queryByText("Atualizar fila")).toBeNull();
});
it("keeps one visible companion and a single heartbeat while moving into the study hub", async () => {
  vi.useFakeTimers();
  try {
    vi.spyOn(document, "hidden", "get").mockReturnValue(false);
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    const discipline = { id: 1, name: "Português" };
    const pet = {
      id: 9,
      species: "nori",
      stage: 1,
      care: { dead: false },
      vitals: { activity: "TRAINING", trainingSeconds: 0 },
    };
    const request = vi.spyOn(apiService, "api").mockImplementation(
      async (path) =>
        ({
          plan: { name: "Teste" },
          pet,
          "pet/9/presence": pet,
          topics: [{ id: 1, title: "Crase", discipline }],
          disciplines: [discipline],
          "topics/1/notebook": { content: "", revision: null },
          dashboard: {},
          analytics: {},
        })[path] ?? [],
    );
    render(
      <ThemeProvider theme={theme}>
        <App />
      </ThemeProvider>,
    );
    await act(async () => {});
    const orb = screen.getByRole("button", { name: "Abrir companheiro Nimbo" });
    fireEvent.click(
      within(screen.getByRole("navigation")).getByRole("button", {
        name: "Central de estudos",
      }),
    );
    await act(async () => {});
    expect(screen.getByLabelText("Anotações do assunto")).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Abrir companheiro Nimbo" }),
    ).toBe(orb);
    await act(async () => vi.advanceTimersByTime(15000));
    expect(
      request.mock.calls.filter(([path]) => path === "pet/9/presence"),
    ).toHaveLength(2);
  } finally {
    vi.useRealTimers();
  }
});
