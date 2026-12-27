import { Stack, ToggleButton, ToggleButtonGroup } from "@mui/material";
import { UploadCloud } from "lucide-react";
import {
  Input,
  SearchableSelect,
} from "../../../shared/components/FormControls.jsx";
import {
  Modal,
  Field,
  PrimaryButton,
  SubtleButton,
  TopicSelect,
} from "../../../shared/components/UI.jsx";
import { previewUrl } from "../../../shared/services/api.js";
import { materialLabels } from "../../../shared/utils/utils.js";
export default function MaterialForm({
  model,
  data,
  working,
  fixedTopic = false,
}) {
  const {
    mode,
    setMode,
    setOpen,
    form,
    setForm,
    uploading,
    formError,
    setFormError,
    save,
    attach,
  } = model;
  return (
    <Modal
      title="Adicionar material"
      subtitle="Envie um arquivo, cole um link ou escreva um texto."
      onClose={() => !uploading && !working && setOpen(false)}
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
        {!fixedTopic && (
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
        )}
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
          <SubtleButton
            type="button"
            disabled={working || uploading}
            onClick={() => setOpen(false)}
          >
            Cancelar
          </SubtleButton>
          <PrimaryButton type="submit" loading={working || uploading}>
            Salvar material
          </PrimaryButton>
        </div>
      </form>
    </Modal>
  );
}
