import { useState } from "react";
import {
  Alert,
  Chip,
  Stack,
  Paper,
  ToggleButton,
  ToggleButtonGroup,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Box,
  Typography,
} from "@mui/material";
import { ChevronDown } from "lucide-react";
import TextMaterialEditor from "./components/TextMaterialEditor.jsx";
import MaterialPreview from "./components/MaterialPreview.jsx";
import {
  Input,
  SearchableSelect,
} from "../../shared/components/FormControls.jsx";
import { Button, TextareaAutosize } from "@mui/material";
import {
  LibraryBig,
  Plus,
  ExternalLink,
  Link2,
  FileText,
  Search,
  UploadCloud,
  Eye,
  Download,
  CheckCircle2,
  SlidersHorizontal,
  PencilLine,
  Save,
} from "lucide-react";
import {
  Panel,
  Modal,
  Field,
  PrimaryButton,
  SubtleButton,
  Empty,
  TopicSelect,
  DeleteButton,
} from "../../shared/components/UI.jsx";
import { materialLabels } from "../../shared/utils/utils.js";
import { fileUrl, previewUrl } from "../../shared/services/api.js";
import { icons, blank, mastery, fmt } from "./utils/pageDefinitions.jsx";
import { useMaterials } from "./hooks/useMaterials.jsx";
export default function Materials({ data, action, working }) {
  const [readerExpanded, setReaderExpanded] = useState(false);
  const [editingText, setEditingText] = useState(false);
  const [editingDocument, setEditingDocument] = useState(false);
  const {
    mode,
    setMode,
    open,
    setOpen,
    form,
    setForm,
    search,
    setSearch,
    filter,
    setFilter,
    stateFilter,
    setStateFilter,
    masteryFilter,
    setMasteryFilter,
    uploading,
    setUploading,
    formError,
    setFormError,
    viewing,
    setViewing,
    draft,
    setDraft,
    editorBusy,
    setEditorBusy,
    editorError,
    setEditorError,
    visible,
    counts,
    active,
    currentType,
    hasTextEditor,
    documentLoading,
    save,
    attach,
    updateStatus,
    saveDocument,
  } = useMaterials({
    data,
    action,
    working,
  });
  return (
    <div className="view-stack material-vault">
      <div className="section-toolbar">
        <span className="toolbar-info">
          <LibraryBig size={19} /> Arquivos, links e textos
        </span>
        <div className="toolbar-buttons">
          <PrimaryButton
            onClick={() => {
              setMode("file");
              setForm(blank);
              setFormError("");
              setOpen(true);
            }}
          >
            <Plus size={18} /> Novo material
          </PrimaryButton>
        </div>
      </div>
      <div className="vault-metrics">
        <Paper component="div" variant="outlined">
          <LibraryBig size={20} />
          <strong>{counts.all}</strong>
          <span>Total</span>
        </Paper>
        <Paper component="div" variant="outlined">
          <FileText size={20} />
          <strong>{counts.files}</strong>
          <span>Arquivos salvos</span>
        </Paper>
        <Paper component="div" variant="outlined">
          <CheckCircle2 size={20} />
          <strong>{counts.reviewed}</strong>
          <span>Revisados</span>
        </Paper>
      </div>
      <Panel
        title="Meus materiais"
        action={<span className="small-chip">{fmt(visible.length)}</span>}
      >
        <div className="vault-filters">
          <div className="search-wrap">
            <Search size={17} />
            <Input
              type="search"
              placeholder="Buscar título ou assunto"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <label>
            <SlidersHorizontal size={15} />
            <SearchableSelect
              aria-label="Tipo de material"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">Todos os tipos</option>
              {Object.entries({
                ...materialLabels,
                DOCX: "Documento Word",
                IMAGE: "Imagem",
              }).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </SearchableSelect>
          </label>
          <SearchableSelect
            aria-label="Leitura e revisão"
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
          >
            <option value="all">Qualquer situação</option>
            <option value="read">Já lidos</option>
            <option value="unread">Não lidos</option>
            <option value="reviewed">Já revisados</option>
            <option value="notreviewed">Pendentes de revisão</option>
          </SearchableSelect>
          <SearchableSelect
            aria-label="Domínio"
            value={masteryFilter}
            onChange={(e) => setMasteryFilter(e.target.value)}
          >
            <option value="all">Todos os domínios</option>
            <option value="WEAK">Fraco</option>
            <option value="MEDIUM">Médio</option>
            <option value="STRONG">Forte</option>
          </SearchableSelect>
        </div>
        {visible.length ? (
          <div className="vault-grid">
            {visible.map((m) => {
              const Icon = icons[m.type] || Link2;
              const cover =
                m.previewAssetId || (m.type !== "HTML" && m.assetId);
              return (
                <Paper
                  component="article"
                  variant="outlined"
                  className="vault-card"
                  key={m.id}
                >
                  <Button
                    className="vault-preview"
                    onClick={() => setViewing(m.id)}
                    aria-label={`Abrir ${m.title}`}
                    type="button"
                  >
                    {cover ? (
                      <img
                        src={previewUrl(cover)}
                        alt={`Prévia do material ${m.title}`}
                        loading="lazy"
                      />
                    ) : (
                      <div className="vault-preview-empty">
                        <Icon size={42} />
                        <span>
                          {m.type === "HTML"
                            ? "HTML interativo"
                            : m.textContent
                              ? "Texto"
                              : "Link"}
                        </span>
                      </div>
                    )}
                    <span className="vault-preview-action">
                      <Eye size={15} /> Visualizar
                    </span>
                  </Button>
                  <div className="vault-card-body">
                    <div className="vault-card-title">
                      <span className="vault-type">
                        {m.type === "DOCX"
                          ? "WORD"
                          : materialLabels[m.type] || m.type}
                      </span>
                      <DeleteButton
                        onClick={() => {
                          if (
                            window.confirm(
                              "Excluir material da biblioteca? O arquivo original ficará preservado no armazenamento.",
                            )
                          )
                            action(
                              `materials/${m.id}`,
                              "DELETE",
                              undefined,
                              "Material removido.",
                            );
                        }}
                      />
                    </div>
                    <h4 title={m.title}>{m.title}</h4>
                    <small>{m.topic?.title || "Material geral"}</small>
                    <div className="vault-card-tags">
                      <span className={m.readDone ? "tag-done" : "tag-wait"}>
                        {m.readDone ? "✓ Lido" : "Não lido"}
                      </span>
                      <span className={m.reviewed ? "tag-done" : "tag-wait"}>
                        {m.reviewed ? "✓ Revisado" : "Revisar"}
                      </span>
                    </div>
                    <div className="vault-card-foot">
                      <span>{mastery[m.mastery || "WEAK"]}</span>
                      <Button onClick={() => setViewing(m.id)} type="button">
                        Detalhes <Eye size={14} />
                      </Button>
                    </div>
                  </div>
                </Paper>
              );
            })}
          </div>
        ) : (
          <Empty
            icon={LibraryBig}
            title="Nenhum material encontrado"
            description="Ajuste os filtros ou adicione um arquivo, link ou texto."
          />
        )}
      </Panel>
      {open && (
        <Modal
          title="Adicionar material"
          subtitle="Envie um arquivo, cole um link ou escreva um texto."
          onClose={() => !uploading && setOpen(false)}
          wide
        >
          <form className="form-stack" onSubmit={save}>
            <ToggleButtonGroup
              fullWidth
              exclusive
              value={mode}
              color="primary"
              aria-label="Origem do material"
              disabled={uploading || working}
              onChange={(_, next) => {
                if (next) {
                  setMode(next);
                  setFormError("");
                }
              }}
            >
              <ToggleButton value="file">Arquivo</ToggleButton>
              <ToggleButton value="text">Texto</ToggleButton>
              <ToggleButton value="link">Link</ToggleButton>
            </ToggleButtonGroup>
            <Field label={mode === "text" ? "Título (opcional)" : "Título"}>
              <Input
                required={mode !== "text"}
                maxLength="140"
                value={form.title}
                placeholder={
                  mode === "text"
                    ? "Em branco, usamos a primeira linha"
                    : "Ex.: Apostila de SQL"
                }
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </Field>
            {mode === "text" ? (
              <Field label="Texto do material">
                <Input
                  multiline
                  fullWidth
                  required
                  minRows={7}
                  maxLength={100000}
                  value={form.textContent}
                  placeholder="Cole ou escreva seu conteúdo aqui"
                  onChange={(e) =>
                    setForm({ ...form, textContent: e.target.value })
                  }
                />
              </Field>
            ) : mode === "file" ? (
              <Stack
                spacing={1}
                sx={{
                  border: "1px dashed",
                  borderColor: "divider",
                  borderRadius: 2,
                  bgcolor: "action.hover",
                  alignItems: "center",
                  textAlign: "center",
                  p: 2,
                  "& input": { maxWidth: "100%" },
                }}
              >
                <UploadCloud size={28} />
                <strong>
                  {form.assetId
                    ? "Arquivo enviado com sucesso!"
                    : "Envie HTML, PDF, DOCX ou imagem"}
                </strong>
                <small>
                  Até 20 MB. Para HTML interativo, selecione um arquivo .html ou
                  .htm em UTF-8 com scripts, estilos e imagens incorporados.
                  Recursos externos são bloqueados.
                </small>
                <input
                  aria-label="Selecionar material"
                  type="file"
                  accept=".html,.htm,.pdf,.docx,.png,.jpg,.jpeg,.webp"
                  onChange={(e) => attach(e.target.files?.[0])}
                  disabled={uploading}
                />
                {uploading && <span>Enviando...</span>}
              </Stack>
            ) : (
              <>
                <Field label="Link externo ou vídeo do YouTube">
                  <Input
                    required
                    type="url"
                    maxLength="2000"
                    placeholder="https://exemplo.com/aula.html"
                    value={form.url}
                    onChange={(e) => setForm({ ...form, url: e.target.value })}
                  />
                </Field>
                <Field label="Tipo de link">
                  <SearchableSelect
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                  >
                    {Object.entries(materialLabels)
                      .filter(([key]) => !["TEXT", "HTML"].includes(key))
                      .map(([key, label]) => (
                        <option key={key} value={key}>
                          {label}
                        </option>
                      ))}
                  </SearchableSelect>
                </Field>
              </>
            )}
            <Field label="Assunto relacionado">
              <TopicSelect
                required={false}
                topics={data.topics}
                value={form.topicId}
                onChange={(v) =>
                  setForm({
                    ...form,
                    topicId: v,
                  })
                }
                placeholder="Geral / sem assunto"
              />
            </Field>
            <Field label="Descrição">
              <Input
                multiline
                fullWidth
                minRows={2}
                maxLength="400"
                value={form.description}
                onChange={(e) =>
                  setForm({
                    ...form,
                    description: e.target.value,
                  })
                }
              />
            </Field>
            <Field label="Imagem de capa (opcional)">
              <input
                type="file"
                accept=".png,.jpg,.jpeg,.webp"
                onChange={(e) => attach(e.target.files?.[0], true)}
                disabled={uploading}
              />
              {form.previewAssetId && (
                <img
                  className="vault-cover-thumb"
                  src={previewUrl(form.previewAssetId)}
                  alt="Capa selecionada"
                />
              )}
            </Field>
            {formError && (
              <div className="inline-error" role="alert">
                {formError}
              </div>
            )}
            <div className="modal-actions">
              <SubtleButton type="button" onClick={() => setOpen(false)}>
                Cancelar
              </SubtleButton>
              <PrimaryButton type="submit" loading={working || uploading}>
                Salvar material
              </PrimaryButton>
            </div>
          </form>
        </Modal>
      )}
      {active && editingText && (
        <TextMaterialEditor
          key={active.id}
          material={active}
          action={action}
          working={working}
          onClose={() => setEditingText(false)}
        />
      )}
      {active && !editingText && (
        <Modal
          title={active.title}
          subtitle={active.topic?.title || "Material geral"}
          fullScreen={readerExpanded}
          onToggleFullScreen={() => setReaderExpanded(!readerExpanded)}
          wide
          onClose={() => {
            setViewing(null);
            setReaderExpanded(false);
            setEditingDocument(false);
          }}
        >
          <div className="vault-reader">
            <Stack
              direction="row"
              sx={{ alignItems: "center", flexWrap: "wrap", gap: 1, mb: 2 }}
            >
              <Chip
                size="small"
                color="primary"
                variant="outlined"
                label={materialLabels[active.type]}
              />
              <Box sx={{ flex: 1 }} />
              {active.type === "TEXT" && (
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<PencilLine size={16} />}
                  disabled={working || editorBusy}
                  onClick={() => setEditingText(true)}
                >
                  Editar texto
                </Button>
              )}
              {active.assetId && (
                <Button
                  href={fileUrl(active.assetId, true)}
                  size="small"
                  startIcon={<Download size={16} />}
                >
                  Baixar atual
                </Button>
              )}
              {active.originalAssetId &&
                active.originalAssetId !== active.assetId && (
                  <Button
                    href={fileUrl(active.originalAssetId, true)}
                    size="small"
                  >
                    Original
                  </Button>
                )}
              {active.url && (
                <Button
                  href={active.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  size="small"
                  startIcon={<ExternalLink size={16} />}
                >
                  Abrir link
                </Button>
              )}
            </Stack>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "minmax(0, 1fr)",
                  md: readerExpanded
                    ? "minmax(0, 1fr)"
                    : "minmax(0, 1fr) 250px",
                },
                gap: 3,
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <MaterialPreview material={active} expanded={readerExpanded} />
                {!readerExpanded &&
                  active.assetId &&
                  active.type === "DOCX" && (
                    <Accordion
                      expanded={editingDocument}
                      onChange={(_, expanded) => setEditingDocument(expanded)}
                      sx={{ mt: 2 }}
                    >
                      <AccordionSummary expandIcon={<ChevronDown size={18} />}>
                        <Typography>Editar texto do DOCX (opcional)</Typography>
                      </AccordionSummary>
                      <AccordionDetails>
                        <div className="docx-editor">
                          <div className="docx-editor-header">
                            <PencilLine size={18} /> Editor de texto DOCX
                          </div>
                          <TextareaAutosize
                            aria-label="Texto editável do documento Word"
                            disabled={documentLoading || !!editorError}
                            spellCheck
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            placeholder="Carregando texto do documento..."
                          />
                          <p>
                            Ao salvar, será criada uma nova versão DOCX em
                            formatação simples. O arquivo original permanece
                            disponível para download. Tabelas, imagens e
                            formatação avançada não são preservadas no texto
                            editado.
                          </p>
                        </div>
                      </AccordionDetails>
                    </Accordion>
                  )}
                {!readerExpanded && (!hasTextEditor || editingDocument) && (
                  <Stack
                    component="section"
                    spacing={1.5}
                    sx={{
                      mt: 3,
                      pt: 2.5,
                      borderTop: "1px solid",
                      borderColor: "divider",
                    }}
                  >
                    {!hasTextEditor && (
                      <>
                        <Typography
                          component="label"
                          htmlFor="material-notes"
                          variant="subtitle1"
                          sx={{
                            display: "flex",
                            gap: 1,
                            alignItems: "center",
                            fontWeight: 700,
                          }}
                        >
                          <PencilLine size={18} />
                          {active.type === "PDF" && active.assetId
                            ? "Anotações no PDF"
                            : "Anotações pessoais"}
                        </Typography>
                        {active.type === "PDF" && active.assetId && (
                          <Typography variant="body2" color="text.secondary">
                            As anotações serão adicionadas ao final do PDF. As
                            páginas originais serão preservadas.
                          </Typography>
                        )}
                        <Input
                          id="material-notes"
                          multiline
                          fullWidth
                          minRows={5}
                          maxRows={16}
                          maxLength={12000}
                          value={draft}
                          onChange={(e) => setDraft(e.target.value)}
                          sx={{
                            p: 2,
                            alignItems: "flex-start",
                            lineHeight: 1.65,
                          }}
                          placeholder="Escreva suas anotações..."
                        />
                      </>
                    )}
                    {editorError && (
                      <Alert severity="error">{editorError}</Alert>
                    )}
                    <Stack
                      direction="row"
                      sx={{
                        justifyContent: "flex-end",
                        alignItems: "center",
                        gap: 1,
                        flexWrap: "wrap",
                      }}
                    >
                      {!hasTextEditor && (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ mr: "auto" }}
                        >
                          {draft.length.toLocaleString("pt-BR")} / 12.000
                        </Typography>
                      )}
                      <PrimaryButton
                        disabled={
                          hasTextEditor && (documentLoading || !!editorError)
                        }
                        onClick={saveDocument}
                        loading={editorBusy || working}
                        startIcon={<Save size={17} />}
                      >
                        {active.type === "PDF" && active.assetId
                          ? "Gravar anotação no PDF"
                          : hasTextEditor
                            ? "Salvar nova versão DOCX"
                            : "Salvar anotações"}
                      </PrimaryButton>
                    </Stack>
                  </Stack>
                )}
              </Box>
              {!readerExpanded && (
                <Paper
                  component="aside"
                  variant="outlined"
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    alignSelf: "start",
                    display: "grid",
                    gap: 1.5,
                    "& .reader-check": {
                      display: "flex",
                      gap: 1,
                      alignItems: "center",
                      fontSize: "0.9rem",
                      cursor: "pointer",
                    },
                  }}
                >
                  <Typography variant="subtitle1" fontWeight={700}>
                    Meu acompanhamento
                  </Typography>
                  <label className="reader-check">
                    <input
                      type="checkbox"
                      checked={!!active.readDone}
                      onChange={(e) =>
                        updateStatus(active, "readDone", e.target.checked)
                      }
                    />{" "}
                    Já li este material
                  </label>
                  <label className="reader-check">
                    <input
                      type="checkbox"
                      checked={!!active.reviewed}
                      onChange={(e) =>
                        updateStatus(active, "reviewed", e.target.checked)
                      }
                    />{" "}
                    Já revisei
                  </label>
                  <Field label="Quanto domino?">
                    <SearchableSelect
                      value={active.mastery || "WEAK"}
                      onChange={(e) =>
                        updateStatus(active, "mastery", e.target.value)
                      }
                    >
                      <option value="WEAK">🔴 Fraco</option>
                      <option value="MEDIUM">🟡 Médio</option>
                      <option value="STRONG">🟢 Forte</option>
                    </SearchableSelect>
                  </Field>
                </Paper>
              )}
            </Box>
          </div>
        </Modal>
      )}
    </div>
  );
}
