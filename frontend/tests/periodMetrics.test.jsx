import { it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import PeriodMetrics from "../src/pages/dashboard/sections/PeriodMetrics.jsx";

const today = "2026-01-04";
const topic = { id: 1 };
const data = {
  dashboard: { progressPercentage: 25 },
  topics: [{ id: 2, theoryCompletedAt: "2025-12-29" }],
  "study-sessions": [
    { studyDate: today, durationSeconds: 1800, topic },
    { studyDate: "2025-12-29", durationSeconds: 900, topic: null },
    { studyDate: "2025-12-28", durationSeconds: 900, topic },
    { studyDate: "2023-04-15", durationSeconds: 1200, topic: { id: 4 } },
    { studyDate: "2026-01-05", durationSeconds: 900, topic },
  ],
  questions: [
    { date: today, topic, total: 2, correct: 1, focusDurationSeconds: 1800 },
    { date: "2025-12-29", topic, total: 8, correct: 7 },
    { date: "2025-12-06", topic, total: 10, correct: 5 },
    { date: "2025-12-05", topic, total: 20, correct: 10 },
    { date: "2026-01-05", topic, total: 10, correct: 10 },
  ],
  reviews: [
    { completedAt: today, topic },
    { completedAt: today, topic, cancelledAt: today },
    { completedAt: "2025-12-20", topic: { id: 3 } },
    { completedAt: "2023-04-15", topic: { id: 4 } },
    { completedAt: "2026-01-05", topic: { id: 5 } },
    { dueDate: today, topic },
  ],
};
const button = (name) => screen.getByRole("button", { name });
it("defaults to today and filters all four cards by 7 days, 30 days or the full history through today", () => {
  const navigate = vi.fn();
  render(
    <PeriodMetrics data={data} today={today} pending={1} navigate={navigate} />,
  );
  const values = () =>
    Array.from(
      screen.getByRole("region").querySelectorAll("strong"),
      (el) => el.textContent,
    );
  expect(button("Hoje").getAttribute("aria-pressed")).toBe("true");
  expect(values()).toEqual(["1", "50%", "0h 30m", "1"]);
  fireEvent.click(button("7 dias"));
  expect(values()).toEqual(["2", "80%", "0h 45m", "1"]);
  fireEvent.click(button("30 dias"));
  expect(values()).toEqual(["3", "65%", "1h 00m", "2"]);
  fireEvent.click(button("Todo o período"));
  expect(button("Todo o período").getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByText("Resumo · Histórico até 04/01/2026")).toBeTruthy();
  expect(values()).toEqual(["4", "57,5%", "1h 20m", "3"]);
  expect(screen.getByText("40 questões")).toBeTruthy();
  expect(screen.getByText("25% do edital concluído")).toBeTruthy();
  expect(screen.getByText("1 a fazer até hoje")).toBeTruthy();
  fireEvent.click(button(/Acertos/));
  expect(navigate).toHaveBeenCalledWith("questions");
  fireEvent.click(button("Hoje"));
  expect(values()).toEqual(["1", "50%", "0h 30m", "1"]);
});
it("distinguishes no questions from zero correct answers", () => {
  render(
    <PeriodMetrics
      today={today}
      data={{
        questions: [{ date: "2026-01-03", topic, total: 1, correct: 0 }],
      }}
    />,
  );
  expect(screen.getByText("—")).toBeTruthy();
  fireEvent.click(button("7 dias"));
  expect(screen.getByText("0%")).toBeTruthy();
  expect(screen.getByText("1 questão")).toBeTruthy();
});
