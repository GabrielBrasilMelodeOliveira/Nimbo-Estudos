import { it, expect, vi, afterEach } from "vitest";
import { screen, render, act, fireEvent, within } from "@testing-library/react";
import { ThemeProvider } from "@mui/material";
import { theme } from "../src/shared/theme/theme.js";
import * as transport from "../src/shared/services/api.js";
import { FocusTimerProvider } from "../src/shared/hooks/FocusTimerContext.jsx";
import FocusTimerOverlay from "../src/shared/components/focus/FocusTimerOverlay.jsx";
import StudyHub from "../src/pages/studyHub/StudyHub.jsx";
import Notebook from "../src/pages/studyHub/components/Notebook.jsx";

const topic = {
  id: 1,
  title: "Ordenação",
  discipline: { id: 11, name: "Computação" },
};
const other = {
  id: 2,
  title: "Crase",
  discipline: { id: 22, name: "Português" },
};
const third = { id: 3, title: "Grafos", discipline: topic.discipline };
const data = {
  topics: [topic, other, third],
  disciplines: [topic.discipline, other.discipline],
  materials: [
    { id: 1, title: "Algoritmos", textContent: "Merge sort", topic },
    { id: 2, title: "Gramática", textContent: "Regência", topic: other },
  ],
  "study-sessions": [{ topic, studyDate: "2026-11-04", durationSeconds: 600 }],
  questions: [
    {
      topic,
      total: 8,
      correct: 6,
      date: "2026-11-04",
      focusDurationSeconds: 600,
    },
    { topic: other, total: 1, correct: 0, date: "2026-11-04" },
  ],
  "error-notes": [
    {
      topic,
      id: 1,
      source: "Simulado 1",
      trap: "Troca de índices",
      createdAt: "2026-11-04",
    },
    { topic: other, id: 2, source: "Fora do filtro", createdAt: "2026-11-04" },
  ],
};
function setup(resources = data) {
  const request = vi
    .spyOn(transport, "api")
    .mockResolvedValue({ content: "Primeiro resumo", revision: 3 });
  const action = vi.fn().mockResolvedValue(true);
  render(
    <ThemeProvider theme={theme}>
      <FocusTimerProvider data={resources} action={action}>
        <StudyHub
          data={resources}
          action={action}
          focusTopicId="1"
          navigate={vi.fn()}
        />
        <FocusTimerOverlay page="hub" action={action} />
      </FocusTimerProvider>
    </ThemeProvider>,
  );
  return { request, action };
}
const button = (name) => screen.getByRole("button", { name });
const select = (name) => fireEvent.click(screen.getByRole("tab", { name }));
afterEach(() => {
  vi.useRealTimers();
  sessionStorage.clear();
  localStorage.clear();
});
it("keeps the reader and the notebook while inspecting errors and history for just one subject", async () => {
  setup();
  const field = await screen.findByLabelText("Anotações do assunto");
  const reader = screen.getByText("Merge sort");
  expect(screen.queryByText("Regência")).toBeNull();
  fireEvent.change(field, { target: { value: "Resumo local" } });
  select("Erros");
  expect(screen.getByText("Troca de índices")).toBeTruthy();
  expect(screen.queryByText("Fora do filtro")).toBeNull();
  select("Histórico");
  const history = within(screen.getByRole("tabpanel", { name: "Histórico" }));
  expect(history.getByText("75%")).toBeTruthy();
  expect(history.getByText("0h 10m")).toBeTruthy();
  select("Anotações");
  expect(field.value).toBe("Resumo local");
  expect(screen.getByText("Merge sort")).toBe(reader);
});
it("keeps a conflicting draft and never overwrites another session", async () => {
  const request = vi
    .spyOn(transport, "api")
    .mockResolvedValueOnce({ content: "A", revision: 1 })
    .mockRejectedValueOnce(Object.assign(new Error(), { status: 409 }));
  render(
    <ThemeProvider theme={theme}>
      <Notebook topic={topic} />
    </ThemeProvider>,
  );
  const field = await screen.findByLabelText("Anotações do assunto");
  fireEvent.change(field, { target: { value: "B" } });
  fireEvent.click(button("Salvar anotações"));
  await screen.findByText(/Há outra versão/);
  expect(field.value).toBe("B");
  expect(request).toHaveBeenLastCalledWith("topics/1/notebook", "PUT", {
    content: "B",
    revision: 1,
  });
});
it("transfers answers and elapsed time to a single question session in the hub", async () => {
  vi.useFakeTimers();
  const { action } = setup();
  await act(async () => {});
  fireEvent.click(button("Questões"));
  fireEvent.click(button("Iniciar"));
  act(() => vi.advanceTimersByTime(5000));
  fireEvent.click(button(/Acertos/));
  fireEvent.click(button(/Erros/));
  fireEvent.click(button("Finalizar com 2 questões"));
  await act(async () => fireEvent.click(button("Salvar sessão")));
  expect(action).toHaveBeenCalledTimes(1);
  expect(action.mock.calls[0][2]).toMatchObject({
    correct: 1,
    total: 2,
    topicId: 1,
    durationSeconds: 5,
  });
});
it("preserves edits made while the previous save is in flight", async () => {
  let finish;
  const request = vi
    .spyOn(transport, "api")
    .mockResolvedValueOnce({ content: "", revision: null })
    .mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finish = resolve;
        }),
    )
    .mockResolvedValueOnce({ content: "Resumo completo", revision: 1 });
  render(<Notebook topic={topic} />);
  const field = await screen.findByLabelText("Anotações do assunto");
  fireEvent.change(field, { target: { value: "Resumo" } });
  fireEvent.click(button("Salvar anotações"));
  fireEvent.change(field, { target: { value: "Resumo completo" } });
  await act(async () => finish({ content: "Resumo", revision: 0 }));
  expect(field.value).toBe("Resumo completo");
  await act(async () => fireEvent.click(button("Salvar anotações")));
  expect(request).toHaveBeenLastCalledWith("topics/1/notebook", "PUT", {
    content: "Resumo completo",
    revision: 0,
  });
  expect(screen.getByText("Salvo")).toBeTruthy();
});
it("opens a new flashcard from a notebook selection without changing the note", async () => {
  setup();
  const field = await screen.findByLabelText("Anotações do assunto");
  field.focus();
  field.setSelectionRange(9, 15);
  fireEvent.select(field);
  fireEvent.click(button("Criar flashcard"));
  const answer = await screen.findByRole("textbox", { name: /Resposta/ });
  expect(answer.value).toBe("resumo");
  expect(field.value).toBe("Primeiro resumo");
});
it("can unlink an error directly in the hub without deleting the note", async () => {
  const { action } = setup();
  await screen.findByLabelText("Anotações do assunto");
  select("Erros");
  fireEvent.click(button("Desvincular dos flashcards"));
  expect(action).toHaveBeenCalledWith(
    "flashcards/1/link",
    "PATCH",
    { enabled: false },
    expect.any(String),
  );
});

