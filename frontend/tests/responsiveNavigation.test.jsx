import { AgendaDay } from "../src/pages/weeklyPlanner/sections/AgendaDay.jsx";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { ThemeProvider, GlobalStyles, Button } from "@mui/material";
import { describe, expect, it, vi } from "vitest";
import App from "../src/App.jsx";
import { Modal } from "../src/shared/components/UI.jsx";
import { WeekBoard } from "../src/pages/weeklyPlanner/sections/WeekBoard.jsx";
import { theme } from "../src/shared/theme/theme.js";
import { globalStyles } from "../src/shared/theme/globalStyles.js";
import * as apiService from "../src/shared/services/api.js";

function viewport(width) {
  vi.spyOn(window, "matchMedia").mockImplementation((query) => ({
    media: query,
    matches: [...query.matchAll(/(min|max)-width:\s*(\d+(?:\.\d+)?)px/g)].every(
      ([, bound, size]) =>
        bound === "max" ? width <= Number(size) : width >= Number(size),
    ),
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  }));
}
const show = (element) =>
  render(
    <ThemeProvider theme={theme}>
      <GlobalStyles styles={globalStyles} />
      {element}
    </ThemeProvider>,
  );
const dates = [
  "2026-11-16",
  "2026-11-17",
  "2026-11-18",
  "2026-11-19",
  "2026-11-20",
  "2026-11-21",
  "2026-11-22",
];
const boardProps = {
  dates,
  itemsForDay: (day) => [{ id: day }],
  renderDay: (day) => <Button>Atividade de {day}</Button>,
  renderPlan: (day) => <span>Disciplina de {day}</span>,
  onDrop: vi.fn(),
  onAdd: vi.fn(),
};

describe("small-screen navigation", () => {
  it.each([320, 390, 768, 1023])(
    "keeps all pages accessible through the drawer at %i px",
    async (width) => {
      viewport(width);
      localStorage.clear();
      vi.spyOn(window, "scrollTo").mockImplementation(() => {});
      vi.spyOn(apiService, "api").mockImplementation(async (path) => {
        const resources = { plan: {}, dashboard: {}, analytics: {}, pet: null };
        return Object.hasOwn(resources, path) ? resources[path] : [];
      });
      show(
        <App
          account={{ name: "Ana", email: "ana@example.test" }}
          onLogout={vi.fn()}
        />,
      );
      await screen.findByText("Pronto para começar?");
      expect(screen.queryByRole("navigation")).toBeNull();
      fireEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
      const navigation = await screen.findByRole("navigation");
      fireEvent.click(
        within(navigation).getByRole("button", { name: "Outras ferramentas" }),
      );
      expect(
        within(navigation).getByRole("button", {
          name: "Configurações",
          exact: true,
        }),
      ).toBeTruthy();
      fireEvent.click(
        within(navigation).getByRole("button", {
          name: "Flashcards",
          exact: true,
        }),
      );
      await screen.findByRole("button", { name: "Novo flashcard" });
      expect(screen.queryByRole("navigation")).toBeNull();
      fireEvent.click(
        screen.getByRole("button", { name: "Encontrar uma página" }),
      );
      const dialog = screen.getByRole("dialog", { name: "Ir para uma página" });
      fireEvent.change(within(dialog).getByRole("searchbox"), {
        target: { value: "Agenda" },
      });
      fireEvent.click(within(dialog).getByRole("button", { name: "Agenda" }));
      await screen.findByRole("region", { name: "Quadro semanal" });
    },
  );

  it("uses a full-screen form on phones and preserves close and save actions", () => {
    viewport(360);
    const close = vi.fn();
    const save = vi.fn();
    show(
      <Modal title="Editar atividade" onClose={close}>
        <Button onClick={save}>Salvar</Button>
      </Modal>,
    );
    expect(screen.getByRole("dialog").className).toContain(
      "MuiDialog-paperFullScreen",
    );
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(save).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Fechar" }));
    expect(close).toHaveBeenCalledOnce();
  });

  it("switches days without mixing activities or losing the selected day's actions", () => {
    viewport(390);
    const onAdd = vi.fn();
    const board = show(<WeekBoard {...boardProps} onAdd={onAdd} />);
    expect(screen.getAllByRole("tabpanel")).toHaveLength(1);
    fireEvent.click(screen.getByRole("tab", { name: /Dom 22\/11\/2026/ }));
    const day = screen.getByRole("tabpanel");
    expect(within(day).getByText("Disciplina de 2026-11-22")).toBeTruthy();
    expect(
      within(day).getByRole("button", { name: "Atividade de 2026-11-22" }),
    ).toBeTruthy();
    fireEvent.click(
      within(day).getByRole("button", {
        name: "Adicionar atividade em 22/11/2026",
      }),
    );
    expect(onAdd).toHaveBeenCalledWith("2026-11-22", true);
    board.rerender(
      <ThemeProvider theme={theme}>
        <WeekBoard {...boardProps} dates={["2026-11-23", "2026-11-24"]} />
      </ThemeProvider>,
    );
    expect(screen.getByRole("tabpanel").id).toBe("agenda-day-2026-11-23");
  });

  it("keeps all seven days visible in the desktop board", () => {
    viewport(1440);
    const { container } = show(<WeekBoard {...boardProps} />);
    expect(screen.queryByRole("tablist")).toBeNull();
    expect(container.querySelectorAll("[data-agenda-day]")).toHaveLength(7);
  });
});

it("keeps the entire review title separate from the study and completion controls", () => {
  const review = {
    id: 31,
    topic: { id: 5, title: "Estruturas de dados e algoritmos de ordenação" },
  };
  const onReview = vi.fn(),
    onStudyReview = vi.fn();
  show(
    <AgendaDay
      day={dates[0]}
      data={{}}
      items={[]}
      finishedReviews={[]}
      reviews={[review]}
      onReview={onReview}
      onStudyReview={onStudyReview}
      showRecorded={false}
    />,
  );
  const card = within(
    screen.getByRole("article", { name: "Revisão de " + review.topic.title }),
  );
  const heading = card.getByRole("heading", { name: review.topic.title });
  const study = card.getByRole("button", {
    name: "Estudar " + review.topic.title,
  });
  const check = card.getByRole("checkbox", {
    name: "Concluir revisão de " + review.topic.title,
  });
  expect(heading.parentElement).toBe(study.parentElement);
  expect(heading.parentElement).not.toBe(check.parentElement);
  fireEvent.click(study);
  expect(onStudyReview).toHaveBeenCalledWith(review);
  fireEvent.click(check);
  expect(onReview).toHaveBeenCalledWith(review);
});
