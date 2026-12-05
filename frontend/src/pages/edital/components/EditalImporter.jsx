import {
  Alert,
  Box,
  Button,
  Chip,
  LinearProgress,
  Paper,
  Stack,
  Step,
  StepLabel,
  Stepper,
  Typography,
} from "@mui/material";
import { Check, FileText, Plus, UploadCloud } from "lucide-react";
import { Modal } from "../../../shared/components/UI.jsx";
import { fileUrl } from "../../../shared/services/api.js";
import { dateBR } from "../../../shared/utils/utils.js";
import useEditalImport from "../hooks/useEditalImport.js";
import EditalGroupEditor from "./EditalGroupEditor.jsx";
import EditalImportGuide from "./EditalImportGuide.jsx";

export default function EditalImporter({
  action,
  working,
  history = [],
  disciplines = [],
  topics = [],
}) {
  const state = useEditalImport({ action, working, disciplines, topics });
  const canEdit = state.mode === "manual" || state.preview;
  return (
    <>
      <Paper
        component="section"
        aria-label="Adicionar conteúdo ao edital"
        variant="outlined"
        sx={{ p: { xs: 2, md: 3 } }}
      >
        <Stack spacing={2}>
          <Typography variant="h6">Monte ou amplie seu edital</Typography>
          <Typography color="text.secondary">
            Adicione novas disciplinas e assuntos ao que você já tem. Seu
            histórico e progresso continuam preservados.
          </Typography>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "minmax(0, 1fr)",
                md: "repeat(2, minmax(0, 1fr))",
              },
              gap: 2,
            }}
          >
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Stack spacing={1.5}>
                <Typography fontWeight={700}>Adicionar sem arquivo</Typography>
                <Typography variant="body2">
                  Empilhe disciplinas, digite ou cole os assuntos e confira tudo
                  antes de salvar.
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<Plus size={18} />}
                  disabled={working}
                  onClick={() => state.open("manual")}
                >
                  Adicionar disciplinas
                </Button>
              </Stack>
            </Paper>
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Stack spacing={1.5}>
                <Typography fontWeight={700}>
                  Importar do Word ou PDF
                </Typography>
                <Typography variant="body2">
                  Use o modelo Word, envie seu arquivo e ajuste as disciplinas
                  identificadas na prévia.
                </Typography>
                <Button
                  variant="outlined"
                  startIcon={<UploadCloud size={18} />}
                  disabled={working}
                  onClick={() => state.open("file")}
                >
                  Importar arquivo
                </Button>
              </Stack>
            </Paper>
          </Box>
          {history.length > 0 && (
            <Typography variant="caption" color="text.secondary">
              Último arquivo:{" "}
              <Box
                component="a"
                href={fileUrl(history[0].assetId, true)}
                sx={{ textDecoration: "underline" }}
              >
                {history[0].fileName}
              </Box>
              {" · "}
              {history[0].addedTopics} assuntos adicionados ·{" "}
              {dateBR(history[0].importedAt)}
            </Typography>
          )}
        </Stack>
      </Paper>
      {state.mode && (
        <Modal
          title={
            state.mode === "manual"
              ? "Adicionar disciplinas ao edital"
              : "Importar Word ou PDF"
          }
          subtitle="As inclusões se somam ao edital atual. Nada será substituído."
          wide
          onClose={state.close}
        >
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <Stepper
              activeStep={state.step === "review" ? 1 : 0}
              alternativeLabel
            >
              <Step>
                <StepLabel>
                  {state.mode === "manual"
                    ? "Preencher disciplinas"
                    : "Enviar e ajustar"}
                </StepLabel>
              </Step>
              <Step>
                <StepLabel>Conferir e adicionar</StepLabel>
              </Step>
            </Stepper>
            {state.error && <Alert severity="error">{state.error}</Alert>}
            {state.step === "edit" ? (
              <>
                {state.mode === "file" && !state.asset && (
                  <>
                    <Button
                      component="label"
                      variant="contained"
                      startIcon={<UploadCloud size={18} />}
                      disabled={state.busy}
                    >
                      {state.uploading
                        ? "Lendo arquivo..."
                        : "Selecionar Word ou PDF"}
                      <input
                        hidden
                        type="file"
                        aria-label="Arquivo do edital"
                        accept=".pdf,.docx"
                        disabled={state.busy}
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          event.target.value = "";
                          state.load(file);
                        }}
                      />
                    </Button>
                    {state.uploading && (
                      <LinearProgress aria-label="Lendo edital" />
                    )}
                    <EditalImportGuide />
                  </>
                )}
                {state.asset && (
                  <Stack
                    direction="row"
                    sx={{ alignItems: "center", gap: 1, flexWrap: "wrap" }}
                  >
                    <FileText size={20} />
                    <Typography sx={{ flex: 1 }}>
                      {state.asset.originalName}
                    </Typography>
                    <Button disabled={state.busy} onClick={state.changeFile}>
                      Trocar arquivo
                    </Button>
                  </Stack>
                )}
                {state.preview?.warnings.map((warning, index) => (
                  <Alert severity="warning" key={index}>
                    {warning}
                  </Alert>
                ))}
                {canEdit && (
                  <>
                    <Typography variant="body2" color="text.secondary">
                      {state.groups.length} disciplinas na prévia. Cada bloco
                      abaixo é uma disciplina; acrescente quantas precisar.
                      Todas serão conferidas e incluídas de uma vez. Assuntos
                      repetidos na mesma disciplina serão ignorados.
                    </Typography>
                    <EditalGroupEditor
                      groups={state.groups}
                      disciplines={disciplines}
                      onChange={state.changeGroup}
                      onAdd={state.addGroup}
                      onRemove={state.removeGroup}
                      disabled={state.busy}
                    />
                    <Button
                      variant="contained"
                      onClick={state.continueReview}
                      disabled={state.busy}
                    >
                      Conferir inclusão
                    </Button>
                  </>
                )}
              </>
            ) : (
              <>
                <Typography variant="h6">
                  Confira o que será acrescentado
                </Typography>
                <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1 }}>
                  <Chip
                    label={`${state.review.addedDisciplines || 0} novas disciplinas`}
                    color="primary"
                  />
                  <Chip
                    label={`${state.review.addedTopics || 0} novos assuntos`}
                    color="primary"
                  />
                  <Chip
                    label={`${state.review.skippedTopics || 0} assuntos repetidos`}
                  />
                </Stack>
                <Alert severity="info">
                  Disciplinas com o mesmo nome serão reutilizadas. Assuntos
                  existentes mantêm status, revisões e registros; nada será
                  apagado. As contagens serão conferidas novamente ao salvar.
                </Alert>
                <Stack
                  spacing={1.5}
                  sx={{ maxHeight: "45dvh", overflowY: "auto" }}
                >
                  {state.review.groups?.map((group, index) => (
                    <Paper variant="outlined" key={index} sx={{ p: 2 }}>
                      <Typography fontWeight={700}>
                        {group.discipline} · {group.topics.length} assuntos
                      </Typography>
                      {group.topics.length ? (
                        <Box
                          component="ul"
                          sx={{ m: 0, pl: 2.5, overflowWrap: "anywhere" }}
                        >
                          {group.topics.map((topic, position) => (
                            <li key={position}>{topic}</li>
                          ))}
                        </Box>
                      ) : (
                        <Typography variant="body2">
                          Só a disciplina; os assuntos podem ser adicionados
                          depois.
                        </Typography>
                      )}
                    </Paper>
                  ))}
                </Stack>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
                  <Button
                    variant="outlined"
                    disabled={state.busy}
                    onClick={() => state.setStep("edit")}
                  >
                    Voltar e editar
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<Check size={17} />}
                    disabled={state.busy || Boolean(state.review.error)}
                    onClick={state.save}
                  >
                    Confirmar inclusão no edital
                  </Button>
                </Stack>
              </>
            )}
          </Stack>
        </Modal>
      )}
    </>
  );
}
