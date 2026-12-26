import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { SlidersHorizontal } from "lucide-react";
import { Modal } from "../UI.jsx";
import { SearchableSelect } from "../FormControls.jsx";
import {
  automaticCapacity,
  weeklyMinutes,
  studyDay,
} from "../../utils/adaptivePlan.js";
import { fmtHours } from "../../utils/utils.js";

const labels = [
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
  "Domingo",
];
const tuning = [
  ["examWeight", "Peso na prova"],
  ["importance", "Importância"],
  ["confidence", "Minha confiança"],
];

function DisciplinePriority({ data, working, action }) {
  const [id, setId] = useState("");
  const [values, setValues] = useState({});
  const [saved, setSaved] = useState(false);
  function change(disciplineId) {
    const subject = data.disciplines.find((d) => String(d.id) === disciplineId);
    setId(disciplineId);
    setSaved(false);
    setValues(
      Object.fromEntries(
        tuning.map(([field]) => [field, subject?.[field] ?? 3]),
      ),
    );
  }
  if (!data.disciplines?.length) return null;
  return (
    <Stack spacing={2}>
      <Typography fontWeight={700}>Prioridade por disciplina</Typography>
      <Typography variant="body2" color="text.secondary">
        Use a escala de 1 a 5. Pesos maiores e menor confiança dão mais
        prioridade à disciplina.
      </Typography>
      <SearchableSelect
        label="Disciplina"
        value={id}
        onChange={(e) => change(e.target.value)}
        disabled={working}
      >
        <option value="">Escolha para ajustar</option>
        {data.disciplines.map((d) => (
          <option key={d.id} value={d.id}>
            {d.name}
          </option>
        ))}
      </SearchableSelect>
      {id && (
        <>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
            {tuning.map(([field, label]) => (
              <TextField
                key={field}
                select
                fullWidth
                label={label}
                size="small"
                disabled={working}
                slotProps={{ select: { native: true } }}
                value={values[field]}
                onChange={(e) => {
                  setSaved(false);
                  setValues({ ...values, [field]: Number(e.target.value) });
                }}
              >
                {[1, 2, 3, 4, 5].map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </TextField>
            ))}
          </Stack>
          <Button
            variant="outlined"
            disabled={working}
            onClick={async () => {
              if (
                await action(
                  `disciplines/${id}/priority`,
                  "PATCH",
                  values,
                  "Prioridade atualizada.",
                )
              )
                setSaved(true);
            }}
          >
            {saved ? "Prioridade salva" : "Salvar prioridade"}
          </Button>
        </>
      )}
    </Stack>
  );
}

export default function PlanPreferences({ data, action, working }) {
  const [open, setOpen] = useState(false);
  const [minutes, setMinutes] = useState([]);
  const goal = weeklyMinutes(data, studyDay(data));
  const total = minutes.reduce((n, m) => n + Number(m), 0);
  const save = async (limits) => {
    if (
      await action(
        "plan/availability",
        "PUT",
        { minutes: limits },
        "Disponibilidade atualizada.",
      )
    )
      setOpen(false);
  };
  return (
    <>
      <Button
        size="small"
        startIcon={<SlidersHorizontal size={16} />}
        onClick={() => {
          setMinutes(
            data.plan?.availableMinutes ??
              Array(7).fill(automaticCapacity(goal)),
          );
          setOpen(true);
        }}
      >
        Ajustar plano
      </Button>
      {open && (
        <Modal title="Ajustar plano" onClose={() => !working && setOpen(false)}>
          <Stack spacing={3}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                save(minutes.map(Number));
              }}
            >
              <Stack spacing={2}>
                <Typography fontWeight={700}>
                  Tempo disponível por dia
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Informe os minutos livres para estudar depois dos
                  compromissos. Use zero nos dias de descanso. Esses limites se
                  repetem toda semana.
                </Typography>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "repeat(2,1fr)",
                      sm: "repeat(4,1fr)",
                    },
                    gap: 2,
                  }}
                >
                  {labels.map((label, i) => (
                    <TextField
                      key={label}
                      size="small"
                      type="number"
                      required
                      label={label}
                      disabled={working}
                      value={minutes[i]}
                      slotProps={{ htmlInput: { min: 0, max: 1440, step: 1 } }}
                      onChange={(e) =>
                        setMinutes(
                          minutes.map((v, j) => (i === j ? e.target.value : v)),
                        )
                      }
                    />
                  ))}
                </Box>
                <Alert severity={goal > total ? "warning" : "info"}>
                  {fmtHours(total * 60)} disponíveis por semana
                  {goal ? " · Meta de " + fmtHours(goal * 60) : ""}
                  {goal > total
                    ? ". O plano respeitará o tempo disponível."
                    : ""}
                </Alert>
                <Stack
                  direction="row"
                  sx={{ justifyContent: "flex-end", gap: 1, flexWrap: "wrap" }}
                >
                  {data.plan?.availableMinutes && (
                    <Button disabled={working} onClick={() => save(null)}>
                      Voltar ao automático
                    </Button>
                  )}
                  <Button variant="contained" disabled={working} type="submit">
                    Salvar disponibilidade
                  </Button>
                </Stack>
              </Stack>
            </form>
            <DisciplinePriority data={data} action={action} working={working} />
          </Stack>
        </Modal>
      )}
    </>
  );
}
