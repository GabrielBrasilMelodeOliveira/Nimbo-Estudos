import { useState } from "react";
import { Button } from "@mui/material";
import ErrorForm from "./ErrorForm.jsx";
import { blank } from "../utils/pageDefinitions.jsx";

// Mount the editor only for the selected result, even in a long history.
export default function CaptureError({ data, action, working, topic, source }) {
  const [draft, setDraft] = useState(null);
  if (!data.topics?.length || !action) return null;
  async function submit(event) {
    event.preventDefault();
    if (working || !draft.topicId) return;
    if (
      await action(
        "error-notes",
        "POST",
        { ...draft, topicId: Number(draft.topicId) },
        "Erro salvo no caderno e incluído nos flashcards.",
      )
    )
      setDraft(null);
  }
  return (
    <>
      <Button
        size="small"
        disabled={working}
        onClick={() =>
          setDraft({
            ...blank,
            topicId: String(topic?.id ?? ""),
            source: source.slice(0, 220),
          })
        }
      >
        Anotar erro
      </Button>
      {draft && (
        <ErrorForm
          data={data}
          working={working}
          fixedTopic={!!topic}
          form={draft}
          setForm={setDraft}
          setOpen={() => setDraft(null)}
          save={submit}
        />
      )}
    </>
  );
}
