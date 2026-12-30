import { designColors } from "../../../shared/theme/designColors.js";
import { Alert, Box, Stack, Typography } from "@mui/material";
import { fileUrl } from "../../../shared/services/api.js";
import { youtubeVideo } from "../utils/youtube.js";
import HtmlPreview from "./HtmlPreview.jsx";
import DocxPreview from "./DocxPreview.jsx";

export default function MaterialPreview({ material, expanded = false }) {
  if (material.textContent)
    return (
      <Typography
        component="article"
        sx={{
          whiteSpace: "pre-wrap",
          overflowWrap: "anywhere",
          fontSize: { xs: "1.06rem", sm: "1.2rem" },
          lineHeight: 1.8,
          bgcolor: "background.paper",
          maxWidth: "85ch",
          border: "1px solid",
          borderColor: "divider",
          mx: "auto",
          minHeight: "100%",
          borderRadius: 2,
          p: { xs: 2, sm: 4, md: 5 },
        }}
      >
        {material.textContent}
      </Typography>
    );
  const source = material.assetId ? fileUrl(material.assetId) : material.url;
  const video = !material.assetId && youtubeVideo(material.url);
  const height = "100%";
  if (material.type === "HTML" && material.assetId)
    return (
      <HtmlPreview
        key={source}
        source={source}
        title={material.title}
        height={height}
      />
    );
  if (video)
    return (
      <Stack spacing={1} sx={{ height }}>
        <Box
          component="iframe"
          title={`Vídeo ${material.title}`}
          src={video.embedUrl}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          sx={{
            width: "100%",
            flex: 1,
            minHeight: 0,
            border: 0,
            borderRadius: 2,
            bgcolor: designColors.dark,
          }}
        />
        {!expanded && (
          <Typography variant="caption" color="text.secondary">
            Se o autor restringir a reprodução incorporada, use “Abrir link”
            para assistir no YouTube.
          </Typography>
        )}
      </Stack>
    );
  if (material.type === "PDF" && source)
    return (
      <Stack spacing={1} sx={{ height }}>
        <Box
          component="iframe"
          title={`Leitura do PDF ${material.title}`}
          src={`${source.split("#")[0]}#toolbar=1&view=FitH`}
          sx={{
            width: "100%",
            flex: 1,
            minHeight: 0,
            border: 0,
            borderRadius: 2,
          }}
        />
        {!expanded && (
          <Typography variant="caption" color="text.secondary">
            Se o navegador não exibir o PDF, use o botão de download ou abra o
            link.
          </Typography>
        )}
      </Stack>
    );
  if (material.type === "DOCX" && source)
    return (
      <DocxPreview source={source} title={material.title} height={height} />
    );
  if (material.type === "IMAGE" && source)
    return (
      <Box
        sx={{
          bgcolor: "action.hover",
          borderRadius: 2,
          overflow: "auto",
          height,
          display: "grid",
          placeItems: "center",
          gridTemplateRows: "100%",
          gridTemplateColumns: "100%",
        }}
      >
        <Box
          component="img"
          src={source}
          alt={material.title}
          sx={{ maxWidth: "100%", maxHeight: height, objectFit: "contain" }}
        />
      </Box>
    );
  return (
    <Alert severity="info">
      Este material está em outro site. Use “Abrir link” para acessá-lo. Para
      vídeos aqui, adicione o link de um vídeo do YouTube.
    </Alert>
  );
}