function addGraphs() {
  fireEvent.click(button("Adicionar assuntos"));
  const modal = within(screen.getByRole("dialog"));
  const input = modal.getByRole("combobox");
  fireEvent.mouseDown(input);
  expect(screen.queryByRole("option", { name: "Crase" })).toBeNull();
  fireEvent.click(screen.getByRole("option", { name: "Grafos" }));
  fireEvent.keyDown(input, { key: "Escape" });
  fireEvent.click(modal.getByRole("button", { name: "Aplicar seleção" }));
}

it("opens multiple topics before starting and keeps the running theory timer through topic switches", async () => {
  vi.useFakeTimers();
  const { action } = setup();
  await act(async () => {});
  fireEvent.click(button("Teoria"));
  addGraphs();
  fireEvent.click(button("Iniciar"));
  act(() => vi.advanceTimersByTime(2000));
  await act(async () => fireEvent.click(button("Grafos")));
  expect(screen.queryByText("Merge sort")).toBeNull();
  expect(screen.queryByText("Voltar ao estudo")).toBeNull();
  act(() => vi.advanceTimersByTime(3000));
  fireEvent.click(button("Finalizar"));
  expect(within(screen.getByRole("dialog")).getByText("00:00:03")).toBeTruthy();
  expect(within(screen.getByRole("dialog")).getByText("00:00:02")).toBeTruthy();
  await act(async () => fireEvent.click(button("Salvar sessão")));
  expect(action).toHaveBeenCalledTimes(1);
  expect(action).toHaveBeenCalledWith(
    "study-sessions/split",
    "POST",
    expect.objectContaining({
      topicIds: [1, 3],
      disciplineId: 11,
      durationSeconds: 5,
    }),
    expect.any(String),
  );
  expect(button("Confirmar e avançar")).toBeTruthy();
});

it("adds a topic during a question session and saves independent counts in a single request", async () => {
  vi.useFakeTimers();
  const { action } = setup();
  await act(async () => {});
  fireEvent.click(button("Questões"));
  fireEvent.click(button("Iniciar"));
  act(() => vi.advanceTimersByTime(5000));
  fireEvent.click(button(/Acertos/));
  addGraphs();
  await act(async () => fireEvent.click(button("Grafos")));
  expect(button("Acertos · 0 +")).toBeTruthy();
  fireEvent.click(button(/Erros/));
  await act(async () => fireEvent.click(button(/Ordenação · 1/)));
  expect(button("Acertos · 1 +")).toBeTruthy();
  fireEvent.click(button("Finalizar com 2 questões"));
  const modal = within(screen.getByRole("dialog"));
  expect(modal.getByText("00:00:03")).toBeTruthy();
  expect(modal.getByText("00:00:02")).toBeTruthy();
  await act(async () => fireEvent.click(button("Salvar sessão")));
  expect(action).toHaveBeenCalledTimes(1);
  expect(action).toHaveBeenCalledWith(
    "questions/split",
    "POST",
    expect.objectContaining({
      durationSeconds: 5,
      disciplineId: 11,
      results: [
        { topicId: 1, total: 1, correct: 1, notes: "" },
        { topicId: 3, total: 1, correct: 0, notes: "" },
      ],
    }),
    expect.any(String),
  );
  expect(button("Acertos · 0 +")).toBeTruthy();
});

