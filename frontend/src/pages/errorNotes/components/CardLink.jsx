import { Button } from "@mui/material";
export default function CardLink({ note, action, working }) {
  const enabled = note.flashcardEnabled !== false;
  return (
    <Button
      size="small"
      disabled={working}
      aria-pressed={enabled}
      onClick={() =>
        action(
          "flashcards/" + note.id + "/link",
          "PATCH",
          { enabled: !enabled },
          enabled
            ? "Flashcard desvinculado. Histórico preservado."
            : "Flashcard reativado com o histórico anterior.",
        )
      }
    >
      {enabled ? "Desvincular dos flashcards" : "Reativar flashcard"}
    </Button>
  );
}
