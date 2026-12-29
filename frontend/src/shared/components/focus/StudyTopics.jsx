import { Autocomplete, Stack, TextField, Typography } from "@mui/material";
import { fmtTimer } from "../../utils/utils.js";
import { splitSeconds } from "../../utils/studyTime.js";

export default function StudyTopics({
  topics,
  ids,
  onChange,
  disabled,
  seconds,
  label = "Assuntos (opcional)",
  placeholder,
  hint = "Selecione um ou mais assuntos. O tempo será dividido igualmente.",
}) {
  const titles = new Map(topics.map((topic) => [topic.id, topic.title]));
  const invalid = seconds !== undefined && seconds < ids.length;
  const preview = ids.length > 1 && seconds !== undefined && !invalid;
  const durations = preview ? splitSeconds(seconds, ids.length) : [];
  return (
    <Stack spacing={1}>
      <Autocomplete
        multiple
        fullWidth
        size="small"
        disabled={disabled}
        disableCloseOnSelect
        filterSelectedOptions
        options={[...titles.keys()]}
        value={ids}
        getOptionKey={(id) => id}
        getOptionLabel={(id) => titles.get(id) || "Assunto indisponível"}
        onChange={(_, values) => onChange(values)}
        clearText="Limpar seleção"
        openText="Mostrar assuntos"
        closeText="Fechar opções"
        noOptionsText="Nenhum outro assunto encontrado"
        renderInput={(params) => (
          <TextField
            {...params}
            label={label}
            placeholder={
              placeholder ??
              (ids.length ? "Adicionar assunto" : "Estudo geral da disciplina")
            }
            error={invalid}
            helperText={
              invalid
                ? "Reserve pelo menos um segundo por assunto."
                : preview
                  ? undefined
                  : hint
            }
          />
        )}
      />
      {preview && (
        <Stack
          spacing={0.5}
          sx={{ bgcolor: "action.hover", borderRadius: 2, p: 1.5 }}
        >
          <Typography variant="subtitle2">Divisão do tempo</Typography>
          {ids.map((id, i) => (
            <Stack
              key={id}
              direction="row"
              sx={{ justifyContent: "space-between", gap: 2 }}
            >
              <Typography variant="body2" sx={{ overflowWrap: "anywhere" }}>
                {titles.get(id)}
              </Typography>
              <Typography
                variant="body2"
                sx={{ fontVariantNumeric: "tabular-nums", fontWeight: 600 }}
              >
                {fmtTimer(durations[i])}
              </Typography>
            </Stack>
          ))}
        </Stack>
      )}
    </Stack>
  );
}
