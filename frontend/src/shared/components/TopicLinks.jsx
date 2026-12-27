import { useState } from "react";
import {
  Button,
  Chip,
  Stack,
  Menu,
  MenuItem,
  ListItemIcon,
} from "@mui/material";
import {
  BookOpen,
  ChartColumn,
  FileText,
  Layers,
  ListChecks,
  NotebookPen,
  PanelsTopLeft,
  Repeat2,
  Timer,
} from "lucide-react";
const links = [
  ["hub", "Central de estudos", PanelsTopLeft],
  ["cycle", "Estudar", Timer],
  ["questions", "Questões", ListChecks],
  ["materials", "Materiais", FileText],
  ["errors", "Caderno de erros", NotebookPen],
  ["flashcards", "Flashcards", Layers],
  ["reviews", "Revisões", Repeat2],
  ["analytics", "Desempenho", ChartColumn],
];
export default function TopicLinks({ topic, navigate, current }) {
  const [anchor, setAnchor] = useState(null);
  if (!topic?.id || !navigate) return null;
  return (
    <>
      <Button
        size="small"
        aria-label={`Recursos de ${topic.title}`}
        aria-haspopup="menu"
        aria-expanded={!!anchor}
        startIcon={<BookOpen size={16} />}
        onClick={(e) => setAnchor(e.currentTarget)}
      >
        Recursos
      </Button>
      {anchor && (
        <Menu anchorEl={anchor} open onClose={() => setAnchor(null)}>
          {links
            .filter(([page]) => page !== current)
            .map(([page, label, Icon]) => (
              <MenuItem
                key={page}
                onClick={() => {
                  setAnchor(null);
                  navigate(page, {
                    topicId: topic.id,
                    disciplineId: topic.discipline?.id,
                  });
                }}
              >
                <ListItemIcon>
                  <Icon size={17} />
                </ListItemIcon>
                {label}
              </MenuItem>
            ))}
        </Menu>
      )}
    </>
  );
}

export function TopicScope({ topic, clear, navigate, current }) {
  if (!topic) return null;
  return (
    <Stack
      direction="row"
      sx={{ flexWrap: "wrap", gap: 1, alignItems: "center" }}
    >
      <Chip
        color="primary"
        variant="outlined"
        label={topic.discipline.name + " · " + topic.title}
        onDelete={clear}
        sx={{ maxWidth: "100%" }}
      />
      <Button size="small" onClick={clear}>
        Limpar assunto
      </Button>
      <TopicLinks topic={topic} navigate={navigate} current={current} />
    </Stack>
  );
}
