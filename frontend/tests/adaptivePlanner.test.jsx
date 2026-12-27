import { it, expect, vi, afterEach } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  act,
  within,
} from "@testing-library/react";
import { ThemeProvider } from "@mui/material";
import { theme } from "../src/shared/theme/theme.js";
import NextStudy from "../src/pages/dashboard/sections/NextStudy.jsx";
import { FocusTimerProvider } from "../src/shared/hooks/FocusTimerContext.jsx";
import FocusTimerOverlay from "../src/shared/components/focus/FocusTimerOverlay.jsx";
import QuestionCounter from "../src/pages/questions/components/QuestionCounter.jsx";

const discipline = { id: 2, name: "Português" };
const topic = { id: 3, title: "Crase", discipline, theoryDone: true };
const data = {
  topics: [topic],
  disciplines: [discipline],
  "daily-progress": { date: "2026-11-16" },
  plan: { weeklyGoalMinutes: 30, availableMinutes: [30, 0, 0, 0, 0, 0, 0] },
};
const click = (name) => fireEvent.click(screen.getByRole("button", { name }));
afterEach(() => {
  vi.useRealTimers();
  sessionStorage.clear();
});
function setup(extra = {}) {
  const action = vi.fn().mockResolvedValue(true);
  const navigate = vi.fn();
  const model = { ...data, ...extra };
  render(
    <ThemeProvider theme={theme}>
      <FocusTimerProvider data={model} action={action}>
        <NextStudy
          data={model}
          action={action}
          navigate={navigate}
          greet="Olá"
        />
        <QuestionCounter topics={model.topics} action={action} />
        <FocusTimerOverlay
          page="dashboard"
          navigate={navigate}
          action={action}
        />
      </FocusTimerProvider>
    </ThemeProvider>,
  );
  return { action, navigate };
}
it("keeps planning read-only until an explicit selection and sends only fields accepted by the agenda", async () => {
  const { action } = setup();
  click("Plano adaptativo");
  const dialog = within(
    screen.getByRole("dialog", { name: "Plano adaptativo" }),
  );
  expect(dialog.getByText("Crase")).toBeTruthy();
  expect(action).not.toHaveBeenCalled();
  await act(async () =>
    fireEvent.click(dialog.getByRole("button", { name: "Adicionar" })),
  );
  expect(action).toHaveBeenCalledWith(
    "agenda/suggestions",
    "POST",
    [
      expect.objectContaining({
        topicId: 3,
        durationMinutes: 30,
        studyKind: "QUESTIONS",
        scheduledDate: "2026-11-16",
      }),
    ],
    expect.any(String),
  );
  expect(action.mock.calls[0][2][0].topic).toBeUndefined();
});
it("starts the recommended exercise, merges the tally into its timer and saves only once", async () => {
  vi.useFakeTimers();
  const { action, navigate } = setup();
  click("Iniciar próximo estudo");
  expect(navigate).toHaveBeenCalledWith("hub", {
    topicId: 3,
    studyKind: "QUESTIONS",
  });
  act(() => vi.advanceTimersByTime(5000));
  click("Abrir contador de questões");
  click(/Acertos/);
  click(/Erros/);
  click("Finalizar com o cronômetro");
  await act(async () => click("Salvar sessão"));
  expect(action).toHaveBeenCalledTimes(1);
  expect(action).toHaveBeenCalledWith(
    "questions",
    "POST",
    expect.objectContaining({
      topicId: 3,
      total: 2,
      correct: 1,
      durationSeconds: 5,
    }),
    expect.any(String),
  );
  expect(
    screen.getByRole("button", { name: "Abrir contador de questões" }),
  ).toBeTruthy();
});
it("completes the due review after theory instead of replacing its history", async () => {
  vi.useFakeTimers();
  const { action } = setup({
    reviews: [{ id: 11, topic, dueDate: "2026-11-12" }],
  });
  click("Iniciar próximo estudo");
  act(() => vi.advanceTimersByTime(5000));
  click("Finalizar e registrar");
  await act(async () => click("Salvar sessão"));
  await act(async () => click("Concluir e reagendar"));
  expect(action).toHaveBeenLastCalledWith(
    "reviews/11/complete",
    "PATCH",
    { level: 2 },
    expect.any(String),
  );
});

it("requires confirmation and moves the existing missed block with its version", async () => {
  const { action } = setup({
    agenda: [
      {
        id: 14,
        topic,
        category: "STUDY",
        title: topic.title,
        studyKind: "THEORY",
        durationMinutes: 20,
        scheduledDate: "2026-11-15",
        version: 4,
      },
    ],
  });
  click("Plano adaptativo");
  click("Reagendar bloco");
  expect(action).not.toHaveBeenCalled();
  await act(async () => click("Confirmar reagendamento"));
  expect(action).toHaveBeenCalledWith(
    "agenda/reschedule",
    "POST",
    { items: [{ id: 14, expectedVersion: 4 }], scheduledDate: "2026-11-16" },
    expect.any(String),
  );
});
it("restores the same tally after a reload, preserves it on cancel and consumes it on a successful save from the overlay", async () => {
  vi.useFakeTimers();
  setup();
  click("Iniciar próximo estudo");
  act(() => vi.advanceTimersByTime(5000));
  click("Abrir contador de questões");
  click(/Acertos/);
  click(/Erros/);
  cleanup();
  const { action } = setup();
  click("Finalizar e registrar");
  expect(screen.getByRole("spinbutton", { name: "Acertos" }).value).toBe("1");
  click("Fechar");
  click("Finalizar e registrar");
  expect(
    screen.getByRole("spinbutton", { name: "Questões resolvidas" }).value,
  ).toBe("2");
  await act(async () => click("Salvar sessão"));
  expect(action).toHaveBeenCalledTimes(1);
  expect(action.mock.calls[0][2]).toMatchObject({
    topicId: 3,
    correct: 1,
    total: 2,
    durationSeconds: 5,
  });
  expect(sessionStorage.getItem("nimbo-question-tally-v1")).toBeNull();
});
