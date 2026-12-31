import ErrorNotes from "../src/pages/errorNotes/ErrorNotes.jsx";
import React from "react";
import { it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Home, ListChecks, CalendarDays } from "lucide-react";
import { ThemeProvider } from "@mui/material";
import PageSearch from "../src/shared/components/navigation/PageSearch.jsx";
import Edital from "../src/pages/edital/Edital.jsx";
import { theme } from "../src/shared/theme/theme.js";

function openSearch() {
  const navigate = vi.fn(),
    onClose = vi.fn();
  render(
    <PageSearch
      items={[
        { key: "dashboard", label: "Início", icon: Home },
        { key: "weekly", label: "Agenda", icon: CalendarDays },
        { key: "questions", label: "Questões", icon: ListChecks },
      ]}
      current="dashboard"
      navigate={navigate}
      onClose={onClose}
    />,
  );
  return { navigate, onClose, input: screen.getByRole("searchbox") };
}

it("opens a page by keyboard, resets selection on filtering and ignores accents", () => {
  const { navigate, input } = openSearch();
  fireEvent.keyDown(input, { key: "ArrowUp" });
  expect(input.getAttribute("aria-activedescendant")).toBe("route-questions");
  const list = document.getElementById("page-results");
  list.scrollTop = 200;
  fireEvent.change(input, { target: { value: " questoes " } });
  expect(list.scrollTop).toBe(0);
  fireEvent.keyDown(input, { key: "Enter" });
  expect(navigate).toHaveBeenCalledWith("questions");
});

it("ignores Enter without matches and closes the page search on Escape", () => {
  const { input, navigate, onClose } = openSearch();
  fireEvent.change(input, { target: { value: "inexistente" } });
  fireEvent.keyDown(input, { key: "Enter" });
  expect(screen.getByRole("status")).toBeTruthy();
  expect(navigate).not.toHaveBeenCalled();
  fireEvent.keyDown(input, { key: "Escape" });
  expect(onClose).toHaveBeenCalled();
});

it("keeps the edit column and filters when switching between summary and full edital", () => {
  render(
    <ThemeProvider theme={theme}>
      <Edital data={{ topics: [], disciplines: [] }} action={vi.fn()} />
    </ThemeProvider>,
  );
  const search = screen.getByPlaceholderText(/SQL/);
  fireEvent.change(search, { target: { value: "ordenação" } });
  expect(screen.getAllByRole("columnheader")).toHaveLength(7);
  expect(screen.getByRole("columnheader", { name: "Ações" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Planilha completa" }));
  expect(screen.getAllByRole("columnheader")).toHaveLength(15);
  fireEvent.click(screen.getByRole("button", { name: "Voltar ao resumo" }));
  expect(screen.getAllByRole("columnheader")).toHaveLength(7);
  expect(search.value).toBe("ordenação");
});

it("combines and clears the quick filters for recurring errors and screenshots", () => {
  const discipline = { id: 1, name: "Computação" };
  const topic = { id: 1, title: "Ordenação", discipline };
  const notes = [
    { id: 1, recurring: true, questionImageId: 5 },
    { id: 2, recurring: false, answerImageId: 12 },
    { id: 3, recurring: true },
  ].map((n) => ({ ...n, topic, createdAt: "2026-04-01" }));
  render(
    <ThemeProvider theme={theme}>
      <ErrorNotes
        data={{
          topics: [topic],
          disciplines: [discipline],
          "error-notes": notes,
        }}
        action={vi.fn()}
      />
    </ThemeProvider>,
  );
  const toggle = (name) =>
    fireEvent.click(screen.getByRole("button", { name }));
  expect(screen.getAllByRole("article")).toHaveLength(3);
  toggle(/recorrentes/i);
  expect(screen.getAllByRole("article")).toHaveLength(2);
  toggle(/com prints/i);
  expect(screen.getAllByRole("article")).toHaveLength(1);
  toggle(/limpar filtros/i);
  expect(screen.getAllByRole("article")).toHaveLength(3);
});
