import { it, expect, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { ThemeProvider } from "@mui/material";
import { theme } from "../src/shared/theme/theme.js";
import Edital from "../src/pages/edital/Edital.jsx";

it("filters the ranking and the syllabus together and opens a single discipline", () => {
  const disciplines = ["Português", "Informática", "Direito", "Inglês"].map(
    (name, i) => ({ id: i + 1, name, position: i }),
  );
  const topics = ["Crase", "Redes", "Licitação", "Verbos"].map((title, i) => ({
    id: i + 1,
    title,
    discipline: disciplines[i],
    status: "NOT_STARTED",
  }));
  const date = "2026-01-04";
  const data = {
    disciplines,
    topics,
    "daily-progress": { date },
    questions: [
      { topic: topics[0], total: 50, correct: 45, date },
      { topic: topics[1], total: 50, correct: 17, date },
      { topic: topics[2], total: 50, correct: 21, date },
      { topic: topics[3], total: 5, correct: 5, date },
    ],
  };
  render(
    <ThemeProvider theme={theme}>
      <Edital data={data} action={vi.fn()} />
    </ThemeProvider>,
  );
  const click = (name) => fireEvent.click(screen.getByRole("button", { name }));
  const sheet = within(
    screen.getByRole("region", { name: /Planilha do edital/ }),
  );
  expect(
    screen.queryByRole("table", { name: "Ranking de disciplinas" }),
  ).toBeNull();
  click(/^Reforçar/);
  const ranking = within(
    screen.getByRole("table", { name: "Ranking de disciplinas" }),
  );
  expect(ranking.getAllByRole("rowheader").map((el) => el.textContent)).toEqual(
    ["1Informática", "2Direito"],
  );
  expect(sheet.getByText("Redes")).toBeTruthy();
  expect(sheet.queryByText("Crase")).toBeNull();
  click(/^Pontos fortes/);
  expect(ranking.getByText("90%")).toBeTruthy();
  expect(sheet.getByText("Crase")).toBeTruthy();
  expect(sheet.queryByText("Verbos")).toBeNull();
  click(/^Poucos dados/);
  expect(sheet.getByText("Verbos")).toBeTruthy();
  click(/^Todas/);
  click("Ver assuntos de Direito");
  expect(
    screen.queryByRole("table", { name: "Ranking de disciplinas" }),
  ).toBeNull();
  expect(sheet.getByText("Licitação")).toBeTruthy();
  expect(sheet.queryByText("Verbos")).toBeNull();
  click(/^Todas/);
  expect(sheet.getByText("Crase")).toBeTruthy();
  expect(sheet.getByText("Verbos")).toBeTruthy();
});
