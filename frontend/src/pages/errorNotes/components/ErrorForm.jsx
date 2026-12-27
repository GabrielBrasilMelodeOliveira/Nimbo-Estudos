import { useState } from "react";
import { TextareaAutosize } from "@mui/material";
import { Input } from "../../../shared/components/FormControls.jsx";
import {
  Modal,
  Field,
  PrimaryButton,
  SubtleButton,
  TopicSelect,
} from "../../../shared/components/UI.jsx";
import { ScreenshotInput } from "../../../shared/components/ScreenshotInput.jsx";
export default function ErrorForm({
  data,
  working,
  setOpen,
  form,
  setForm,
  save,
  fixedTopic = false,
}) {
  const [imageUploads, setImageUploads] = useState({
    question: false,
    answer: false,
  });
  const uploading = Object.values(imageUploads).some(Boolean);
  const uploadStatus = (side) => (pending) =>
    setImageUploads((current) => ({ ...current, [side]: pending }));
  return (
    <Modal
      title="Registrar erro"
      subtitle="O erro será incluído automaticamente nos flashcards. Com um ou dois prints, todos os campos de texto são opcionais."
      wide
      onClose={() => {
        if (!working && !uploading) setOpen(false);
      }}
    >
      <form
        className="form-stack"
        onSubmit={(event) => {
          if (uploading) event.preventDefault();
          else save(event);
        }}
      >
        {!fixedTopic && (
          <Field label="Assunto">
            <TopicSelect
              topics={data.topics}
              value={form.topicId}
              onChange={(v) =>
                setForm({
                  ...form,
                  topicId: v,
                })
              }
            />
          </Field>
        )}
        <Field label="Fonte da questão">
          <Input
            required={!form.questionImageId && !form.answerImageId}
            maxLength="220"
            placeholder="Ex.: Cesgranrio — Questão 32"
            value={form.source}
            onChange={(e) =>
              setForm({
                ...form,
                source: e.target.value,
              })
            }
          />
        </Field>
        <div className="screenshot-pair">
          <ScreenshotInput
            label="Print da questão"
            onUploadingChange={uploadStatus("question")}
            id={form.questionImageId}
            onChange={(id) =>
              setForm((f) => ({
                ...f,
                questionImageId: id,
              }))
            }
            disabled={working}
          />
          <ScreenshotInput
            label="Print da resposta"
            onUploadingChange={uploadStatus("answer")}
            id={form.answerImageId}
            onChange={(id) =>
              setForm((f) => ({
                ...f,
                answerImageId: id,
              }))
            }
            disabled={working}
          />
        </div>
        <Field label="Qual foi a pegadinha? Por que errei?">
          <TextareaAutosize
            required={!form.questionImageId && !form.answerImageId}
            minRows="3"
            maxLength="20000"
            value={form.trap}
            onChange={(e) =>
              setForm({
                ...form,
                trap: e.target.value,
              })
            }
          />
        </Field>
        <Field label="Qual é o raciocínio correto?">
          <TextareaAutosize
            required={!form.questionImageId && !form.answerImageId}
            minRows="3"
            maxLength="20000"
            value={form.correctAnswer}
            onChange={(e) =>
              setForm({
                ...form,
                correctAnswer: e.target.value,
              })
            }
          />
        </Field>
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={form.recurring}
            onChange={(e) =>
              setForm({
                ...form,
                recurring: e.target.checked,
              })
            }
          />{" "}
          Já errei isso mais de uma vez
        </label>
        <div className="modal-actions">
          <SubtleButton
            type="button"
            disabled={working || uploading}
            onClick={() => setOpen(false)}
          >
            Cancelar
          </SubtleButton>
          <PrimaryButton type="submit" loading={working || uploading}>
            Salvar no caderno
          </PrimaryButton>
        </div>
      </form>
    </Modal>
  );
}
