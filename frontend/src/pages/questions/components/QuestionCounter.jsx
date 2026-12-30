import ToolDock, { useToolDock } from "../../../shared/components/ToolDock.jsx";
import { useDockedPanel } from "../../../shared/hooks/useDockedPanel.js";
import {
  useOptionalFocusTimer,
  useQuestionTally,
} from "../../../shared/hooks/FocusTimerContext.jsx";
import { useLayoutEffect, useRef, useState } from "react";
import {
  Button,
  IconButton,
  Paper,
  Stack,
  Typography,
  Autocomplete,
  TextField,
} from "@mui/material";
import {
  Check,
  X,
  Minus,
  GripVertical,
  ChevronDown,
  ListChecks,
} from "lucide-react";
import {
  Modal,
  Field,
  TopicSelect,
  PrimaryButton,
  SubtleButton,
} from "../../../shared/components/UI.jsx";
import { TODAY } from "../../../shared/utils/utils.js";

export default function QuestionCounter({
  topics,
  action,
  working,
  focusTopicId,
  date,
  dock = false,
}) {
  const timer = useOptionalFocusTimer();
  const timedQuestions =
    timer?.active && timer.clock.kind === "QUESTIONS" && timer.topic;

  const [collapsed, setCollapsed] = useState(true);
  const [open, setOpen] = useState(false);
  const fallback = useQuestionTally();
  const tally = timer?.tally ?? fallback;
  const { correct, wrong, setCorrect, setWrong } = tally;
  const linked = topics.find((t) => t.id === tally.topicId);
  const [discipline, setDiscipline] = useState(null);
  const [topicId, setTopicId] = useState("");
  const [position, setPosition] = useState(null);
  const panel = useRef(null);
  const toggle = useRef(null);
  const drag = useRef(null);
  const bar = useToolDock(returnToBar);
  const total = correct + wrong;
  const disciplines = [
    ...new Map(topics.map((t) => [t.discipline.id, t.discipline])).values(),
  ];
  const options = topics.filter((t) => t.discipline.id === discipline?.id);
  function move(left, top) {
    const { offsetWidth, offsetHeight } = panel.current;
    setPosition({
      left: Math.max(8, Math.min(left, innerWidth - offsetWidth - 8)),
      top: Math.max(8, Math.min(top, innerHeight - offsetHeight - 8)),
    });
  }
  const moved = position !== null;
  function returnToBar() {
    setPosition(null);
    if (dock) {
      setCollapsed(true);
      toggle.current?.focus({ preventScroll: true });
    }
  }
  function endDrag() {
    drag.current = null;
    bar.cancel();
  }
  useDockedPanel(dock && !moved && !collapsed && !open, () =>
    setCollapsed(true),
  );
  const showTimer = !!timedQuestions;
  useLayoutEffect(() => {
    if (!moved) return;
    function fit() {
      const { left, top } = panel.current.getBoundingClientRect();
      move(left, top);
    }
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [moved, collapsed, showTimer]);
  function clearCount() {
    tally.clear();
    setOpen(false);
    setCollapsed(true);
    setTopicId("");
    setDiscipline(null);
  }
  function openResult() {
    const context =
      linked ||
      timedQuestions ||
      topics.find((t) => String(t.id) === String(focusTopicId));
    if (context) {
      setDiscipline(context.discipline);
      setTopicId(String(context.id));
    }
    setOpen(true);
  }
  async function save(e) {
    e.preventDefault();
    if (!total || !options.some((t) => String(t.id) === topicId)) return;
    if (
      await action(
        "questions",
        "POST",
        {
          topicId: Number(topicId),
          correct,
          total,
          date: date || TODAY(),
          notes: "",
          durationSeconds: 0,
        },
        "Questões registradas!",
      )
    ) {
      clearCount();
    }
  }
  return (
    <>
      {dock && (moved || !collapsed) && (
        <ToolDock
          control={bar}
          label="Acoplar contador à barra"
          icon={ListChecks}
        />
      )}
      <Paper
        ref={panel}
        className={dock && !moved ? "tool-counter" : undefined}
        elevation={dock && collapsed && !moved ? 0 : 7}
        style={
          position ||
          (dock
            ? {}
            : {
                right: 16,
                bottom: collapsed
                  ? "min(152px, 30dvh)"
                  : "clamp(8px, 100dvh - 320px, 152px)",
              })
        }
        sx={{
          position: dock && collapsed && !moved ? "relative" : "fixed",
          ...(dock &&
            !moved &&
            !collapsed && {
              right: 16,
              top: 72,
              maxHeight: "calc(100dvh - 96px)",
              "@media(max-width:1023px)": { top: "auto", bottom: 78 },
            }),
          zIndex: 1202,
          ...((!dock || moved || collapsed) && {
            maxHeight: "calc(100dvh - 16px)",
          }),
          overflowY: "auto",
          p: dock && collapsed && !moved ? 0.25 : 0.75,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 3,
          maxWidth: "calc(100vw - 16px)",
        }}
      >
        <Stack direction="row" sx={{ alignItems: "center" }}>
          <IconButton
            aria-label="Mover contador"
            title="Arraste para mover. Use a tecla Home ou clique duas vezes para voltar à barra."
            onDoubleClick={returnToBar}
            sx={{ cursor: "grab", touchAction: "none" }}
            onPointerDown={(e) => {
              if (e.button !== 0 || e.isPrimary === false) return;
              const r = panel.current.getBoundingClientRect();
              drag.current = {
                id: e.pointerId,
                startX: e.clientX,
                startY: e.clientY,
                left: r.left,
                top: r.top,
                moved: false,
              };
              e.currentTarget.setPointerCapture?.(e.pointerId);
            }}
            onPointerMove={(e) => {
              const gesture = drag.current;
              if (!gesture || gesture.id !== e.pointerId) return;
              const dx = e.clientX - gesture.startX;
              const dy = e.clientY - gesture.startY;
              if (!gesture.moved && Math.hypot(dx, dy) < 5) return;
              gesture.moved = true;
              move(gesture.left + dx, gesture.top + dy);
              bar.track(e);
            }}
            onPointerUp={(e) => {
              if (drag.current?.id !== e.pointerId) return;
              if (drag.current?.moved) bar.drop(e);
              endDrag();
            }}
            onLostPointerCapture={endDrag}
            onPointerCancel={endDrag}
            onKeyDown={(e) => {
              if (e.key === "Home") {
                e.preventDefault();
                returnToBar();
                return;
              }
              const delta = {
                ArrowUp: [0, -20],
                ArrowDown: [0, 20],
                ArrowLeft: [-20, 0],
                ArrowRight: [20, 0],
              }[e.key];
              if (delta) {
                e.preventDefault();
                const r = panel.current.getBoundingClientRect();
                move(r.left + delta[0], r.top + delta[1]);
              }
            }}
          >
            <GripVertical size={17} />
          </IconButton>
          <Button
            ref={toggle}
            title="Contador de questões"
            data-open-tool={(dock && !moved && collapsed) || undefined}
            aria-expanded={!collapsed}
            aria-label={
              collapsed ? "Abrir contador de questões" : "Recolher contador"
            }
            onClick={() => setCollapsed(!collapsed)}
            startIcon={<ListChecks size={19} />}
            endIcon={!collapsed && <ChevronDown size={16} />}
          >
            {collapsed
              ? total
              : total === 1
                ? "1 questão"
                : total + " questões"}
          </Button>
        </Stack>
        {!collapsed && (
          <Stack spacing={0.5} sx={{ p: 0.5 }}>
            {linked && (
              <Typography
                variant="caption"
                sx={{ maxWidth: 180, overflowWrap: "anywhere" }}
              >
                {linked.title}
              </Typography>
            )}
            {[
              [correct, setCorrect, "Acertos", "success", Check],
              [wrong, setWrong, "Erros", "error", X],
            ].map(([count, setCount, label, color, Icon]) => (
              <Stack direction="row" key={label}>
                <Button
                  variant="outlined"
                  fullWidth
                  color={color}
                  disabled={working || timer?.saving}
                  onClick={() => {
                    if (!total && !timer?.grouped)
                      tally.setTopicId(
                        timedQuestions?.id ??
                          topics.find(
                            (t) => String(t.id) === String(focusTopicId),
                          )?.id ??
                          null,
                      );
                    setCount((n) => n + 1);
                  }}
                  startIcon={<Icon size={17} />}
                >
                  {label} · {count} +
                </Button>
                <IconButton
                  aria-label={"Diminuir " + label.toLowerCase()}
                  disabled={!count || working || timer?.saving}
                  onClick={() => setCount((n) => Math.max(0, n - 1))}
                >
                  <Minus size={16} />
                </IconButton>
              </Stack>
            ))}
            {timedQuestions && (!linked || linked.id === timedQuestions.id) && (
              <Button
                variant="contained"
                disabled={
                  !total || working || timer.seconds < 1 || timer.saving
                }
                onClick={() =>
                  timer.grouped
                    ? timer.finish()
                    : timer.finishWithCount(total, correct, clearCount)
                }
              >
                Finalizar com o cronômetro
              </Button>
            )}
            {!timer?.grouped && (
              <Button
                variant={timedQuestions ? "outlined" : "contained"}
                disabled={!total || working}
                onClick={openResult}
              >
                {timedQuestions ? "Salvar separadamente" : "Salvar"}
              </Button>
            )}
          </Stack>
        )}
      </Paper>
      {open && (
        <Modal
          title="Registrar resultado"
          onClose={() => !working && setOpen(false)}
        >
          <form className="form-stack" onSubmit={save}>
            <Typography>
              {total} questões · {correct} acertos · {wrong} erros
            </Typography>
            <Autocomplete
              options={disciplines}
              value={discipline}
              getOptionLabel={(d) => d.name}
              isOptionEqualToValue={(a, b) => a.id === b.id}
              noOptionsText="Cadastre um assunto no edital"
              onChange={(_, d) => {
                setDiscipline(d);
                setTopicId("");
              }}
              renderInput={(params) => (
                <TextField {...params} label="Disciplina" required />
              )}
            />
            <Field label="Assunto">
              <TopicSelect
                topics={options}
                disabled={!discipline}
                value={topicId}
                onChange={setTopicId}
              />
            </Field>
            <div className="modal-actions">
              <SubtleButton
                type="button"
                disabled={working}
                onClick={() => setOpen(false)}
              >
                Cancelar
              </SubtleButton>
              <PrimaryButton
                type="submit"
                disabled={!topicId}
                loading={working}
              >
                Salvar resultado
              </PrimaryButton>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
