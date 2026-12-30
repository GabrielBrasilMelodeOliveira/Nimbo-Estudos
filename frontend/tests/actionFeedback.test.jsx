import { afterEach, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ThemeProvider } from "@mui/material";
import App from "../src/App.jsx";
import * as apiService from "../src/shared/services/api.js";
import { theme } from "../src/shared/theme/theme.js";
import { focusStorageKey, freshFocus } from "../src/shared/utils/focusClock.js";

afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

function openApp(resources, post) {
  const data = {
    plan: {},
    dashboard: {},
    analytics: {},
    pet: null,
    ...resources,
  };
  vi.spyOn(apiService, "api").mockImplementation(
    async (path, method, payload) => {
      if (method === "POST") return post(path, payload);
      return Object.hasOwn(data, path) ? data[path] : [];
    },
  );
  render(
    <ThemeProvider theme={theme}>
      <App />
    </ThemeProvider>,
  );
}
async function click(name) {
  fireEvent.click(await screen.findByRole("button", { name, exact: true }));
}

it("keeps the app mounted when the companion starts resting and the notice is dismissed", async () => {
  const save = vi.fn();
  openApp(
    {
      pet: {
        id: 1,
        species: "nori",
        stage: 1,
        level: 1,
        xp: 0,
        care: { streak: 0 },
        vitals: {
          activity: "IDLE",
          canRest: true,
          energy: 55,
          satiety: 90,
          readiness: 85,
        },
      },
    },
    save,
  );
  await click("Abrir companheiro Nimbo");
  await click("Descansar");
  expect(await screen.findByText(/Sono iniciado/)).toBeTruthy();
  expect(save).toHaveBeenCalledWith("pet/interact", { action: "REST" });
  await click("Fechar aviso");
  expect(screen.getByRole("main")).toBeTruthy();
  expect(screen.queryByText(/Sono iniciado/)).toBeNull();
});

it("shows an error on a failed theory save and shows the confirmation after retrying the same session", async () => {
  const discipline = { id: 1, name: "Programação" };
  sessionStorage.setItem(
    focusStorageKey,
    JSON.stringify({ ...freshFocus(), disciplineId: "1", elapsedMs: 65000 }),
  );
  const save = vi
    .fn()
    .mockRejectedValueOnce(new Error("Erro de teste"))
    .mockResolvedValueOnce({});
  openApp({ disciplines: [discipline] }, save);
  await click("Finalizar e registrar");
  await click("Salvar sessão");
  expect(await screen.findByText("Erro de teste")).toBeTruthy();
  expect(screen.getByRole("dialog")).toBeTruthy();
  await click("Salvar sessão");
  expect(
    await screen.findByText("Sessão registrada! Bom trabalho."),
  ).toBeTruthy();
  expect(save).toHaveBeenCalledTimes(2);
  for (const [path, request] of save.mock.calls) {
    expect(path).toBe("study-sessions");
    expect(request).toMatchObject({ durationSeconds: 65, kind: "THEORY" });
  }
  expect(screen.queryByRole("dialog")).toBeNull();
  await click("Fechar aviso");
  expect(screen.getByRole("main")).toBeTruthy();
});