it("sums the selected topics and only counts question time once", async () => {
  setup({
    ...data,
    "daily-progress": { date: "2026-11-04" },
    "study-sessions": [
      ...data["study-sessions"],
      {
        topic: third,
        durationSeconds: 3000,
        kind: "QUESTIONS",
        studyDate: "2026-10-29",
      },
      { topic: other, durationSeconds: 450, studyDate: "2026-11-04" },
      { topic: null, durationSeconds: 450, studyDate: "2026-11-04" },
    ],
    questions: [
      ...data.questions,
      {
        topic: third,
        total: 2,
        correct: 1,
        focusDurationSeconds: 3000,
        date: "2026-10-29",
      },
    ],
  });
  await screen.findByLabelText("Anotações do assunto");
  const stats = () =>
    within(
      screen.getByRole("group", {
        name: "Histórico dos assuntos selecionados",
      }),
    );
  expect(button("Hoje").getAttribute("aria-pressed")).toBe("true");
  expect(stats().getByText("0h 10m")).toBeTruthy();
  expect(stats().getByText("6 acertos")).toBeTruthy();
  expect(stats().getByText("2 erros")).toBeTruthy();
  addGraphs();
  expect(stats().getByText("Em 2 assuntos")).toBeTruthy();
  expect(stats().getByText("0h 10m")).toBeTruthy();
  expect(stats().getByText("6 acertos")).toBeTruthy();
  fireEvent.click(button("7 dias"));
  expect(stats().getByText("1h 00m")).toBeTruthy();
  expect(stats().getByText("7 acertos")).toBeTruthy();
  expect(stats().getByText("3 erros")).toBeTruthy();
  expect(stats().getByText("70%")).toBeTruthy();
  await act(async () => fireEvent.click(button("Grafos")));
  expect(button("7 dias").getAttribute("aria-pressed")).toBe("true");
  expect(stats().getByText("1h 00m")).toBeTruthy();
});

it("filters saved time and questions together up to the study day without changing the counter", async () => {
  const dates = [
    "2026-01-04",
    "2025-12-29",
    "2025-12-06",
    "2024-01-01",
    "2026-01-05",
  ];
  setup({
    ...data,
    "daily-progress": { date: dates[0] },
    "study-sessions": dates.map((studyDate) => ({
      topic,
      studyDate,
      durationSeconds: 600,
    })),
    questions: dates.map((date, i) => ({ topic, date, total: 4, correct: i })),
  });
  await screen.findByLabelText("Anotações do assunto");
  fireEvent.click(button(/Acertos ·/));
  const stats = within(
    screen.getByRole("group", { name: "Histórico dos assuntos selecionados" }),
  );
  for (const [period, time, count, correct, wrong] of [
    ["Hoje", "0h 10m", "4", "0 acertos", "4 erros"],
    ["7 dias", "0h 20m", "8", "1 acerto", "7 erros"],
    ["30 dias", "0h 30m", "12", "3 acertos", "9 erros"],
    ["Todo o período", "0h 40m", "16", "6 acertos", "10 erros"],
    ["Hoje", "0h 10m", "4", "0 acertos", "4 erros"],
  ]) {
    fireEvent.click(button(period));
    expect(button(period).getAttribute("aria-pressed")).toBe("true");
    for (const value of [time, count, correct, wrong])
      expect(stats.getByText(value)).toBeTruthy();
    expect(button("Acertos · 1 +")).toBeTruthy();
  }
});
it("recovers from incomplete notebook responses and keeps the unsaved draft", async () => {
  vi.spyOn(transport, "api")
    .mockResolvedValueOnce({})
    .mockResolvedValueOnce({ content: "", revision: null })
    .mockResolvedValueOnce(null);
  render(<Notebook topic={topic} />);
  fireEvent.click(await screen.findByText("Tentar novamente"));
  const field = await screen.findByLabelText("Anotações do assunto");
  fireEvent.change(field, { target: { value: "Meu rascunho" } });
  fireEvent.click(button("Salvar anotações"));
  expect(await screen.findByText(/incompletas/)).toBeTruthy();
  expect(field.value).toBe("Meu rascunho");
  expect(screen.getByText("Rascunho")).toBeTruthy();
});
