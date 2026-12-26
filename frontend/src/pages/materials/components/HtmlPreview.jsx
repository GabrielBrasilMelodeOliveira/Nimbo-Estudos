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
  if (!document) return <CircularProgress aria-label="Carregando HTML" />;
  return (
    <Box
      component="iframe"
      sandbox="allow-scripts"
      referrerPolicy="no-referrer"
      title={`HTML interativo — ${title}`}
      srcDoc={document}
      sx={{
        width: "100%",
        height,
        minHeight: 300,
        border: 0,
        bgcolor: "#fff",
        borderRadius: 2,
      }}
    />
  );
}
