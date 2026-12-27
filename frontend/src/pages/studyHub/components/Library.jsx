import { memo, useEffect, useState } from "react";
import {
  Box,
  Stack,
  Paper,
  Typography,
  Button,
  Tooltip,
  IconButton,
  Select,
  MenuItem,
  Checkbox,
  FormControlLabel,
} from "@mui/material";
import {
  ArrowRight,
  BookOpen,
  Download,
  ExternalLink,
  Maximize,
  Minimize,
  PencilLine,
  Plus,
} from "lucide-react";
import { fileUrl } from "../../../shared/services/api.js";
import { materialLabels } from "../../../shared/utils/utils.js";
import { useMaterials } from "../../materials/hooks/useMaterials.jsx";
import MaterialForm from "../../materials/components/MaterialForm.jsx";
import MaterialPreview from "../../materials/components/MaterialPreview.jsx";
import TextMaterialEditor from "../../materials/components/TextMaterialEditor.jsx";
import { blank, icons } from "../../materials/utils/pageDefinitions.jsx";
import { recall, remember } from "../preferences.js";

function Tool({ label, children, ...props }) {
  return (
    <Tooltip title={label}>
      <IconButton size="small" aria-label={label} {...props}>
        {children}
      </IconButton>
    </Tooltip>
  );
}
export default memo(function Library({
  topic,
  data,
  action,
  working,
  initialId,
}) {
  const key = "material:" + topic.id;
  const [id, setId] = useState(() => initialId || recall(key));
  const [full, setFull] = useState(false);
  const [edit, setEdit] = useState(false);
  const model = useMaterials({
    data,
    action,
    working,
    focusTopicId: String(topic.id),
    onCreated: (m) => setId(String(m.id)),
  });
  const list = model.visible;
  const active =
    list.find((m) => String(m.id) === id) ||
    list.find((m) => !m.readDone) ||
    list[0];
  const unread = list.find((m) => !m.readDone && m.id !== active?.id);
  const Icon = icons[active?.type] || BookOpen;
  useEffect(() => {
    if (active) {
      setId(String(active.id));
      remember(key, active.id);
    }
  }, [active?.id, key]);
  useEffect(() => {
    if (!full) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const close = (e) => {
      if (e.key === "Escape" && !document.querySelector('[role="dialog"]'))
        setFull(false);
    };
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("keydown", close);
      document.body.style.overflow = previous;
    };
  }, [full]);
  function add() {
    model.setForm({ ...blank, topicId: String(topic.id) });
    model.setFormError("");
    model.setMode("file");
    model.setOpen(true);
  }
  return (
    <Paper
      component="section"
      aria-label="Leitor de materiais"
      variant="outlined"
      sx={{
        display: "flex",
        flexDirection: "column",
        minHeight: 0,
        overflow: "hidden",
        "@container workspace (max-width: 850px)": {
          height: full ? "100dvh" : active ? "max(410px, 57dvh)" : "auto",
        },
        ...(full && {
          position: "fixed",
          inset: 0,
          zIndex: 1250,
          borderRadius: "0!important",
        }),
      }}
    >
      <Stack
        direction="row"
        sx={{
          alignItems: "center",
          gap: 1,
          p: 1.25,
          borderBottom: 1,
          borderColor: "divider",
        }}
      >
        <Box
          sx={{
            display: "grid",
            placeItems: "center",
            color: "primary.main",
            mx: 0.5,
          }}
        >
          <Icon size={19} />
        </Box>
        {active ? (
          <Select
            size="small"
            variant="standard"
            disableUnderline
            inputProps={{ "aria-label": "Material aberto" }}
            value={String(active.id)}
            onChange={(e) => setId(e.target.value)}
            sx={{
              minWidth: 0,
              flex: 1,
              fontWeight: 650,
              "& .MuiSelect-select": {
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                overflow: "hidden",
              },
            }}
          >
            {list.map((m) => (
              <MenuItem
                value={String(m.id)}
                key={m.id}
                sx={{
                  maxWidth: "min(80vw,560px)",
                  whiteSpace: "normal",
                  overflowWrap: "anywhere",
                }}
              >
                {m.title}
              </MenuItem>
            ))}
          </Select>
        ) : (
          <Typography sx={{ flex: 1, fontWeight: 700 }}>
            Material de estudo
          </Typography>
        )}
        <Tool label="Adicionar material" onClick={add}>
          <Plus size={19} />
        </Tool>
        {active && (
          <Tool
            label={full ? "Sair da tela cheia" : "Ampliar leitura"}
            onClick={() => setFull(!full)}
          >
            {full ? <Minimize size={18} /> : <Maximize size={18} />}
          </Tool>
        )}
      </Stack>
      {active ? (
        <>
          <Box
            key={active.id}
            sx={{
              flex: 1,
              minHeight: 0,
              overflow: "auto",
              bgcolor: "#f6f8fa",
              "& article": {
                padding: "clamp(18px,3.2vw,46px)",
                fontSize: full ? "1.22rem" : "1.06rem",
                borderRadius: 0,
              },
            }}
          >
            <MaterialPreview material={active} expanded />
          </Box>
          <Stack
            direction="row"
            sx={{
              borderTop: 1,
              borderColor: "divider",
              py: 0.4,
              px: 1.5,
              alignItems: "center",
              gap: 1,
              flexWrap: "wrap",
            }}
          >
            <Typography
              color="text.secondary"
              variant="caption"
              sx={{ mr: "auto" }}
            >
              {materialLabels[active.type] || "Material"} ·{" "}
              {list.indexOf(active) + 1} de {list.length}
            </Typography>
            {active.readDone && unread && (
              <Tool
                label={"Próxima leitura: " + unread.title}
                onClick={() => setId(String(unread.id))}
              >
                <ArrowRight size={18} />
              </Tool>
            )}
            {active.textContent && (
              <Tool label="Editar texto" onClick={() => setEdit(true)}>
                <PencilLine size={17} />
              </Tool>
            )}
            {active.assetId ? (
              <Tool
                label="Baixar arquivo"
                component="a"
                href={fileUrl(active.assetId, true)}
              >
                <Download size={18} />
              </Tool>
            ) : (
              active.url && (
                <Button
                  size="small"
                  href={active.url}
                  target="_blank"
                  rel="noreferrer"
                  endIcon={<ExternalLink size={14} />}
                >
                  Abrir link
                </Button>
              )
            )}
            <FormControlLabel
              sx={{ mx: 0, "& .MuiFormControlLabel-label": { fontSize: 13 } }}
              control={
                <Checkbox
                  size="small"
                  sx={{ p: 0.75 }}
                  checked={!!active.readDone}
                  disabled={working}
                  onChange={(e) =>
                    model.updateStatus(active, "readDone", e.target.checked)
                  }
                />
              }
              label="Já li"
            />
          </Stack>
        </>
      ) : (
        <Stack
          sx={{
            alignItems: "center",
            justifyContent: "center",
            flex: 1,
            textAlign: "center",
            p: 3,
            gap: 1.5,
          }}
        >
          <Box
            sx={{
              display: "grid",
              placeItems: "center",
              width: 62,
              height: 62,
              borderRadius: "50%",
              color: "primary.main",
              bgcolor: "action.selected",
            }}
          >
            <BookOpen size={29} />
          </Box>
          <Typography variant="h6" fontWeight={700}>
            O que você quer ler?
          </Typography>
          <Typography
            color="text.secondary"
            variant="body2"
            sx={{ maxWidth: 340 }}
          >
            Envie um PDF, HTML interativo, Word ou imagem. Você também pode
            colar um link ou escrever um texto sobre {topic.title}.
          </Typography>
          <Button
            variant="contained"
            onClick={add}
            startIcon={<Plus size={16} />}
          >
            Novo material
          </Button>
        </Stack>
      )}
      {model.open && (
        <MaterialForm model={model} data={data} working={working} fixedTopic />
      )}
      {edit && active?.textContent && (
        <TextMaterialEditor
          material={active}
          action={action}
          working={working}
          onClose={() => setEdit(false)}
        />
      )}
    </Paper>
  );
});
