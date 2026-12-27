import { memo, useState } from "react";
import {
  Badge,
  Box,
  Stack,
  Paper,
  Button,
  Typography,
  Tabs,
  Tab,
  Accordion,
  AccordionDetails,
  AccordionSummary,
} from "@mui/material";
import {
  ChevronDown,
  Layers,
  NotebookPen,
  History,
  Plus,
  BookX,
} from "lucide-react";
import Notebook from "./Notebook.jsx";
import HistoryPanel from "./HistoryPanel.jsx";
import { useFlashcards } from "../../flashcards/hooks/useFlashcards.js";
import FlashcardEditor from "../../flashcards/components/FlashcardEditor.jsx";
import { FlashcardDeck } from "../../flashcards/components/FlashcardDeck.jsx";
import { useErrorNotes } from "../../errorNotes/hooks/useErrorNotes.jsx";
import CardLink from "../../errorNotes/components/CardLink.jsx";
import ErrorForm from "../../errorNotes/components/ErrorForm.jsx";
import { dateBR } from "../../../shared/utils/utils.js";
import ZoomableImage from "../../../shared/components/ZoomableImage.jsx";
const tools = [
  ["notes", "Anotações", NotebookPen],
  ["cards", "Flashcards", Layers],
  ["errors", "Erros", BookX],
  ["history", "Histórico", History],
];
function Cards({ topic, data }) {
  const deck = useFlashcards(topic.id);
  const [editing, setEditing] = useState(false);
  return (
    <Stack spacing={1.5}>
      <Button
        variant="outlined"
        disabled={deck.loading || deck.saving}
        startIcon={<Plus size={16} />}
        onClick={() => setEditing(true)}
      >
        Novo flashcard
      </Button>
      <FlashcardDeck compact model={deck} />
      {editing && (
        <FlashcardEditor
          initialTopic={topic}
          fixedTopic
          data={data}
          onClose={() => setEditing(false)}
          onSaved={deck.refresh}
        />
      )}
    </Stack>
  );
}
function Errors({ topic, data, action, working }) {
  const model = useErrorNotes({
    data,
    action,
    working,
    focusTopicId: topic.id,
  });
  return (
    <Stack spacing={1.5}>
      <Button
        variant="outlined"
        startIcon={<Plus size={16} />}
        onClick={() => {
          model.setForm({ ...model.form, topicId: String(topic.id) });
          model.setOpen(true);
        }}
      >
        Anotar erro
      </Button>
      {!model.visible.length && (
        <Typography color="text.secondary" variant="body2">
          Nenhum erro neste assunto. Registre a questão em texto ou cole um
          print para revisar depois.
        </Typography>
      )}
      <Box>
        {model.visible.map((n, index) => (
          <Accordion
            defaultExpanded={index === 0}
            key={n.id}
            disableGutters
            variant="outlined"
            sx={{ mb: 1, "&:before": { display: "none" } }}
          >
            <AccordionSummary expandIcon={<ChevronDown size={16} />}>
              <Box>
                <Typography
                  variant="caption"
                  color={n.recurring ? "error" : "text.secondary"}
                >
                  {dateBR(n.createdAt)}
                  {n.recurring && " · Recorrente"}
                </Typography>
                <Typography fontWeight={650}>
                  {n.source || "Questão em imagem"}
                </Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              {[
                [n.trap, n.questionImageId, "Por que errei?"],
                [n.correctAnswer, n.answerImageId, "Como resolver"],
              ].map(
                ([text, id, label]) =>
                  (text || id) && (
                    <Box key={label} sx={{ mb: 1.5 }}>
                      <Typography
                        variant="caption"
                        color="primary"
                        fontWeight={700}
                      >
                        {label}
                      </Typography>
                      {text && (
                        <Typography sx={{ whiteSpace: "pre-wrap" }}>
                          {text}
                        </Typography>
                      )}
                      {id && <ZoomableImage id={id} alt={label} />}
                    </Box>
                  ),
              )}
              <CardLink note={n} action={action} working={working} />
            </AccordionDetails>
          </Accordion>
        ))}
      </Box>
      {model.open && (
        <ErrorForm {...model} data={data} working={working} fixedTopic />
      )}
    </Stack>
  );
}
export default memo(function Tools({
  topic,
  data,
  action,
  working,
  panel,
  setPanel,
  cardCount,
}) {
  const [answer, setAnswer] = useState("");
  const props = { topic, data, action, working };
  return (
    <Paper
      variant="outlined"
      component="aside"
      aria-label="Ferramentas de estudo"
      sx={{
        minHeight: 0,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Tabs
        value={panel}
        onChange={(_, v) => setPanel(v)}
        variant="fullWidth"
        scrollButtons={false}
        aria-label="Ferramentas"
        sx={{
          borderBottom: 1,
          borderColor: "divider",
          minHeight: 60,
          flexShrink: 0,
          "& .MuiTab-root": {
            minWidth: 0,
            fontSize: { xs: 11, sm: 12 },
            px: 0.25,
            py: 1,
            minHeight: 60,
            textTransform: "none",
            fontWeight: 650,
          },
          "& .Mui-selected": { bgcolor: "action.hover" },
        }}
      >
        {tools.map(([id, label, Icon]) => (
          <Tab
            key={id}
            id={"tool-" + id}
            aria-controls={"panel-" + id}
            aria-label={label}
            value={id}
            label={label}
            icon={
              id === "cards" && cardCount > 0 && panel !== "cards" ? (
                <Badge
                  badgeContent={cardCount}
                  color="primary"
                  sx={{
                    "& .MuiBadge-badge": {
                      fontSize: 10,
                      minWidth: 16,
                      height: 16,
                      top: 5,
                      right: -8,
                    },
                  }}
                >
                  <Icon size={17} />
                </Badge>
              ) : (
                <Icon size={17} />
              )
            }
          />
        ))}
      </Tabs>
      <Box
        role="tabpanel"
        id="panel-notes"
        aria-labelledby="tool-notes"
        hidden={panel !== "notes"}
        sx={{
          overflowY: "auto",
          p: 2,
          flex: 1,
          "@container workspace (max-width:850px)": { minHeight: 355 },
        }}
      >
        <Notebook topic={topic} onCard={setAnswer} />
        {answer && (
          <FlashcardEditor
            fixedTopic
            initialTopic={topic}
            initialAnswer={answer}
            data={data}
            onClose={() => setAnswer("")}
            onSaved={() => setPanel("cards")}
          />
        )}
      </Box>
      {panel !== "notes" && (
        <Box
          role="tabpanel"
          key={panel}
          id={"panel-" + panel}
          aria-labelledby={"tool-" + panel}
          sx={{ overflowY: "auto", p: 2, flex: 1 }}
        >
          {panel === "cards" && <Cards {...props} />}
          {panel === "errors" && <Errors {...props} />}
          {panel === "history" && <HistoryPanel {...props} />}
        </Box>
      )}
    </Paper>
  );
});
