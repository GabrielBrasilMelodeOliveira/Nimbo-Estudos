import React from "react";
import { it, expect, vi } from "vitest";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { ThemeProvider } from "@mui/material";
import { theme } from "../src/shared/theme/theme.js";
import * as apiService from "../src/shared/services/api.js";
import EditalImporter from "../src/pages/edital/components/EditalImporter.jsx";

function show(properties = {}) {
  const action = vi.fn().mockResolvedValue(true);
  render(
    <ThemeProvider theme={theme}>
      <EditalImporter action={action} {...properties} />
    </ThemeProvider>,
  );
  return action;
}

function fillGroup(number, discipline, topics = "") {
  fireEvent.change(
    screen.getByRole("combobox", { name: `Nome da disciplina ${number}` }),
    { target: { value: discipline } },
  );
  fireEvent.change(
    screen.getByRole("textbox", { name: `Assuntos da disciplina ${number}` }),
    { target: { value: topics } },
  );
}

it("shows and submits every discipline and topic from one large file", async () => {
  const groups = Array.from({ length: 65 }, (_, index) => ({
    discipline: `Matéria ${index + 1}`,
    topics: Array.from(
      { length: index === 0 ? 400 : 10 },
      (_, topic) => `Assunto ${topic + 1}`,
    ),
  }));
  vi.spyOn(apiService, "uploadFile").mockResolvedValue({
    id: "large-file",
    originalName: "completo.docx",
  });
  vi.spyOn(apiService, "api").mockResolvedValue({ groups, warnings: [] });
  const action = show();
  fireEvent.click(screen.getByRole("button", { name: "Importar arquivo" }));
  fireEvent.change(screen.getByLabelText("Arquivo do edital"), {
    target: { files: [new File(["docx"], "completo.docx")] },
  });
  await screen.findByRole("combobox", { name: "Nome da disciplina 65" });
  expect(
    screen
      .getByRole("textbox", { name: "Assuntos da disciplina 1" })
      .value.split("\n"),
  ).toHaveLength(400);
  expect(
    screen.getByRole("combobox", { name: "Nome da disciplina 65" }).value,
  ).toBe("Matéria 65");
  fireEvent.click(
    screen.getByRole("button", { name: "Adicionar outra disciplina" }),
  );
  fillGroup(66, "Adicional", "Assunto extra");
  fireEvent.click(screen.getByRole("button", { name: "Conferir inclusão" }));
  expect(screen.getByText("1041 novos assuntos")).toBeTruthy();
  expect(screen.getByText("Matéria 65 · 10 assuntos")).toBeTruthy();
  fireEvent.click(
    screen.getByRole("button", { name: "Confirmar inclusão no edital" }),
  );
  await waitFor(() =>
    expect(action).toHaveBeenCalledWith(
      "edital/import",
      "POST",
      {
        assetId: "large-file",
        groups: [
          ...groups,
          { discipline: "Adicional", topics: ["Assunto extra"] },
        ],
      },
      expect.any(Function),
    ),
  );
}, 15000);

it("offers manual entry immediately and appends several disciplines without a file", async () => {
  const upload = vi.spyOn(apiService, "uploadFile");
  const action = show({
    disciplines: [{ id: 1, name: "Banco de Dados" }],
    topics: [{ discipline: { id: 1, name: "Banco de Dados" }, title: "SQL" }],
  });
  expect(screen.getByRole("button", { name: "Importar arquivo" })).toBeTruthy();
  fireEvent.click(
    screen.getByRole("button", { name: "Adicionar disciplinas", exact: true }),
  );
  fillGroup(1, "Banco de Dados", "SQL\nNormalização");
  fireEvent.click(
    screen.getByRole("button", { name: "Adicionar outra disciplina" }),
  );
  fillGroup(2, "Astronomia", "Órbitas\nEstrelas");
  fireEvent.click(screen.getByRole("button", { name: "Conferir inclusão" }));
  expect(screen.getByText("1 novas disciplinas")).toBeTruthy();
  expect(screen.getByText("3 novos assuntos")).toBeTruthy();
  expect(screen.getByText("1 assuntos repetidos")).toBeTruthy();
  expect(action).not.toHaveBeenCalled();
  fireEvent.click(
    screen.getByRole("button", { name: "Confirmar inclusão no edital" }),
  );
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(action).toHaveBeenCalledWith(
    "edital/append",
    "POST",
    {
      groups: [
        { discipline: "Banco de Dados", topics: ["SQL", "Normalização"] },
        { discipline: "Astronomia", topics: ["Órbitas", "Estrelas"] },
      ],
    },
    expect.any(Function),
  );
  expect(upload).not.toHaveBeenCalled();
  expect(
    action.mock.calls[0][3]({
      addedDisciplines: 1,
      addedTopics: 3,
      skippedTopics: 1,
    }),
  ).toContain("3 assunto(s) adicionados");
});

