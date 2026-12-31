import { useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import { ZoomIn, ZoomOut, X } from "lucide-react";
import { fileUrl } from "../services/api.js";

export default function ZoomableImage({ id, alt, maxHeight = 480 }) {
  const [zoom, setZoom] = useState(0);
  const src = fileUrl(id);
  const change = (delta) =>
    setZoom((value) => Math.min(400, Math.max(50, value + delta)));
  return (
    <>
      <Button
        type="button"
        aria-label={"Ampliar " + alt.toLowerCase()}
        onClick={() => setZoom(100)}
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 1,
          width: "100%",
          minWidth: 0,
          p: 0.5,
          cursor: "zoom-in",
        }}
      >
        <Box
          component="img"
          src={src}
          alt={alt}
          sx={{
            width: "100%",
            maxHeight,
            objectFit: "contain",
            borderRadius: 1,
          }}
        />
        <Stack
          component="span"
          direction="row"
          sx={{ gap: 1, alignItems: "center" }}
        >
          <ZoomIn size={17} />
          Ampliar imagem
        </Stack>
      </Button>
      <Dialog
        open={zoom > 0}
        onClose={() => setZoom(0)}
        fullScreen
        slotProps={{ paper: { "aria-label": alt } }}
      >
        <Stack direction="row" sx={{ alignItems: "center", gap: 0.5, p: 1 }}>
          <Typography noWrap sx={{ flex: 1, minWidth: 0, pl: 1 }}>
            {alt}
          </Typography>
          <IconButton
            aria-label="Diminuir zoom"
            disabled={zoom <= 50}
            onClick={() => change(-25)}
          >
            <ZoomOut />
          </IconButton>
          <Button title="Restaurar zoom" onClick={() => setZoom(100)}>
            {zoom}%
          </Button>
          <IconButton
            aria-label="Aumentar zoom"
            disabled={zoom >= 400}
            onClick={() => change(25)}
          >
            <ZoomIn />
          </IconButton>
          <IconButton aria-label="Fechar imagem" onClick={() => setZoom(0)}>
            <X />
          </IconButton>
        </Stack>
        <DialogContent
          dividers
          sx={{ overflow: "auto", p: 0, overscrollBehavior: "contain" }}
        >
          <Box
            component="img"
            alt={alt}
            src={src}
            onClick={() => setZoom(zoom > 100 ? 100 : 200)}
            style={{
              width: zoom + "%",
              maxWidth: "none",
              height: "auto",
              maxHeight: "none",
            }}
            sx={{
              display: "block",
              mx: "auto",
              cursor: zoom > 100 ? "zoom-out" : "zoom-in",
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
