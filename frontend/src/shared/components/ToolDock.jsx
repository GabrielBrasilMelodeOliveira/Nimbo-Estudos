import { Button } from "@mui/material";
import { useRef, useState } from "react";

export function useToolDock(attach) {
  const target = useRef(null);
  const [highlighted, setHighlighted] = useState(false);

  function contains({ clientX, clientY }) {
    const rect = target.current?.getBoundingClientRect();
    if (!rect) return false;
    // A small hit area outside the outline helps when the tool covers the target.
    const margin = 18;
    return (
      clientX >= rect.left - margin &&
      clientX <= rect.right + margin &&
      clientY >= rect.top - margin &&
      clientY <= rect.bottom + margin
    );
  }

  function cancel() {
    setHighlighted(false);
  }

  return {
    target,
    highlighted,
    attach,
    cancel,
    track(event) {
      setHighlighted(contains(event));
    },
    drop(event) {
      cancel();
      if (!contains(event)) return false;
      attach();
      return true;
    },
  };
}

export default function ToolDock({ control, label, icon: Icon }) {
  return (
    <Button
      ref={control.target}
      aria-label={label}
      title={label + " com um clique ou arrastando até aqui"}
      size="small"
      onClick={control.attach}
      variant={control.highlighted ? "contained" : "outlined"}
      sx={{
        minHeight: 38,
        minWidth: 0,
        width: 78,
        gap: 0.5,
        px: 0.5,
        "& span": { whiteSpace: "nowrap", fontSize: 12, fontWeight: 600 },
        "& svg": { flexShrink: 0 },
        borderStyle: control.highlighted ? "solid" : "dashed",
        bgcolor: control.highlighted ? "primary.main" : "action.hover",
        "@media(max-width:359px)": { width: 40, "& span": { display: "none" } },
      }}
    >
      <Icon size={16} />
      <span>Acoplar</span>
    </Button>
  );
}
