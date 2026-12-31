import { it, expect, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ThemeProvider } from "@mui/material";
import { theme } from "../src/shared/theme/theme.js";
import QuestionCounter from "../src/pages/questions/components/QuestionCounter.jsx";
import { FlashcardDeck } from "../src/pages/flashcards/components/FlashcardDeck.jsx";
import MaterialPreview from "../src/pages/materials/components/MaterialPreview.jsx";

const show = (element) =>
  render(<ThemeProvider theme={theme}>{element}</ThemeProvider>);
const click = (name) => fireEvent.click(screen.getByRole("button", { name }));

it("keeps the tally until the result is saved for a topic", async () => {
  const action = vi.fn().mockResolvedValue(true);
  const topics = [
    { id: 3, title: "Crase", discipline: { id: 1, name: "Português" } },
  ];
  show(<QuestionCounter topics={topics} action={action} working={false} />);
  click("Abrir contador de questões");
  click(/Acertos/);
  click(/Erros/);
  click("Recolher contador");
  click("Abrir contador de questões");
  click("Salvar");
  fireEvent.mouseDown(screen.getAllByRole("combobox")[0]);
  fireEvent.click(screen.getByRole("option", { name: "Português" }));
  fireEvent.mouseDown(screen.getAllByRole("combobox")[1]);
  fireEvent.click(screen.getByRole("option", { name: "Crase" }));
  click("Salvar resultado");
  await waitFor(() =>
    expect(action).toHaveBeenCalledWith(
      "questions",
      "POST",
      expect.objectContaining({ correct: 1, total: 2, topicId: 3 }),
      expect.any(String),
    ),
  );
  expect(
    await screen.findByLabelText("Abrir contador de questões"),
  ).toBeTruthy();
});

it("opens the review in fullscreen and zooms a screenshot", () => {
  show(
    <FlashcardDeck
      model={{
        card: { questionImageId: "img", question: "Exemplo" },
        disciplines: [],
        disciplineId: "",
        total: 1,
        dueCount: 1,
        reviewed: 0,
      }}
    />,
  );
  click("Tela cheia");
  expect(document.querySelector(".MuiDialog-paperFullScreen")).toBeTruthy();
  click("Ampliar imagem da questão");
  click("Aumentar zoom");
  expect(screen.getByText("125%")).toBeTruthy();
});

it("renders text literally without executing HTML", () => {
  show(<MaterialPreview material={{ textContent: "<b>Texto</b>" }} />);
  expect(screen.getByText("<b>Texto</b>")).toBeTruthy();
});

it("reattaches the counter open or collapsed without clearing either tally", () => {
  show(<QuestionCounter dock topics={[]} action={vi.fn()} />);
  const handle = screen.getByLabelText("Mover contador");
  const dock = "Acoplar contador à barra";
  click("Abrir contador de questões");
  click(/Acertos/);
  click(/Erros/);
  fireEvent.keyDown(handle, { key: "ArrowDown" });
  click(dock);
  expect(screen.queryByLabelText(dock)).toBeNull();
  expect(screen.getByLabelText("Abrir contador de questões").textContent).toBe(
    "2",
  );
  fireEvent.keyDown(handle, { key: "ArrowLeft" });
  click(dock);
  click("Abrir contador de questões");
  expect(screen.getByText("Acertos · 1 +")).toBeTruthy();
  expect(screen.getByText("Erros · 1 +")).toBeTruthy();
  fireEvent.doubleClick(handle);
  expect(screen.queryByLabelText(dock)).toBeNull();
  click("Abrir contador de questões");
  fireEvent.keyDown(handle, { key: "Home" });
  expect(screen.getByLabelText("Abrir contador de questões").textContent).toBe(
    "2",
  );
});

it("snaps to the bar on release only when the grip is near its return button", () => {
  show(<QuestionCounter dock topics={[]} action={vi.fn()} />);
  const handle = screen.getByLabelText("Mover contador");
  click("Abrir contador de questões");
  const dock = screen.getByLabelText("Acoplar contador à barra");
  vi.spyOn(dock, "getBoundingClientRect").mockReturnValue({
    left: 700,
    right: 780,
    top: 12,
    bottom: 50,
  });
  function pointer(type, clientX, clientY) {
    const event = new MouseEvent(type, {
      bubbles: true,
      button: 0,
      clientX,
      clientY,
    });
    Object.defineProperty(event, "pointerId", { value: 1 });
    fireEvent(handle, event);
  }
  const dragTo = (clientX, clientY) => {
    pointer("pointerdown", 450, 180);
    pointer("pointermove", clientX, clientY);
    pointer("pointerup", clientX, clientY);
  };
  dragTo(380, 250);
  expect(screen.getByLabelText("Recolher contador")).toBeTruthy();
  dragTo(735, 36);
  expect(screen.getByLabelText("Abrir contador de questões")).toBeTruthy();
  expect(screen.queryByLabelText("Acoplar contador à barra")).toBeNull();
});

it("returns to the start of long cards and keeps Escape working while undo is pending", () => {
  const deck = (id, saving = false) => (
    <ThemeProvider theme={theme}>
      <FlashcardDeck
        model={{
          card: { id, question: "Pergunta " + id },
          disciplines: [],
          total: 2,
          dueCount: 1,
          reviewed: 1,
          canUndo: true,
          saving,
        }}
      />
    </ThemeProvider>
  );
  const view = render(deck(1));
  click("Tela cheia");
  const dialog = screen.getByRole("dialog", { name: "Revisar flashcards" });
  const root = dialog.querySelector(".MuiDialogContent-root").firstElementChild;
  root.scrollIntoView = vi.fn();
  vi.spyOn(root, "getBoundingClientRect").mockReturnValue({ top: -450 });
  view.rerender(deck(2));
  expect(root.scrollIntoView).toHaveBeenCalledTimes(1);
  screen.getByLabelText("Desfazer última avaliação").focus();
  view.rerender(deck(2, true));
  expect(dialog.contains(document.activeElement)).toBe(true);
  fireEvent.keyDown(document.activeElement, { key: "Escape" });
  expect(screen.queryByRole("dialog")).toBeNull();
});
