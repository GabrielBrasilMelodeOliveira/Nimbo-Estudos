import { useRef, useState } from "react";
import {
  Dialog,
  Box,
  Button,
  IconButton,
  InputBase,
  Typography,
} from "@mui/material";
import { Search, X, ArrowUpRight, Check } from "lucide-react";

const normalize = (text) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLocaleLowerCase("pt-BR")
    .trim();
export default function PageSearch({ items, current, navigate, onClose }) {
  const [query, setQuery] = useState("");
  const results = useRef(null);
  const [index, setIndex] = useState(0);
  const matches = items.filter((item) =>
    normalize(item.label).includes(normalize(query)),
  );
  function handleKey(event) {
    if (event.isComposing || !matches.length) return;
    if (event.key === "Enter") {
      event.preventDefault();
      navigate(matches[index].key);
      return;
    }
    if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;
    event.preventDefault();
    const next =
      (index + (event.key === "ArrowDown" ? 1 : -1) + matches.length) %
      matches.length;
    setIndex(next);
    document
      .getElementById("route-" + matches[next].key)
      ?.scrollIntoView?.({ block: "nearest" });
  }
  return (
    <Dialog
      open
      fullWidth
      maxWidth="sm"
      slotProps={{ paper: { "aria-label": "Ir para uma página" } }}
      onClose={onClose}
      sx={{
        "& .MuiDialog-container": { alignItems: "flex-start" },
        "& .MuiDialog-paper": {
          mt: "8dvh",
          mx: 1.5,
          width: "min(580px, calc(100% - 24px))",
          maxHeight: "80dvh",
        },
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          px: 2,
          py: 1.25,
          borderBottom: 1,
          borderColor: "divider",
        }}
      >
        <Search size={21} />
        <InputBase
          fullWidth
          type="search"
          autoFocus
          inputProps={{
            "aria-label": "Buscar página",
            "aria-controls": "page-results",
            "aria-activedescendant": matches[index]
              ? "route-" + matches[index].key
              : undefined,
          }}
          placeholder="Buscar uma página"
          value={query}
          onKeyDown={handleKey}
          onChange={(e) => {
            setQuery(e.target.value);
            setIndex(0);
            results.current.scrollTop = 0;
          }}
        />
        <IconButton aria-label="Fechar" onClick={onClose}>
          <X size={20} />
        </IconButton>
      </Box>
      <Box
        id="page-results"
        ref={results}
        sx={{ maxHeight: "52dvh", overflowY: "auto", p: 1 }}
      >
        {matches.map(({ key, label, icon: Icon }, i) => (
          <Button
            fullWidth
            id={"route-" + key}
            key={key}
            onClick={() => navigate(key)}
            aria-current={current === key ? "page" : undefined}
            sx={{
              display: "flex",
              justifyContent: "start",
              gap: 1.5,
              px: 2,
              minHeight: 44,
              bgcolor: index === i ? "action.selected" : "transparent",
              color: index === i ? "primary.main" : "text.primary",
            }}
          >
            <Icon size={19} />
            <span>{label}</span>
            <Box
              component="span"
              aria-hidden
              sx={{ ml: "auto", display: "flex" }}
            >
              {current === key ? (
                <Check size={18} />
              ) : (
                index === i && <ArrowUpRight size={17} />
              )}
            </Box>
          </Button>
        ))}
        {!matches.length && (
          <Typography role="status" sx={{ p: 2, color: "text.secondary" }}>
            Nenhuma página encontrada.
          </Typography>
        )}
      </Box>
      <Typography
        variant="caption"
        sx={{
          px: 2.5,
          py: 1.5,
          borderTop: 1,
          borderColor: "divider",
          color: "text.secondary",
          display: { xs: "none", sm: "block" },
        }}
      >
        ↑ ↓ para escolher · Enter para abrir · Esc para fechar
      </Typography>
    </Dialog>
  );
}
