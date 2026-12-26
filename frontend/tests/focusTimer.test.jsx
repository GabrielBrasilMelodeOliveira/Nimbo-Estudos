import AccountMenu from "../src/shared/components/account/AccountMenu.jsx";
import {
  activateAccount,
  accountSessionStorage,
} from "../src/shared/utils/accountStorage.js";
import { focusStorageKey } from "../src/shared/utils/focusClock.js";
import React, { useState } from "react";
import { it, expect, vi, afterEach } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { ThemeProvider } from "@mui/material";
import { theme } from "../src/shared/theme/theme.js";
import { FocusTimerProvider } from "../src/shared/hooks/FocusTimerContext.jsx";
import FocusTimer from "../src/shared/components/focus/FocusTimer.jsx";
import FocusTimerOverlay from "../src/shared/components/focus/FocusTimerOverlay.jsx";
const discipline = { id: 1, name: "Java" };
const data = {
  disciplines: [discipline],
  topics: [
    { id: 2, title: "Transações", discipline },
    { id: 3, title: "Índices", discipline },
  ],
};
afterEach(() => {
  vi.useRealTimers();
  sessionStorage.clear();
  activateAccount(null);
});
function Harness({ action, kind }) {
  const [page, setPage] = useState(kind === "THEORY" ? "cycle" : "questions");
  return (
    <ThemeProvider theme={theme}>
      <FocusTimerProvider data={data} action={action}>
        <button onClick={() => setPage("dashboard")}>Outra página</button>
        {page !== "dashboard" && (
          <FocusTimer
            data={data}
            kind={kind}
            focusDisciplineId="1"
            focusTopicId={kind === "QUESTIONS" ? "2" : ""}
          />
        )}
        <FocusTimerOverlay page={page} navigate={setPage} action={action} />
      </FocusTimerProvider>
    </ThemeProvider>
  );
}
it.each(["THEORY", "QUESTIONS"])(
  "keeps %s running across navigation and saves from the floating clock",
  async (kind) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-19T12:00:00"));
    sessionStorage.clear();
    const action = vi.fn().mockResolvedValueOnce(false).mockResolvedValue(true);
    render(<Harness kind={kind} action={action} />);
    fireEvent.click(screen.getByRole("button", { name: "Iniciar estudo" }));
    act(() => vi.advanceTimersByTime(3000));
    fireEvent.click(screen.getByRole("button", { name: "Outra página" }));
    act(() => vi.advanceTimersByTime(2000));
    expect(
      within(
        screen.getByRole("region", { name: "Cronômetro em andamento" }),
      ).getByText("00:00:05"),
    ).toBeTruthy();
    fireEvent.click(
      screen.getByRole("button", { name: "Finalizar e registrar" }),
    );
    if (kind === "QUESTIONS") {
      fireEvent.change(
        screen.getByRole("spinbutton", { name: "Questões resolvidas" }),
        { target: { value: "10" } },
      );
      fireEvent.change(screen.getByRole("spinbutton", { name: "Acertos" }), {
        target: { value: "7" },
      });
    }
    await act(async () =>
      fireEvent.click(screen.getByRole("button", { name: "Salvar sessão" })),
    );
    expect(
      screen.getByRole("dialog", { name: "Registrar sessão de foco" }),
    ).toBeTruthy();
    act(() => vi.advanceTimersByTime(5000));
    await act(async () =>
      fireEvent.click(screen.getByRole("button", { name: "Salvar sessão" })),
    );
    expect(action).toHaveBeenLastCalledWith(
      kind === "THEORY" ? "study-sessions" : "questions",
      "POST",
      expect.objectContaining({
        durationSeconds: 5,
        ...(kind === "THEORY"
          ? { kind: "THEORY", disciplineId: 1 }
          : { topicId: 2, total: 10, correct: 7 }),
      }),
      expect.any(String),
    );
    expect(
      screen.queryByRole("region", { name: "Cronômetro em andamento" }),
    ).toBeNull();
  },
);

it("persists a paused draft before logout changes the active account", async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-11-21T12:00:00Z"));
  activateAccount({ id: "one" });
  let savedClock;
  const logout = vi.fn(async () => {
    savedClock = JSON.parse(accountSessionStorage.getItem(focusStorageKey));
    activateAccount({ id: "two" });
  });
  render(
    <ThemeProvider theme={theme}>
      <FocusTimerProvider data={data} action={vi.fn()}>
        <FocusTimer data={data} kind="THEORY" focusDisciplineId="1" />
        <AccountMenu
          account={{ id: "one", name: "Ana", email: "ana@example.test" }}
          onLogout={logout}
        />
      </FocusTimerProvider>
    </ThemeProvider>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Iniciar estudo" }));
  act(() => vi.advanceTimersByTime(3000));
  fireEvent.click(screen.getByRole("button", { name: "Sua conta: Ana" }));
  fireEvent.click(screen.getByRole("menuitem", { name: "Sair da conta" }));
  await act(async () =>
    fireEvent.click(screen.getByRole("button", { name: "Sair" })),
  );
  expect(savedClock).toMatchObject({
    elapsedMs: 3000,
    runningSince: null,
    disciplineId: "1",
  });
  expect(accountSessionStorage.getItem(focusStorageKey)).toBeNull();
});

it("can add a second topic on finish and send the exact elapsed time once", async () => {
  vi.useFakeTimers();
  const action = vi.fn().mockResolvedValue(true);
  render(<Harness kind="THEORY" action={action} />);
  const click = (name) => fireEvent.click(screen.getByRole("button", { name }));
  function choose(scope, title) {
    const field = scope.getByRole("combobox", { name: "Assuntos (opcional)" });
    fireEvent.mouseDown(field);
    fireEvent.click(screen.getByRole("option", { name: title }));
    fireEvent.keyDown(field, { key: "Escape" });
  }
  choose(screen, "Transações");
  click("Iniciar estudo");
  act(() => vi.advanceTimersByTime(5000));
  click("Finalizar e registrar");
  const dialog = within(screen.getByRole("dialog"));
  choose(dialog, "Índices");
  expect(dialog.getByText("00:00:03")).toBeTruthy();
  expect(dialog.getByText("00:00:02")).toBeTruthy();
  await act(async () => click("Salvar sessão"));
  expect(action).toHaveBeenCalledTimes(1);
  expect(action).toHaveBeenCalledWith(
    "study-sessions/split",
    "POST",
    expect.objectContaining({
      disciplineId: 1,
      topicIds: [2, 3],
      durationSeconds: 5,
    }),
    expect.any(String),
  );
  expect(screen.getByText("Confirmar e avançar")).toBeTruthy();
});
