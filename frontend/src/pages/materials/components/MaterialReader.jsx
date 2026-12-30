import TopicLinks from "../../../shared/components/TopicLinks.jsx";
import { useEffect, useState } from "react";
import {
  Alert,
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  Paper,
  Stack,
  TextareaAutosize,
  Typography,
} from "@mui/material";
import {
  ArrowLeft,
  ChevronDown,
  Download,
  ExternalLink,
  Maximize,
  Minimize,
  NotebookPen,
  PencilLine,
  Save,
  X,
} from "lucide-react";
import {
  Input,
  SearchableSelect,
} from "../../../shared/components/FormControls.jsx";
import { Field, PrimaryButton } from "../../../shared/components/UI.jsx";
import { fileUrl } from "../../../shared/services/api.js";
import { materialLabels } from "../../../shared/utils/utils.js";
import { returnToLibrary } from "../hooks/useMaterialRoute.js";
import MaterialPreview from "./MaterialPreview.jsx";
import TextMaterialEditor from "./TextMaterialEditor.jsx";

function StudyPanel({ model, working, onClose }) {
  const {
    active,
    draft,
    setDraft,
    editorBusy,
    editorError,
    hasTextEditor,
    documentLoading,
    updateStatus,
    saveDocument,
  } = model;
  const [editingDocument, setEditingDocument] = useState(false);
  return (
    <Stack
      className="nimbo-theme"
      spacing={3}
      sx={{ p: { xs: 2, sm: 3 }, pb: 8 }}
    >
      <Stack
        direction="row"
        sx={{ alignItems: "center", justifyContent: "space-between" }}
      >
        <Typography variant="h6" component="h2" fontWeight={700}>
          Anotações e progresso
        </Typography>
        <IconButton aria-label="Fechar painel" onClick={onClose}>
          <X size={20} />
        </IconButton>
      </Stack>
      <Box>
        {active.assetId && active.type === "DOCX" && (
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
                  Ao salvar, será criada uma nova versão DOCX em formatação
                  simples. O arquivo original permanece disponível para
                  download. Tabelas, imagens e formatação avançada não são
                  preservadas no texto editado.
                </p>
              </div>
            </AccordionDetails>
          </Accordion>
        )}
        {(!hasTextEditor || editingDocument) && (
          <Stack
            component="section"
            spacing={1.5}
            sx={{
              mt: hasTextEditor ? 3 : 0,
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
                    As anotações serão adicionadas ao final do PDF. As páginas
                    originais serão preservadas.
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
            {editorError && <Alert severity="error">{editorError}</Alert>}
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
                disabled={hasTextEditor && (documentLoading || !!editorError)}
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
      <Paper
        component="aside"
        variant="outlined"
        sx={{
          p: 2,
          borderRadius: 2,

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
            onChange={(e) => updateStatus(active, "readDone", e.target.checked)}
          />{" "}
          Já li este material
        </label>
        <label className="reader-check">
          <input
            type="checkbox"
            checked={!!active.reviewed}
            onChange={(e) => updateStatus(active, "reviewed", e.target.checked)}
          />{" "}
          Já revisei
        </label>
        <Field label="Quanto domino?">
          <SearchableSelect
            value={active.mastery || "WEAK"}
            onChange={(e) => updateStatus(active, "mastery", e.target.value)}
          >
            <option value="WEAK">🔴 Fraco</option>
            <option value="MEDIUM">🟡 Médio</option>
            <option value="STRONG">🟢 Forte</option>
          </SearchableSelect>
        </Field>
      </Paper>
    </Stack>
  );
}

export default function MaterialReader({ model, working, action, navigate }) {
  const { active, editorBusy } = model;
  const [expanded, setExpanded] = useState(false);
  const [editingText, setEditingText] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  useEffect(() => {
    if (!expanded) return;
    function exit(event) {
      if (event.key === "Escape") setExpanded(false);
    }
    window.addEventListener("keydown", exit);
    return () => window.removeEventListener("keydown", exit);
  }, [expanded]);
  const back = (
    <Button
      startIcon={<ArrowLeft size={18} />}
      aria-label="Voltar para materiais"
      onClick={returnToLibrary}
      sx={{ flexShrink: 0 }}
    >
      Materiais
    </Button>
  );
  if (!active)
    return (
      <Box sx={{ maxWidth: 640, mx: "auto", p: 3 }}>
        {back}
        <Alert severity="info" sx={{ mt: 2 }}>
          Este material não está disponível na sua biblioteca.
        </Alert>
      </Box>
    );
  return (
    <Stack
      className="material-reader"
      data-expanded={expanded}
      sx={{
        height: "100%",
        minHeight: 0,
        minWidth: 0,
        position: "relative",
        bgcolor: "background.default",
      }}
    >
      <Box
        component="header"
        sx={{
          display: expanded ? "none" : "flex",
          alignItems: "center",
          gap: { xs: 1, sm: 2 },
          pl: { xs: 1, sm: 2 },
          pr: { xs: 1, md: 8 },
          py: 1.25,
          flexWrap: "wrap",
          borderBottom: 1,
          borderColor: "divider",
          bgcolor: "background.paper",
        }}
      >
        {back}
        <Divider orientation="vertical" flexItem />
        <Box sx={{ flex: "1 1 0", mr: { xs: 6, md: 0 }, minWidth: 0 }}>
          <Typography
            component="h1"
            variant="h6"
            noWrap
            title={active.title}
            sx={{ fontWeight: 700, fontSize: { xs: "1rem", sm: "1.15rem" } }}
          >
            {active.title}
          </Typography>
          <Typography variant="body2" color="text.secondary" noWrap>
            {[materialLabels[active.type] || active.type, active.topic?.title]
              .filter(Boolean)
              .join(" · ")}
          </Typography>
        </Box>
        <Stack
          direction="row"
          sx={{
            flexWrap: "wrap",
            alignItems: "center",
            gap: 1,
            width: { xs: "100%", md: "auto" },
          }}
        >
          <TopicLinks
            current="materials"
            topic={active.topic}
            navigate={navigate}
          />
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
              <Button href={fileUrl(active.originalAssetId, true)} size="small">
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

          <Button
            size="small"
            variant="contained"
            startIcon={<NotebookPen size={17} />}
            onClick={() => setToolsOpen(true)}
          >
            Anotações e progresso
          </Button>
        </Stack>
      </Box>
      <IconButton
        aria-label={expanded ? "Sair da tela cheia" : "Tela cheia"}
        title={expanded ? "Sair da tela cheia" : "Tela cheia"}
        onClick={() => setExpanded(!expanded)}
        sx={{
          position: "absolute",
          right: 12,
          top: expanded ? 12 : 16,
          bgcolor: "background.paper",
          boxShadow: expanded ? 2 : 0,
          zIndex: 1,
          "&:hover": { bgcolor: "background.default" },
        }}
      >
        {expanded ? <Minimize size={20} /> : <Maximize size={20} />}
      </IconButton>
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflow: "auto",
          bgcolor: active.textContent ? "#f4f8fc" : "background.paper",
          p: expanded ? 0 : { xs: 0.75, sm: 1.5 },
          "& iframe": { display: "block" },
        }}
      >
        <MaterialPreview material={active} expanded={expanded} />
      </Box>
      <Drawer
        anchor="right"
        open={toolsOpen}
        onClose={() => setToolsOpen(false)}
        slotProps={{ paper: { sx: { width: "min(460px, 100vw)" } } }}
      >
        <StudyPanel
          model={model}
          working={working}
          onClose={() => setToolsOpen(false)}
        />
      </Drawer>
      {editingText && (
        <TextMaterialEditor
          key={active.id}
          material={active}
          action={action}
          working={working}
          onClose={() => setEditingText(false)}
        />
      )}
    </Stack>
  );
}
