import { useOptionalFocusTimer } from "../../hooks/FocusTimerContext.jsx";
import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Paper,
  Stack,
  Typography,
  Chip,
} from "@mui/material";
import {
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Plus,
} from "lucide-react";
import { Modal } from "../UI.jsx";
import { fmtHours, dateBR, weekday } from "../../utils/utils.js";
import {
  adaptivePlan,
  agendaPayload,
  studyDay,
} from "../../utils/adaptivePlan.js";
import { addDays, startWeek } from "../../utils/plannerMetrics.js";
import PlanPreferences from "./PlanPreferences.jsx";
import TopicLinks from "../TopicLinks.jsx";

export function blockType(block) {
  return block.review
    ? "Revisão"
    : block.studyKind === "QUESTIONS"
      ? "Questões"
      : "Teoria";
}
export function emptyReason(data, plan, today) {
  if (!data.topics?.length)
    return "Cadastre assuntos no edital para receber sugestões.";
  if (plan.exam && today >= plan.exam)
    return "A data da prova chegou. Atualize a data nas Configurações para planejar outro período.";
  if (plan.goal && plan.done >= plan.goal)
    return "Você atingiu a meta semanal.";
  if (plan.goal && plan.done + plan.planned >= plan.goal)
    return "Os blocos agendados já cobrem o tempo restante da semana.";
  if (!plan.days.length)
    return "Não há dias disponíveis antes da prova nesta semana.";
  if (!plan.days.some((d) => d.free))
    return "Sem tempo livre nos dias restantes. Confira sua disponibilidade.";
  return "Os assuntos disponíveis já foram estudados ou reservados para esta semana.";
}
export default function AdaptivePlanner({
  data,
  working,
  action,
  onClose,
  navigate,
  anchor,
}) {
  const timer = useOptionalFocusTimer();
  const today = studyDay(data);
  const [week, setWeek] = useState(() =>
    startWeek(anchor && anchor > today ? anchor : today),
  );
  const [selected, setSelected] = useState("");
  const [confirm, setConfirm] = useState(null);
  const plan = useMemo(
    () => adaptivePlan(data, week, today),
    [data, week, today],
  );
  const recovery = plan.reschedule;
  const blocks = selected
    ? plan.suggestions.filter((b) => b.scheduledDate === selected)
    : plan.suggestions;
  const move = (n) => {
    setWeek(addDays(week, n));
    setSelected("");
    setConfirm(null);
  };
  async function add(list) {
    const success = await action(
      "agenda/suggestions",
      "POST",
      list.map(agendaPayload),
      list.length === 1
        ? "Estudo incluído na agenda."
        : `${list.length} estudos incluídos na agenda.`,
    );
    if (success) setConfirm(null);
  }
  const time = (m) => fmtHours(m * 60);
  return (
    <Modal wide title="Plano adaptativo" onClose={() => !working && onClose()}>
      <Stack spacing={2.5}>
        <Stack
          direction="row"
          sx={{
            justifyContent: "space-between",
            gap: 1,
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <Stack direction="row" sx={{ alignItems: "center", gap: 1 }}>
            <Button
              size="small"
              sx={{ minWidth: 32 }}
              aria-label="Semana anterior"
              disabled={week <= startWeek(today)}
              onClick={() => move(-7)}
            >
              <ChevronLeft size={19} />
            </Button>
            <Typography fontWeight={700}>
              {dateBR(week).slice(0, 5)} a {dateBR(plan.end)}
            </Typography>
            <Button
              size="small"
              sx={{ minWidth: 32 }}
              aria-label="Próxima semana"
              disabled={!!plan.exam && addDays(week, 7) >= plan.exam}
              onClick={() => move(7)}
            >
              <ChevronRight size={19} />
            </Button>
          </Stack>
          <PlanPreferences data={data} working={working} action={action} />
        </Stack>
        <Box
          sx={{
            bgcolor: "action.hover",
            p: 2,
            borderRadius: 2,
            display: "grid",
            gridTemplateColumns: { xs: "repeat(2,1fr)", sm: "repeat(4,1fr)" },
            gap: 2,
          }}
        >
          {[
            ["Meta semanal", plan.goal ? time(plan.goal) : "Livre"],
            ["Estudado", time(plan.done)],
            ["Na agenda", time(plan.planned)],
            ["Sugestões", time(plan.suggested)],
          ].map(([label, value]) => (
            <Box key={label}>
              <Typography variant="body2" color="text.secondary">
                {label}
              </Typography>
              <Typography variant="h6" fontWeight={700}>
                {value}
              </Typography>
            </Box>
          ))}
        </Box>
        <Typography variant="body2" color="text.secondary">
          {plan.exam && `Prova em ${dateBR(plan.exam)}. `}As sugestões mudam com
          seus registros, revisões e resultados. O tempo já estudado e o que
          falta nos blocos da agenda entram no cálculo. Só os blocos que você
          aceitar serão agendados.
        </Typography>
        {recovery && (!selected || selected === recovery.day) && (
          <Alert severity="info">
            <strong>Retomar um estudo pendente</strong>
            <Typography variant="body2" sx={{ overflowWrap: "anywhere" }}>
              {recovery.item.title} · {recovery.item.durationMinutes} min. Há
              espaço em {dateBR(recovery.day)} para o bloco de{" "}
              {dateBR(recovery.item.scheduledDate)}. Ao mover, as sugestões
              serão recalculadas.
            </Typography>
            <Button
              size="small"
              disabled={working}
              onClick={() => setConfirm(recovery)}
            >
              Reagendar bloco
            </Button>
          </Alert>
        )}
        {plan.shortfall > 0 && plan.suggested > 0 && (
          <Alert severity="info">
            Faltam {time(plan.shortfall)} para cobrir a meta. Confira o tempo
            disponível e os assuntos do edital.
          </Alert>
        )}
        <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1 }}>
          <Chip
            clickable
            label="Semana"
            color={!selected ? "primary" : "default"}
            onClick={() => setSelected("")}
          />
          {plan.days.map((d) => (
            <Chip
              clickable
              key={d.day}
              label={`${d.day === today ? "Hoje" : weekday(d.day)} ${d.day.slice(-2)} · ${d.blocks.length}`}
              color={selected === d.day ? "primary" : "default"}
              onClick={() => setSelected(d.day)}
            />
          ))}
        </Stack>
        {!blocks.length && (
          <Alert severity="info">
            {selected && plan.suggestions.length
              ? "Sem novas sugestões para este dia."
              : emptyReason(data, plan, today)}
          </Alert>
        )}
        {blocks.length > 0 && (
          <Stack
            direction="row"
            sx={{
              justifyContent: "space-between",
              alignItems: "center",
              gap: 1,
              flexWrap: "wrap",
            }}
          >
            <Typography fontWeight={700}>
              {blocks.length}{" "}
              {blocks.length === 1 ? "bloco sugerido" : "blocos sugeridos"}
            </Typography>
            {blocks.length > 1 && (
              <Button
                variant="contained"
                startIcon={<CalendarPlus size={17} />}
                disabled={working}
                onClick={() => setConfirm(blocks)}
              >
                Adicionar {selected ? "dia" : "semana"}
              </Button>
            )}
          </Stack>
        )}
        {plan.days
          .filter((d) => (!selected || selected === d.day) && d.blocks.length)
          .map((d) => (
            <Stack spacing={1} key={d.day}>
              <Typography
                variant="subtitle2"
                color="primary"
                sx={{ textTransform: "capitalize" }}
              >
                {weekday(d.day)}, {dateBR(d.day).slice(0, 5)} ·{" "}
                {time(d.blocks.reduce((s, b) => s + b.durationMinutes, 0))}
              </Typography>
              {d.blocks.map((b) => (
                <Paper variant="outlined" key={b.topicId} sx={{ p: 2 }}>
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    sx={{
                      justifyContent: "space-between",
                      gap: 1,
                      alignItems: { sm: "center" },
                    }}
                  >
                    <Box sx={{ minWidth: 0, overflowWrap: "anywhere" }}>
                      <Typography
                        color="primary"
                        variant="caption"
                        fontWeight={700}
                      >
                        {b.topic.discipline?.name} · {blockType(b)} ·{" "}
                        {b.durationMinutes} min{" "}
                        {b.targetQuestions > 0 &&
                          `· ${b.targetQuestions} questões`}
                      </Typography>
                      <Typography fontWeight={700}>{b.title}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {b.reason}
                      </Typography>
                    </Box>
                    <Stack
                      direction="row"
                      sx={{ alignItems: "center", flexWrap: "wrap" }}
                    >
                      {timer && !timer.active && b.scheduledDate === today && (
                        <Button
                          disabled={working || timer.saving}
                          size="small"
                          onClick={() => {
                            timer.startBlock(b);
                            onClose();
                            navigate("hub", {
                              topicId: b.topicId,
                              studyKind: b.studyKind,
                            });
                          }}
                        >
                          Estudar agora
                        </Button>
                      )}
                      <TopicLinks topic={b.topic} navigate={navigate} />
                      <Button
                        size="small"
                        variant="outlined"
                        disabled={working}
                        startIcon={<Plus size={15} />}
                        onClick={() => add([b])}
                      >
                        Adicionar
                      </Button>
                    </Stack>
                  </Stack>
                </Paper>
              ))}
            </Stack>
          ))}
        {confirm && (
          <Modal
            title={confirm.item ? "Reagendar estudo?" : "Adicionar à agenda?"}
            onClose={() => !working && setConfirm(null)}
          >
            <Stack spacing={2}>
              <Typography>
                {confirm.item ? (
                  <>
                    Mover “{confirm.item.title}” de{" "}
                    {dateBR(confirm.item.scheduledDate)} para{" "}
                    {dateBR(confirm.day)}?
                  </>
                ) : (
                  <>
                    Você vai incluir {confirm.length} blocos de estudo. As
                    atividades existentes serão preservadas.
                  </>
                )}
              </Typography>
              <Stack
                direction="row"
                sx={{ justifyContent: "flex-end", gap: 1 }}
              >
                <Button disabled={working} onClick={() => setConfirm(null)}>
                  Cancelar
                </Button>
                <Button
                  variant="contained"
                  disabled={working}
                  startIcon={<Check size={16} />}
                  onClick={async () => {
                    if (!confirm.item) return add(confirm);
                    if (
                      await action(
                        "agenda/reschedule",
                        "POST",
                        {
                          scheduledDate: confirm.day,
                          items: [
                            {
                              id: confirm.item.id,
                              expectedVersion: confirm.item.version ?? 0,
                            },
                          ],
                        },
                        "Estudo reagendado.",
                      )
                    )
                      setConfirm(null);
                  }}
                >
                  {confirm.item
                    ? "Confirmar reagendamento"
                    : "Confirmar inclusão"}
                </Button>
              </Stack>
            </Stack>
          </Modal>
        )}
      </Stack>
    </Modal>
  );
}
