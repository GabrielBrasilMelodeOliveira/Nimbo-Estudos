import { useState } from "react";
import { Alert, Stack } from "@mui/material";
import { Save } from "lucide-react";
import { Input } from "../../../shared/components/FormControls.jsx";
import {
  Field,
  Modal,
  PrimaryButton,
  SubtleButton,
} from "../../../shared/components/UI.jsx";

export default function TextMaterialEditor({
  material,
  action,
  working,
  onClose,
}) {
  const [title, setTitle] = useState(material.title);
  const [content, setContent] = useState(material.textContent);
  const [failed, setFailed] = useState(false);
  const changed = title !== material.title || content !== material.textContent;
  const canSave = changed && title.trim() && content.trim();

  const save = async (event) => {
    event.preventDefault();
    if (!canSave || working) return;
    setFailed(false);
    const saved = await action(
      `materials/${material.id}/text`,
      "PUT",
      { title: title.trim(), textContent: content },
      "Texto atualizado!",
    );
    if (saved) onClose();
    else setFailed(true);
  };

  return (
    <Modal
      title="Editar texto"
      wide
      onClose={() => {
        if (
          !working &&
          (!changed || window.confirm("Descartar alterações no texto?"))
        )
          onClose();
      }}
    >
      <Stack component="form" spacing={2} onSubmit={save}>
        <Field label="Título">
          <Input
            required
            maxLength={140}
            value={title}
            disabled={working}
            onChange={(event) => setTitle(event.target.value)}
          />
        </Field>
        <Field label="Texto do material">
          <Input
            required
            autoFocus
            multiline
            minRows={8}
            maxRows={22}
            maxLength={100000}
            value={content}
            disabled={working}
            onChange={(event) => setContent(event.target.value)}
            sx={{ lineHeight: 1.65, p: 2 }}
          />
        </Field>
        {failed && (
          <Alert severity="error">
            Não foi possível salvar. Tente novamente.
          </Alert>
        )}
        <Stack
          direction="row"
          sx={{ justifyContent: "flex-end", gap: 1, flexWrap: "wrap" }}
        >
          <SubtleButton type="button" disabled={working} onClick={onClose}>
            Cancelar
          </SubtleButton>
          <PrimaryButton
            type="submit"
            loading={working}
            disabled={!canSave}
            startIcon={<Save size={17} />}
          >
            Salvar alterações
          </PrimaryButton>
        </Stack>
      </Stack>
    </Modal>
  );
}
