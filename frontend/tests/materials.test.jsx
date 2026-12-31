import React from "react";
import { it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ThemeProvider } from "@mui/material";
import { theme } from "../src/shared/theme/theme.js";
import Materials from "../src/pages/materials/Materials.jsx";
import MaterialPreview from "../src/pages/materials/components/MaterialPreview.jsx";
import { useMaterials } from "../src/pages/materials/hooks/useMaterials.jsx";
import JSZip from "jszip";
import { renderDocumentPreview } from "../src/pages/materials/services/documentPreview.js";
beforeEach(() => window.history.replaceState(null, "", "/"));

const show = (element) =>
  render(<ThemeProvider theme={theme}>{element}</ThemeProvider>);

it("opens YouTube inside the site and preserves the same player when expanding and restoring", () => {
  const open = vi.spyOn(window, "open").mockImplementation(() => null);
  show(
    <Materials
      data={{
        materials: [
          {
            id: 1,
            title: "Aula de Java",
            type: "VIDEO",
            url: "https://youtu.be/M7lc1UVf-VE",
          },
        ],
        topics: [],
      }}
      action={vi.fn()}
      working={false}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Abrir Aula de Java" }));
  const player = screen.getByTitle("Vídeo Aula de Java");
  expect(screen.queryByRole("button", { name: "Editar texto" })).toBeNull();
  expect(player.getAttribute("src")).toContain(
    "youtube-nocookie.com/embed/M7lc1UVf-VE",
  );
  expect(player.hasAttribute("allowfullscreen")).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Tela cheia" }));
  expect(screen.getByTitle("Vídeo Aula de Java")).toBe(player);
  expect(
    screen.getByRole("button", { name: "Sair da tela cheia" }),
  ).toBeTruthy();
  expect(screen.queryByText("Meu acompanhamento")).toBeNull();
  fireEvent.keyDown(window, { key: "Escape", keyCode: 27 });
  expect(screen.getByTitle("Vídeo Aula de Java")).toBe(player);
  expect(screen.getByRole("button", { name: "Tela cheia" })).toBeTruthy();
  expect(open).not.toHaveBeenCalled();
});
it("renders local PDFs and images directly with the download source", () => {
  const { rerender } = show(
    <MaterialPreview
      material={{ title: "Apostila", type: "PDF", assetId: "pdf-123" }}
    />,
  );
  expect(
    screen.getByTitle("Leitura do PDF Apostila").getAttribute("src"),
  ).toContain("/api/uploads/pdf-123/content");
  rerender(
    <MaterialPreview
      material={{ title: "Diagrama", type: "IMAGE", assetId: "img-123" }}
    />,
  );
  expect(
    screen.getByRole("img", { name: "Diagrama" }).getAttribute("src"),
  ).toBe("/api/uploads/img-123/content");
});
it("automatically saves a pasted YouTube link as VIDEO", async () => {
  const action = vi.fn().mockResolvedValue(true);
  function Form() {
    const state = useMaterials({ data: { materials: [] }, action });
    return (
      <>
        <button
          onClick={() =>
            state.setForm({
              ...state.form,
              title: "Aula",
              url: "https://youtu.be/M7lc1UVf-VE",
            })
          }
        >
          Preencher
        </button>
        <form onSubmit={state.save}>
          <button>Salvar</button>
        </form>
      </>
    );
  }
  render(<Form />);
  fireEvent.click(screen.getByText("Preencher"));
  fireEvent.click(screen.getByText("Salvar"));
  await waitFor(() =>
    expect(action).toHaveBeenCalledWith(
      "materials",
      "POST",
      expect.objectContaining({
        type: "VIDEO",
        url: "https://youtu.be/M7lc1UVf-VE",
      }),
      expect.any(String),
    ),
  );
});
it("renders DOCX text and tables in an isolated document with no active scripts", async () => {
  const zip = new JSZip();
  zip.file(
    "[Content_Types].xml",
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
  );
  zip.file(
    "_rels/.rels",
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
  );
  zip.file(
    "word/document.xml",
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:rPr><w:b/></w:rPr><w:t>Apostila de Java</w:t></w:r></w:p><w:tbl><w:tr><w:tc><w:p><w:r><w:t>Tabela de revisão</w:t></w:r></w:p></w:tc></w:tr></w:tbl><w:sectPr/></w:body></w:document>',
  );
  const html = await renderDocumentPreview(
    await zip.generateAsync({ type: "arraybuffer" }),
  );
  expect(html).toContain("Apostila de Java");
  expect(html).toContain("<table");
  expect(html).toContain("Tabela de revisão");
  expect(html).toContain("Content-Security-Policy");
  expect(html).not.toContain("<script");
});
it("shows a recoverable error for an unavailable DOCX", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue({ ok: false });
  show(
    <MaterialPreview
      material={{ title: "Arquivo", type: "DOCX", assetId: "missing" }}
    />,
  );
  await screen.findByText(/Não foi possível visualizar este DOCX/);
});

