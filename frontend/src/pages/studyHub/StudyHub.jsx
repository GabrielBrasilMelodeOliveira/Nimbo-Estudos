import { useCallback, useState, useMemo, useEffect } from "react";
import {
  Autocomplete,
  Box,
  Button,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { BookOpen, Search } from "lucide-react";
import { useFocusTimer } from "../../shared/hooks/FocusTimerContext.jsx";
import { recall, remember } from "./preferences.js";
import { adaptivePlan } from "../../shared/utils/adaptivePlan.js";
import SessionSummary from "./components/SessionSummary.jsx";
import SessionBar from "./components/SessionBar.jsx";
import Library from "./components/Library.jsx";
import Tools from "./components/Tools.jsx";
import TopicLinks from "../../shared/components/TopicLinks.jsx";

export default function StudyHub({
  data,
  action,
  working,
  navigate,
  focusTopicId,
  focusMaterialId,
  studyOptions = {},
  pendingCards,
  refreshCards,
}) {
  const timer = useFocusTimer();
  const topics = data.topics || [];
  const queue = useMemo(() => adaptivePlan(data).queue, [data]);
  const activeIds = timer.active
    ? timer.topic
      ? [timer.topic.id]
      : timer.clock.topicIds
    : [];
  const [choice, setChoice] = useState(() =>
    String(
      focusTopicId ||
        activeIds[0] ||
        timer.tally.topicId ||
        recall("topic") ||
        queue[0]?.topicId ||
        "",
    ),
  );
  const topic =
    topics.find((t) => String(t.id) === choice) || queue[0]?.topic || topics[0];
  const block = queue.find((b) => b.topicId === topic?.id);
  const [initialKind, setInitialKind] = useState(studyOptions.studyKind);
  const [panel, changePanel] = useState(studyOptions.panel || "notes");
  const setPanel = useCallback(
    (next) => {
      if (panel === "cards" && next !== "cards") refreshCards?.();
      changePanel(next);
    },
    [panel, refreshCards],
  );
  useEffect(() => {
    if (topic) remember("topic", topic.id);
  }, [topic?.id]);
  if (!topic)
    return (
      <Paper variant="outlined" sx={{ p: 4, textAlign: "center" }}>
        <BookOpen size={32} />
        <Typography variant="h5" component="h1" sx={{ mt: 1 }}>
          Central de estudos
        </Typography>
        <Typography sx={{ mt: 1, mb: 2 }}>
          Adicione o primeiro assunto ao edital para estudar aqui.
        </Typography>
        <Button variant="contained" onClick={() => navigate("edital")}>
          Abrir meu edital
        </Button>
      </Paper>
    );
  const pick = (t, kind) => {
    setInitialKind(kind);
    setChoice(String(t.id));
  };
  return (
    <Stack spacing={2} sx={{ minWidth: 0 }}>
      <Stack
        direction="row"
        sx={{ gap: 2, alignItems: "center", flexWrap: "wrap" }}
      >
        <Box sx={{ flex: "1 1 225px" }}>
          <Typography
            variant="h5"
            component="h1"
            sx={{ fontWeight: 800, letterSpacing: "-.6px" }}
          >
            Central de estudos
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
            {topic.discipline.name}
          </Typography>
        </Box>
        <Stack
          direction="row"
          sx={{ gap: 1, alignItems: "center", flex: "2 1 450px", minWidth: 0 }}
        >
          <Autocomplete
            options={topics}
            value={topic}
            disableClearable
            size="small"
            sx={{ flex: 1, minWidth: 0 }}
            getOptionKey={(t) => t.id}
            getOptionLabel={(t) => t.title}
            isOptionEqualToValue={(a, b) => a.id === b.id}
            filterOptions={(options, { inputValue }) => {
              const clean = (v) =>
                v
                  .toLocaleLowerCase("pt-BR")
                  .normalize("NFD")
                  .replace(/[\u0300-\u036f]/g, "");
              const terms = clean(inputValue).split(/\s+/);
              return options.filter((t) => {
                const text = clean(t.discipline.name + " " + t.title);
                return terms.every((term) => text.includes(term));
              });
            }}
            noOptionsText="Nenhum assunto encontrado"
            onChange={(_, t) => pick(t)}
            renderOption={({ key, ...props }, t) => (
              <li key={key} {...props}>
                <div>
                  <strong>{t.title}</strong>
                  <Typography variant="body2" color="text.secondary">
                    {t.discipline.name}
                  </Typography>
                </div>
              </li>
            )}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Assunto"
                slotProps={{
                  ...params.slotProps,
                  input: {
                    ...params.slotProps.input,
                    startAdornment: (
                      <Search
                        size={17}
                        style={{ flexShrink: 0, marginLeft: 5 }}
                      />
                    ),
                  },
                }}
              />
            )}
          />
          <TopicLinks topic={topic} navigate={navigate} current="hub" />
        </Stack>
      </Stack>
      <SessionBar
        key={topic.id + ":" + (initialKind || "")}
        {...{
          data,
          topic,
          block,
          working,
          action,
          pick,
          initialKind,
          navigate,
        }}
      />
      <SessionSummary
        {...{ data, action, working, topic, queue, pick, setPanel }}
      />
      <Box
        sx={{
          display: "grid",
          gap: 2,
          minWidth: 0,
          gridTemplateColumns: "minmax(0,1.65fr) minmax(370px,1fr)",
          height: "max(530px, calc(100dvh - 251px))",
          "@container workspace (max-width: 850px)": {
            height: "auto",
            gridTemplateColumns: "minmax(0,1fr)",
          },
        }}
      >
        <Library
          key={"library" + topic.id}
          {...{ topic, data, action, working }}
          initialId={focusMaterialId}
        />
        <Tools
          key={topic.id}
          cardCount={pendingCards?.byTopic?.[topic.id]}
          {...{ topic, data, working, action, panel, setPanel }}
        />
      </Box>
    </Stack>
  );
}
