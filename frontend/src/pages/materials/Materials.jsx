import { TopicScope } from "../../shared/components/TopicLinks.jsx";
import { useLayoutEffect, useRef } from "react";
import {
  Alert,
  Stack,
  Paper,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import MaterialReader from "./components/MaterialReader.jsx";
import { openMaterial } from "./hooks/useMaterialRoute.js";
import {
  Input,
  SearchableSelect,
} from "../../shared/components/FormControls.jsx";
import { Button } from "@mui/material";
import {
  LibraryBig,
  Plus,
  Link2,
  FileText,
  Search,
  UploadCloud,
  Eye,
  CheckCircle2,
  SlidersHorizontal,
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
import { previewUrl } from "../../shared/services/api.js";
import { icons, blank, mastery, fmt } from "./utils/pageDefinitions.jsx";
import { useMaterials } from "./hooks/useMaterials.jsx";
export default function Materials({
  data,
  action,
  working,
  focusTopicId,
  navigate,
}) {
  const model = useMaterials({ data, action, working, focusTopicId, navigate });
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
    visible,
    counts,
    save,
    attach,
  } = model;
  const position = useRef(null);
  function read(id) {
    position.current = { id, top: window.scrollY };
    openMaterial(id);
  }
  useLayoutEffect(() => {
    if (viewing) {
      if (window.scrollY) window.scrollTo(0, 0);
    } else if (position.current) {
      const { id, top } = position.current;
      document
        .querySelector(`[data-material-id="${id}"]`)
        ?.focus({ preventScroll: true });
      if (top) window.scrollTo(0, top);
    }
  }, [viewing]);
  if (viewing)
    return (
      <MaterialReader
        key={viewing}
        model={model}
        action={action}
        navigate={navigate}
        working={working}
      />
    );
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
              setForm({
                ...blank,
                topicId: String(model.scopedTopic?.id ?? ""),
              });
              setFormError("");
              setOpen(true);
            }}
          >
            <Plus size={18} /> Novo material
          </PrimaryButton>
        </div>
      </div>
      <TopicScope
        current="materials"
        topic={model.scopedTopic}
        clear={() => model.setTopicId("")}
        navigate={navigate}
      />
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
                    data-material-id={m.id}
                    onClick={() => read(m.id)}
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
                      <Button onClick={() => read(m.id)} type="button">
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
    </div>
  );
}
