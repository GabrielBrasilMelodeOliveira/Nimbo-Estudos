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
