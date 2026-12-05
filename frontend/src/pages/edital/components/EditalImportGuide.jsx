import { useState } from "react";
import { Alert, Box, Button, Paper, Stack, Typography } from "@mui/material";
import { Download } from "lucide-react";
import { exampleSyllabus } from "../utils/editalImport.js";
import { downloadEditalTemplate } from "../services/templateDownload.js";

export default function EditalImportGuide() {
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");
  async function download() {
    setDownloading(true);
    setError("");
    try {
      await downloadEditalTemplate();
    } catch (exception) {
      setError(exception.message);
    } finally {
      setDownloading(false);
    }
  }
  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack spacing={1.5}>
        <Typography variant="h6">Como preparar seu Word</Typography>
        <Typography component="div" variant="body2">
          <Box component="ol" sx={{ pl: 2.5, my: 0, "& li + li": { mt: 1 } }}>
            <li>Baixe o modelo abaixo e abra no Word.</li>
            <li>
              Troque os exemplos pelos seus dados. Comece cada bloco com{" "}
              <strong>Disciplina: nome da matéria</strong>.
            </li>
            <li>
              Escreva um assunto por linha, usando Enter. Para outra disciplina,
              acrescente outro bloco. Não é necessário usar cores ou estilos
              especiais.
            </li>
            <li>
              Salve como <strong>Documento do Word (.docx)</strong>, envie e
              confira a prévia. Arquivos .doc antigos não são aceitos.
            </li>
          </Box>
        </Typography>
        <Box
          component="pre"
          sx={{
            m: 0,
            p: 2,
            bgcolor: "action.hover",
            borderRadius: 2,
            whiteSpace: "pre-wrap",
            overflowWrap: "anywhere",
            fontSize: 13,
          }}
        >
          {exampleSyllabus}
        </Box>
        <Button
          variant="outlined"
          startIcon={<Download size={17} />}
          onClick={download}
          disabled={downloading}
        >
          {downloading ? "Baixando modelo..." : "Baixar modelo Word (.docx)"}
        </Button>
        {error && <Alert severity="error">{error}</Alert>}
        <Typography variant="body2" color="text.secondary">
          Também aceitamos disciplinas com o estilo “Título 1” do Word ou uma
          tabela de duas colunas com cabeçalhos “Disciplina” e “Assuntos”. Use
          um assunto por parágrafo na célula.
        </Typography>
        <Alert severity="info">
          Para PDF, envie somente o conteúdo programático com texto
          selecionável. PDF escaneado ou foto precisa ser convertido em texto
          antes; você também pode usar Adicionar disciplinas sem enviar arquivo.
          O arquivo pode ter até 20 MB. Não há limite de quantidade de
          disciplinas ou assuntos na importação.
        </Alert>
      </Stack>
    </Paper>
  );
}
