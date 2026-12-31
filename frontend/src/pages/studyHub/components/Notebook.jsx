import { useEffect, useState, useRef } from "react";
import { Alert, Button, Box, Stack, Typography } from "@mui/material";
import { Check, Save } from "lucide-react";
import { api } from "../../../shared/services/api.js";
import { createAccountSessionStorage } from "../../../shared/utils/accountStorage.js";

function validateNote(value) {
  if (typeof value?.content !== "string") {
    throw new Error("As anotações vieram incompletas. Tente novamente.");
  }
}

export default function Notebook({ topic, onCard }) {
  const [selection, select] = useState("");
  const [storage] = useState(createAccountSessionStorage);
  const key = "hub:draft:" + topic.id;
  const path = "topics/" + topic.id + "/notebook";
  const [attempt, retry] = useState(0);
  const [text, setText] = useState("");
  const [saved, setSaved] = useState(null);
  const [error, setError] = useState("");
  const [conflict, setConflict] = useState(false);
  const [saving, setSaving] = useState(false);
  const [cached, setCached] = useState(true);
  const busy = useRef(false);
  const latest = useRef("");
  const active = useRef(false);
  const dirty = saved && text !== saved.content;
  useEffect(() => {
    let mounted = true;
    active.current = true;
    setError("");
    api(path)
      .then((value) => {
        if (!mounted) return;
        validateNote(value);
        let draft;
        try {
          const local = JSON.parse(storage.getItem(key));
          if (typeof local?.content === "string") draft = local;
        } catch {
          /* Storage may be disabled. */
        }
        setSaved(value);
        latest.current = draft?.content ?? value.content;
        setText(latest.current);
        if (
          draft &&
          draft.content !== value.content &&
          draft.revision !== value.revision
        )
          setConflict(true);
      })
      .catch((e) => {
        if (mounted) setError(e.message);
      });
    return () => {
      mounted = false;
      active.current = false;
    };
  }, [attempt]);
  function cache(content, base) {
    try {
      if (content === base.content) storage.removeItem(key);
      else
        storage.setItem(
          key,
          JSON.stringify({ content, revision: base.revision }),
        );
      setCached(true);
    } catch {
      setCached(false);
    }
  }
  async function save() {
    if (!dirty || busy.current || conflict) return;
    busy.current = true;
    setSaving(true);
    setError("");
    try {
      const value = await api(path, "PUT", {
        revision: saved.revision,
        content: text,
      });
      if (!active.current) return;
      validateNote(value);
      setSaved(value);
      cache(latest.current, value);
    } catch (e) {
      if (e.status === 409) setConflict(true);
      else setError(e.message);
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }
  useEffect(() => {
    if (!dirty || saving || error || conflict) return;
    const timeout = setTimeout(save, 1600);
    return () => clearTimeout(timeout);
  }, [text, saved, saving, conflict, error, cached, dirty]);
  function discard() {
    if (!window.confirm("Descartar seu rascunho e carregar a versão da conta?"))
      return;
    cache(saved.content, saved);
    setConflict(false);
    setSaved(null);
    retry((n) => n + 1);
  }
  if (!saved)
    return error ? (
      <Alert
        severity="error"
        action={
          <Button onClick={() => retry((n) => n + 1)}>Tentar novamente</Button>
        }
      >
        {error}
      </Alert>
    ) : (
      <Typography color="text.secondary">Abrindo anotações…</Typography>
    );
  return (
    <Stack sx={{ height: "100%", minHeight: 285, gap: 1.5 }}>
      <Stack
        direction="row"
        sx={{ alignItems: "center", gap: 1, justifyContent: "space-between" }}
      >
        <Typography fontWeight={700}>Anotações do assunto</Typography>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: "flex", alignItems: "center", gap: 0.45 }}
          aria-live="polite"
        >
          {saving ? (
            "Salvando…"
          ) : dirty ? (
            "Rascunho"
          ) : saved.revision != null ? (
            <>
              <Check size={14} />
              Salvo
            </>
          ) : (
            ""
          )}
        </Typography>
      </Stack>
      {error && <Alert severity="error">{error}</Alert>}
      {!cached && dirty && (
        <Alert severity="warning">
          O navegador não guardou o rascunho. Salve antes de sair.
        </Alert>
      )}
      {conflict && (
        <Alert severity="warning">
          Há outra versão na conta. Copie o texto que deseja manter antes de
          recarregar.
          <Button size="small" onClick={discard}>
            Carregar versão da conta
          </Button>
        </Alert>
      )}
      <Box
        component="textarea"
        aria-label="Anotações do assunto"
        maxLength={100000}
        placeholder="Escreva o que aprendeu. Selecione um trecho para criar um flashcard."
        value={text}
        onSelect={(event) => {
          const field = event.currentTarget;
          select(
            field.value.slice(field.selectionStart, field.selectionEnd).trim(),
          );
        }}
        onChange={(e) => {
          select("");
          latest.current = e.target.value;
          setText(e.target.value);
          setError("");
          cache(e.target.value, saved);
        }}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
            e.preventDefault();
            save();
          }
        }}
        sx={{
          width: "100%",
          boxSizing: "border-box",
          resize: "none",
          border: 1,
          borderColor: "divider",
          borderRadius: 1.5,
          p: 1.75,
          flex: 1,
          minHeight: 185,
          font: "inherit",
          color: "text.primary",
          fontSize: 15,
          lineHeight: 1.8,
          backgroundColor: "#fbfcfe",
          "&:focus": { outline: "2px solid", outlineColor: "primary.main" },
        }}
      />
      <Stack
        direction="row"
        sx={{ alignItems: "center", gap: 1, justifyContent: "space-between" }}
      >
        {selection && onCard ? (
          selection.length > 20000 ? (
            <Typography color="error" variant="caption">
              Selecione até 20.000 caracteres
            </Typography>
          ) : (
            <Button
              size="small"
              variant="outlined"
              onClick={() => onCard(selection)}
            >
              Criar flashcard
            </Button>
          )
        ) : (
          <Typography variant="caption" color="text.secondary">
            {text.length.toLocaleString("pt-BR")} / 100.000
          </Typography>
        )}
        <Button
          startIcon={<Save size={16} />}
          variant="contained"
          size="small"
          disabled={!dirty || saving || conflict}
          onClick={save}
        >
          Salvar anotações
        </Button>
      </Stack>
    </Stack>
  );
}
