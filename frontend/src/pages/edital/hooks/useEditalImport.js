import { useMemo, useCallback, useEffect, useRef, useState } from "react";
import { api, uploadFile } from "../../../shared/services/api.js";
import { reviewGroups, importSuccessMessage } from "../utils/editalImport.js";

export default function useEditalImport({
  action,
  working,
  disciplines,
  topics,
}) {
  const [mode, setMode] = useState(null);
  const [step, setStep] = useState("edit");
  const [groups, setGroups] = useState([]);
  const [asset, setAsset] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const requestVersion = useRef(0);
  const draftSequence = useRef(0);
  const newGroup = (discipline = "", text = "") => ({
    id: ++draftSequence.current,
    discipline,
    text,
  });
  useEffect(
    () => () => {
      requestVersion.current++;
    },
    [],
  );
  function reset() {
    requestVersion.current++;
    setError("");
    setPreview(null);
    setAsset(null);
    setGroups([]);
    setStep("edit");
    setUploading(false);
  }
  function open(nextMode) {
    reset();
    setMode(nextMode);
    if (nextMode === "manual") setGroups([newGroup()]);
  }
  function close() {
    if (saving || working) return;
    reset();
    setMode(null);
  }
  async function load(file) {
    if (!file) return;
    if (!/\.(pdf|docx)$/i.test(file.name)) {
      setError(
        "Envie PDF ou Word (.docx). Para .doc, abra no Word e use Salvar como .docx.",
      );
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setError(
        "O arquivo deve ter até 20 MB. Envie somente o conteúdo programático.",
      );
      return;
    }
    const request = ++requestVersion.current;
    setUploading(true);
    setError("");
    setAsset(null);
    setPreview(null);
    setGroups([]);
    try {
      const stored = await uploadFile(file);
      if (request !== requestVersion.current) return;
      const parsed = await api("edital/preview", "POST", {
        assetId: stored.id,
      });
      if (request !== requestVersion.current) return;
      setAsset(stored);
      setPreview(parsed);
      setGroups(
        parsed.groups.map((group) =>
          newGroup(group.discipline, group.topics.join("\n")),
        ),
      );
    } catch (exception) {
      if (request === requestVersion.current) setError(exception.message);
    } finally {
      if (request === requestVersion.current) setUploading(false);
    }
  }
  const review = useMemo(
    () => reviewGroups(groups, disciplines, topics),
    [groups, disciplines, topics],
  );
  function continueReview() {
    if (review.error) {
      setError(review.error);
      return;
    }
    setError("");
    setStep("review");
  }
  async function save() {
    if (saving || working || review.error || (mode === "file" && !asset))
      return;
    setSaving(true);
    setError("");
    try {
      const success = await action(
        mode === "file" ? "edital/import" : "edital/append",
        "POST",
        {
          ...(mode === "file" ? { assetId: asset.id } : {}),
          groups: review.groups,
        },
        importSuccessMessage,
      );
      if (success) {
        reset();
        setMode(null);
      } else
        setError(
          "A inclusão não foi concluída. Confira o aviso do sistema e tente novamente; sua prévia foi mantida.",
        );
    } catch (exception) {
      setError(exception.message);
    } finally {
      setSaving(false);
    }
  }
  const changeGroup = useCallback(
    (id, changes) =>
      setGroups((current) =>
        current.map((group) =>
          group.id === id ? { ...group, ...changes } : group,
        ),
      ),
    [],
  );
  const removeGroup = useCallback(
    (id) => setGroups((current) => current.filter((group) => group.id !== id)),
    [],
  );
  return {
    mode,
    step,
    setStep,
    groups,
    asset,
    preview,
    error,
    uploading,
    saving,
    review,
    busy: working || saving || uploading,
    open,
    close,
    load,
    save,
    continueReview,
    changeFile: reset,
    changeGroup,
    removeGroup,
    addGroup: () => setGroups((current) => [...current, newGroup()]),
  };
}
