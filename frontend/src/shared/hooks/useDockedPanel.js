import { useEffect } from "react";

// Only the anchored panels share space. A dragged tool can stay open beside them.
export function useDockedPanel(active, close) {
  useEffect(() => {
    if (!active) return;
    function onClick(event) {
      if (event.target.closest?.("[data-open-tool]")) close();
    }
    function onEscape(event) {
      if (
        event.key === "Escape" &&
        !event.defaultPrevented &&
        !document.querySelector('[aria-modal="true"]')
      )
        close();
    }
    document.addEventListener("click", onClick, true);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("keydown", onEscape);
    };
  }, [active, close]);
}
