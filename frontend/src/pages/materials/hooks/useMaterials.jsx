import { useMaterialRoute } from "./useMaterialRoute.js";
import { youtubeVideo } from "../utils/youtube.js";
import { useEffect, useState } from "react";
import { api, uploadFile } from "../../../shared/services/api.js";
import { blank } from "../utils/pageDefinitions.jsx";
export function useMaterials({
  data,
  action,
  working,
  focusTopicId,
  onCreated,
}) {
  const { materialId: viewing } = useMaterialRoute();
  const [documentLoading, setDocumentLoading] = useState(false);
  const [mode, setMode] = useState("link");
  const [open, setOpen] = useState(false),
    [form, setForm] = useState(blank),
    [search, setSearch] = useState(""),
    [filter, setFilter] = useState("all"),
    [stateFilter, setStateFilter] = useState("all"),
    [masteryFilter, setMasteryFilter] = useState("all");
  const [uploading, setUploading] = useState(false),
    [formError, setFormError] = useState(""),
    [draft, setDraft] = useState(""),
    [editorBusy, setEditorBusy] = useState(false),
    [editorError, setEditorError] = useState("");
  const [topicId, setTopicId] = useState(focusTopicId || "");
  const scopedTopic = data.topics?.find((t) => String(t.id) === topicId);
  const library = data.materials.map((m) =>
    m.textContent
      ? { ...m, type: "TEXT" }
      : m.assetId && m.type === "OTHER"
        ? { ...m, type: "HTML" }
        : m,
  );
  const visible = library.filter(
    (m) =>
      (!scopedTopic || scopedTopic.id === m.topic?.id) &&
      (filter === "all" || m.type === filter) &&
      (stateFilter === "all" ||
        (stateFilter === "read"
          ? m.readDone
          : stateFilter === "unread"
            ? !m.readDone
            : stateFilter === "reviewed"
              ? m.reviewed
              : !m.reviewed)) &&
      (masteryFilter === "all" || (m.mastery || "WEAK") === masteryFilter) &&
      `${m.title} ${m.topic?.title || ""} ${m.description || ""} ${m.textContent || ""}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  const counts = {
    all: data.materials.length,
    files: data.materials.filter((m) => m.assetId).length,
    read: data.materials.filter((m) => m.readDone).length,
    reviewed: data.materials.filter((m) => m.reviewed).length,
    strong: data.materials.filter((m) => m.mastery === "STRONG").length,
  };
  const active = viewing ? library.find((m) => String(m.id) === viewing) : null;
  const currentType = active?.type;
  const hasTextEditor = currentType === "DOCX" && !!active?.assetId;
  useEffect(() => {
    if (!active) return;
    let current = true;
    setEditorError("");
    setDraft("");
    setDocumentLoading(hasTextEditor);
    if (hasTextEditor) {
      api(`materials/${active.id}/document`)
        .then((response) => {
          if (current) setDraft(response.content || "");
        })
        .catch((exception) => {
          if (current) setEditorError(exception.message);
        })
        .finally(() => {
          if (current) setDocumentLoading(false);
        });
    } else setDraft(active.notes || "");
    return () => {
      current = false;
    };
  }, [active?.id, active?.assetId, hasTextEditor]);
  const save = async (e) => {
    e.preventDefault();
    setFormError("");
    const text = mode === "text";
    const url = mode === "link" ? form.url.trim() : "";
    const assetId = mode === "file" ? form.assetId : null;
    const title =
      form.title.trim() ||
      (text ? form.textContent.trim().split(/\r?\n/)[0].slice(0, 100) : "");
    if (text && !form.textContent.trim())
      return setFormError("Escreva ou cole o texto do material.");
    if (mode === "file" && !assetId)
      return setFormError("Selecione um arquivo para enviar.");
    if (mode === "link" && !/^https?:\/\//i.test(url))
      return setFormError(
        "Use um link HTTP ou HTTPS. Para arquivos do computador, escolha Arquivo e selecione o arquivo.",
      );
    if (!title) return setFormError("Informe o título do material.");
    const video = youtubeVideo(url);
    if (url && form.type === "VIDEO" && !video)
      return setFormError(
        "Informe o link de um vídeo do YouTube (watch, youtu.be, shorts ou live).",
      );
    if (
      await action(
        "materials",
        "POST",
        {
          ...form,
          title,
          type: url ? (video ? "VIDEO" : form.type) : "OTHER",
          textContent: text ? form.textContent : null,
          url,
          assetId,
          topicId: form.topicId ? Number(form.topicId) : null,
        },
        onCreated
          ? (created) => {
              onCreated(created);
              return "Material adicionado à biblioteca!";
            }
          : "Material adicionado à biblioteca!",
      )
    ) {
      if (topicId && topicId !== String(form.topicId)) setTopicId("");
      setSearch("");
      setFilter("all");
      setStateFilter("all");
      setMasteryFilter("all");
      setOpen(false);
      setForm(blank);
    }
  };
  const attach = async (file, preview = false) => {
    if (!file) return;
    setUploading(true);
    setFormError("");
    try {
      const uploaded = await uploadFile(file);
      if (preview) {
        if (!uploaded.type.startsWith("image/"))
          throw new Error("A capa deve ser uma imagem.");
        setForm((f) => ({
          ...f,
          previewAssetId: uploaded.id,
        }));
      } else {
        setForm((f) => ({
          ...f,
          assetId: uploaded.id,
          title: f.title || file.name.replace(/\.[^.]+$/, "").slice(0, 140),
        }));
      }
    } catch (e) {
      setFormError(e.message);
    } finally {
      setUploading(false);
    }
  };
  const updateStatus = async (m, field, value) => {
    await action(
      `materials/${m.id}/status`,
      "PATCH",
      {
        [field]: value,
      },
      "Progresso do material atualizado.",
    );
  };
  const saveDocument = async () => {
    if (!active || (hasTextEditor && (documentLoading || editorError))) return;
    setEditorBusy(true);
    setEditorError("");
    try {
      if (hasTextEditor) {
        await api(`materials/${active.id}/document`, "PUT", {
          content: draft,
        });
      } else if (currentType === "PDF" && active.assetId) {
        await api(`materials/${active.id}/document`, "PUT", {
          content: draft,
        });
      } else
        await api(`materials/${active.id}/status`, "PATCH", {
          notes: draft,
        });
      // Respeitar a atualização de dados ao retornar do editor.
      await action(
        `materials/${active.id}/status`,
        "PATCH",
        {
          readDone: true,
        },
        "Alterações salvas no seu material!",
      );
    } catch (e) {
      setEditorError(e.message);
    } finally {
      setEditorBusy(false);
    }
  };
  return {
    scopedTopic,
    setTopicId,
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
  };
}
