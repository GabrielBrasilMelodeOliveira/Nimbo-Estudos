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
import SessionTopics from "./components/SessionTopics.jsx";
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
    ? timer.topic && !timer.grouped
      ? [timer.topic.id]
      : timer.clock.topicIds
    : [];
  const [metricsPeriod, setMetricsPeriod] = useState("day");
  const [selection, setSelection] = useState(activeIds);
  const [choice, setChoice] = useState(() =>
    String(
      focusTopicId ||
        (timer.active && timer.topic?.id) ||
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
  const sameDiscipline = useMemo(
    () => topics.filter((t) => t.discipline.id === topic?.discipline.id),
    [topics, topic?.discipline.id],
  );
  const draftIds = selection.filter((id) =>
    sameDiscipline.some((t) => t.id === id),
  );
  const ids = timer.active
    ? activeIds
    : draftIds.includes(topic?.id)
      ? draftIds
      : [topic?.id];
  const bound = ids.includes(topic?.id);
  const mode = timer.active
    ? timer.clock.kind
    : (initialKind || block?.studyKind) === "QUESTIONS"
      ? "QUESTIONS"
      : "THEORY";
  useEffect(() => {
    if (timer.grouped && bound && topic?.id !== timer.topic?.id)
      timer.changeQuestionTopic(topic.id);
  }, [timer.grouped, bound, topic?.id, timer.topic?.id]);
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
        <Typography variant="h5" component="h2" sx={{ mt: 1 }}>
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
    if (kind || !ids.includes(t.id)) {
      setInitialKind(kind);
      if (!timer.active) setSelection([]);
    } else if (!timer.active) setInitialKind(mode);
    setChoice(String(t.id));
  };
  return (
    <Stack className="study-workspace" spacing={1.5} sx={{ minWidth: 0 }}>
      <Box className="subject-tools">
        <Stack
          direction="row"
          sx={{
            gap: 1.5,
            alignItems: "center",
            flexWrap: "wrap",
            flex: 1,
            minWidth: 0,
          }}
        >
          <Box sx={{ flex: "1 1 158px", minWidth: 0 }}>
            <Typography className="context-label">Disciplina</Typography>
            <Typography variant="h6">{topic.discipline.name}</Typography>
          </Box>
          <Stack
            direction="row"
            sx={{
              gap: 1,
              alignItems: "center",
              flex: "2 1 450px",
              minWidth: 0,
            }}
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
        {bound && (
          <SessionTopics
            key={topic.discipline.id}
            topic={topic}
            topics={sameDiscipline}
            ids={ids}
            counts={timer.clock.questionCounts}
            questions={mode === "QUESTIONS"}
            busy={working || timer.saving}
            pick={pick}
            apply={(values) => {
              const current = values.includes(topic.id) ? topic.id : values[0];
              if (timer.active) timer.editSessionTopics(values, current);
              setSelection(values);
              setInitialKind(mode);
              setChoice(String(current));
            }}
          />
        )}
      </Box>
      <SessionBar
        key={topic.id}
        {...{
          data,
          topic,
          block,
          working,
          action,
          pick,
          mode,
          setMode: setInitialKind,
          ids,
          bound,
          metricsPeriod,
          setMetricsPeriod,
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
          height: "max(420px, calc(100dvh - 252px))",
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