it("does not silently discard an unnamed discipline and permits an empty topic list", async () => {
  const action = show();
  fireEvent.click(
    screen.getByRole("button", { name: "Adicionar disciplinas", exact: true }),
  );
  fillGroup(1, "Física");
  fireEvent.click(
    screen.getByRole("button", { name: "Adicionar outra disciplina" }),
  );
  fireEvent.click(screen.getByRole("button", { name: "Conferir inclusão" }));
  expect(screen.getByRole("alert").textContent).toContain("Disciplina 2");
  expect(action).not.toHaveBeenCalled();
  fireEvent.click(
    screen.getByRole("button", { name: "Remover disciplina 2 desta inclusão" }),
  );
  fireEvent.click(screen.getByRole("button", { name: "Conferir inclusão" }));
  expect(screen.getByText(/Só a disciplina/)).toBeTruthy();
  fireEvent.click(
    screen.getByRole("button", { name: "Confirmar inclusão no edital" }),
  );
  await waitFor(() =>
    expect(action).toHaveBeenCalledWith(
      "edital/append",
      "POST",
      { groups: [{ discipline: "Física", topics: [] }] },
      expect.any(Function),
    ),
  );
});

it("shows the Word example before upload and allows editing extracted topics before confirmation", async () => {
  vi.spyOn(apiService, "uploadFile").mockResolvedValue({
    id: "file-1",
    originalName: "edital.docx",
  });
  vi.spyOn(apiService, "api").mockResolvedValue({
    groups: [{ discipline: "Física", topics: ["Mecânica"] }],
    warnings: ["Confira os assuntos identificados."],
  });
  const action = show();
  fireEvent.click(screen.getByRole("button", { name: "Importar arquivo" }));
  expect(
    screen.getByRole("button", { name: "Baixar modelo Word (.docx)" }),
  ).toBeTruthy();
  expect(screen.getByText(/Disciplina: Língua Portuguesa/)).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Arquivo do edital"), {
    target: { files: [new File(["docx"], "edital.docx")] },
  });
  await screen.findByText("Confira os assuntos identificados.");
  fillGroup(1, "Física", "Mecânica\nTermodinâmica");
  fireEvent.click(screen.getByRole("button", { name: "Conferir inclusão" }));
  fireEvent.click(
    screen.getByRole("button", { name: "Confirmar inclusão no edital" }),
  );
  await waitFor(() =>
    expect(action).toHaveBeenCalledWith(
      "edital/import",
      "POST",
      {
        assetId: "file-1",
        groups: [
          { discipline: "Física", topics: ["Mecânica", "Termodinâmica"] },
        ],
      },
      expect.any(Function),
    ),
  );
});

it("explains unsupported Word formats and retries a failed parse with the same file", async () => {
  const upload = vi
    .spyOn(apiService, "uploadFile")
    .mockResolvedValue({ id: "retry", originalName: "edital.docx" });
  vi.spyOn(apiService, "api")
    .mockRejectedValueOnce(new Error("Não foi possível ler o arquivo."))
    .mockResolvedValueOnce({
      groups: [],
      warnings: ["Não identificamos disciplinas."],
    });
  show();
  fireEvent.click(screen.getByRole("button", { name: "Importar arquivo" }));
  const input = screen.getByLabelText("Arquivo do edital");
  fireEvent.change(input, {
    target: { files: [new File(["old"], "edital.doc")] },
  });
  expect(screen.getByText(/Para .doc, abra no Word/)).toBeTruthy();
  expect(upload).not.toHaveBeenCalled();
  const file = new File(["docx"], "edital.docx");
  fireEvent.change(input, { target: { files: [file] } });
  await screen.findByText("Não foi possível ler o arquivo.");
  fireEvent.change(input, { target: { files: [file] } });
  await screen.findByText("Não identificamos disciplinas.");
  fireEvent.click(
    screen.getByRole("button", { name: "Adicionar outra disciplina" }),
  );
  fillGroup(1, "Disciplina corrigida", "Assunto manual");
  fireEvent.click(screen.getByRole("button", { name: "Conferir inclusão" }));
  expect(screen.getByText("1 novos assuntos")).toBeTruthy();
});

it("preserves the draft when saving fails and supports going back to edit", async () => {
  show({ action: vi.fn().mockResolvedValue(false) });
  fireEvent.click(
    screen.getByRole("button", { name: "Adicionar disciplinas", exact: true }),
  );
  fillGroup(1, "Matemática", "Álgebra");
  fireEvent.click(screen.getByRole("button", { name: "Conferir inclusão" }));
  fireEvent.click(
    screen.getByRole("button", { name: "Confirmar inclusão no edital" }),
  );
  await screen.findByText(/A inclusão não foi concluída/);
  fireEvent.click(screen.getByRole("button", { name: "Voltar e editar" }));
  expect(
    screen.getByRole("combobox", { name: "Nome da disciplina 1" }).value,
  ).toBe("Matemática");
  expect(
    screen.getByRole("textbox", { name: "Assuntos da disciplina 1" }).value,
  ).toBe("Álgebra");
});

it("ignores an upload that finishes after closing the dialog", async () => {
  let finish;
  vi.spyOn(apiService, "uploadFile").mockReturnValue(
    new Promise((resolve) => {
      finish = resolve;
    }),
  );
  const parse = vi.spyOn(apiService, "api");
  show();
  fireEvent.click(screen.getByRole("button", { name: "Importar arquivo" }));
  fireEvent.change(screen.getByLabelText("Arquivo do edital"), {
    target: { files: [new File(["docx"], "edital.docx")] },
  });
  fireEvent.click(screen.getByRole("button", { name: "Fechar" }));
  await act(async () => finish({ id: "late", originalName: "edital.docx" }));
  expect(parse).not.toHaveBeenCalled();
  fireEvent.click(
    screen.getByRole("button", { name: "Adicionar disciplinas", exact: true }),
  );
  expect(
    screen.getByRole("combobox", { name: "Nome da disciplina 1" }).value,
  ).toBe("");
});