it("saves plain text from the visible Texto tab without a title or a link", async () => {
  const action = vi.fn().mockResolvedValue(true);
  show(
    <Materials
      data={{ materials: [], topics: [] }}
      action={action}
      working={false}
    />,
  );
  fireEvent.click(screen.getByText("Novo material"));
  fireEvent.click(screen.getByRole("button", { name: "Texto" }));
  const content = "Algoritmos\nUma segunda linha";
  fireEvent.change(
    screen.getByPlaceholderText("Cole ou escreva seu conteúdo aqui"),
    { target: { value: content } },
  );
  fireEvent.click(screen.getByText("Salvar material"));
  await waitFor(() =>
    expect(action).toHaveBeenCalledWith(
      "materials",
      "POST",
      expect.objectContaining({
        title: "Algoritmos",
        textContent: content,
        url: "",
        assetId: null,
      }),
      expect.any(String),
    ),
  );
});

it("isolates uploaded HTML and preserves the running frame in fullscreen", async () => {
  const fetch = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValue(
      new Response("<button onclick='this.remove()'>Teste</button>"),
    );
  show(
    <Materials
      data={{
        materials: [
          { id: 1, type: "OTHER", assetId: "lesson", title: "Ordenação" },
        ],
        topics: [],
      }}
      action={vi.fn()}
      working={false}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Abrir Ordenação" }));
  const frame = await screen.findByTitle("HTML interativo — Ordenação");
  expect(frame.getAttribute("sandbox")).toBe("allow-scripts");
  expect(frame.getAttribute("srcdoc")).toContain("default-src 'none'");
  expect(frame.getAttribute("srcdoc")).toContain("this.remove()");
  fireEvent.load(frame);
  expect(screen.queryByLabelText("Carregando HTML")).toBeNull();
  expect(getComputedStyle(frame).visibility).toBe("visible");
  fireEvent.click(screen.getByRole("button", { name: "Tela cheia" }));
  expect(screen.getByTitle("HTML interativo — Ordenação")).toBe(frame);
  expect(fetch).toHaveBeenCalledTimes(1);
});

it("edits the existing text, keeps failed edits and leaves personal notes alone", async () => {
  const action = vi
    .fn()
    .mockResolvedValueOnce(false)
    .mockResolvedValueOnce(true);
  const material = {
    id: 42,
    type: "OTHER",
    title: "Ordenação",
    textContent: "Resumo antigo",
    notes: "Ler amanhã",
  };
  show(
    <Materials
      data={{ materials: [material], topics: [] }}
      action={action}
      working={false}
    />,
  );
  const click = (name) => fireEvent.click(screen.getByRole("button", { name }));
  click("Abrir Ordenação");
  click("Editar texto");
  expect(screen.getByDisplayValue("Resumo antigo")).toBeTruthy();
  fireEvent.change(screen.getByDisplayValue("Resumo antigo"), {
    target: { value: "Descartar" },
  });
  click("Cancelar");
  expect(screen.getByText("Resumo antigo")).toBeTruthy();
  expect(action).not.toHaveBeenCalled();

  click("Editar texto");
  const content = screen.getByDisplayValue("Resumo antigo");
  fireEvent.change(content, { target: { value: "  " } });
  expect(
    screen.getByRole("button", { name: "Salvar alterações" }).disabled,
  ).toBe(true);
  fireEvent.change(content, {
    target: { value: "Resumo revisado\nSegunda linha" },
  });
  fireEvent.change(screen.getByDisplayValue("Ordenação"), {
    target: { value: "Ordenação estável" },
  });
  click("Salvar alterações");
  await screen.findByRole("alert");
  expect(content.value).toBe("Resumo revisado\nSegunda linha");
  click("Salvar alterações");
  await screen.findByRole("button", { name: "Editar texto" });
  expect(action).toHaveBeenLastCalledWith(
    "materials/42/text",
    "PUT",
    {
      title: "Ordenação estável",
      textContent: "Resumo revisado\nSegunda linha",
    },
    expect.any(String),
  );
  click("Anotações e progresso");
  expect(screen.getByDisplayValue("Ler amanhã")).toBeTruthy();
});

it("opens a dedicated page and returns to the filtered library", async () => {
  const materials = [
    { id: 23, title: "Vetores", textContent: "Um resumo" },
    { id: 24, title: "Recursão", textContent: "Funções" },
  ];
  show(<Materials data={{ materials, topics: [] }} action={vi.fn()} />);
  fireEvent.change(screen.getByPlaceholderText("Buscar título ou assunto"), {
    target: { value: "vetor" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Detalhes" }));
  expect(window.location.hash).toBe("#/materiais/23");
  expect(screen.getByRole("heading", { name: "Vetores" })).toBeTruthy();
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.queryByText("Meus materiais")).toBeNull();
  expect(screen.queryByText("Meu acompanhamento")).toBeNull();
  fireEvent.click(
    screen.getByRole("button", { name: "Voltar para materiais" }),
  );
  await screen.findByDisplayValue("vetor");
  expect(screen.queryByText("Recursão")).toBeNull();
  expect(window.location.hash).toBe("#/materiais");
  window.history.forward();
  await screen.findByText("Um resumo");
});

it("handles a direct link to an unavailable material without leaving Nimbo", () => {
  window.history.replaceState(null, "", "#/materiais/91");
  show(<Materials data={{ materials: [], topics: [] }} action={vi.fn()} />);
  expect(screen.getByText(/material não está disponível/)).toBeTruthy();
  fireEvent.click(
    screen.getByRole("button", { name: "Voltar para materiais" }),
  );
  expect(screen.getByText("Meus materiais")).toBeTruthy();
  expect(window.location.hash).toBe("#/materiais");
});
