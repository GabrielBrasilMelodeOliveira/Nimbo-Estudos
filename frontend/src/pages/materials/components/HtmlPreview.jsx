import { useEffect, useState } from "react";
import { Alert, Box, CircularProgress } from "@mui/material";
import { privateFetch } from "../../../shared/services/sessionTransport.js";

// Keep the document in an opaque origin. Only embedded resources are needed.
const policy = [
  "default-src 'none'",
  "script-src 'unsafe-inline'",
  "style-src 'unsafe-inline'",
  "img-src data: blob:",
  "font-src data:",
  "media-src data: blob:",
  "base-uri 'none'",
  "form-action 'none'",
].join("; ");

export default function HtmlPreview({ source, title, height }) {
  const [document, setDocument] = useState("");
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await privateFetch(source, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error();
        const html = await response.text();
        if (!controller.signal.aborted)
          setDocument(
            `<!doctype html><meta http-equiv="Content-Security-Policy" content="${policy}"><meta name="referrer" content="no-referrer">${html}`,
          );
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }
    load();
    return () => controller.abort();
  }, [source]);
  if (failed)
    return (
      <Alert severity="error">
        Não foi possível abrir o HTML. Tente novamente ou baixe o original.
      </Alert>
    );
  return (
    <Box
      sx={{ position: "relative", height, minHeight: 300 }}
      aria-busy={!ready}
    >
      {!ready && (
        <CircularProgress
          aria-label="Carregando HTML"
          sx={{ position: "absolute", top: 20, left: 20 }}
        />
      )}
      {document && (
        <Box
          component="iframe"
          sandbox="allow-scripts"
          referrerPolicy="no-referrer"
          title={`HTML interativo — ${title}`}
          srcDoc={document}
          onLoad={() => setReady(true)}
          sx={{
            visibility: ready ? "visible" : "hidden",
            width: "100%",
            height: "100%",
            border: 0,
            bgcolor: "#fff",
            borderRadius: 2,
          }}
        />
      )}
    </Box>
  );
}
