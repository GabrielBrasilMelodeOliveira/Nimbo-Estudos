import {
  Autocomplete,
  Button,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Plus, Trash2 } from "lucide-react";
import { maximumDisciplines } from "../utils/editalImport.js";

export default function EditalGroupEditor({
  groups,
  disciplines,
  onChange,
  onAdd,
  onRemove,
  disabled,
}) {
  return (
    <Stack spacing={2}>
      {groups.map((group, index) => (
        <Paper
          component="section"
          aria-label={`Disciplina ${index + 1}`}
          variant="outlined"
          key={group.id}
          sx={{ p: { xs: 1.5, sm: 2 } }}
        >
          <Stack spacing={2}>
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
            >
              <Typography fontWeight={700}>Disciplina {index + 1}</Typography>
              <IconButton
                aria-label={`Remover disciplina ${index + 1} desta inclusão`}
                disabled={disabled}
                onClick={() => onRemove(group.id)}
              >
                <Trash2 size={18} />
              </IconButton>
            </Stack>
            <Autocomplete
              freeSolo
              options={disciplines.map((discipline) => discipline.name)}
              value={group.discipline}
              inputValue={group.discipline}
              disabled={disabled}
              onChange={(_, value) =>
                onChange(group.id, { discipline: value || "" })
              }
              onInputChange={(_, value, reason) => {
                if (reason === "input" || reason === "clear")
                  onChange(group.id, { discipline: value });
              }}
              renderInput={(parameters) => (
                <TextField
                  {...parameters}
                  label={`Nome da disciplina ${index + 1}`}
                  required
                  helperText="Digite um nome novo ou selecione uma disciplina existente para acrescentar assuntos."
                  slotProps={{
                    ...parameters.slotProps,
                    htmlInput: {
                      ...parameters.slotProps.htmlInput,
                      maxLength: 120,
                    },
                  }}
                />
              )}
            />
            <TextField
              label={`Assuntos da disciplina ${index + 1}`}
              multiline
              minRows={4}
              maxRows={12}
              value={group.text}
              disabled={disabled}
              onChange={(event) =>
                onChange(group.id, { text: event.target.value })
              }
              placeholder={"Um assunto por linha\nEx.: SQL\nModelagem de dados"}
              helperText="Até 200 caracteres por assunto. Pode deixar vazio para criar só a disciplina e completar depois."
            />
          </Stack>
        </Paper>
      ))}
      <Button
        variant="outlined"
        startIcon={<Plus size={17} />}
        disabled={disabled || groups.length >= maximumDisciplines}
        onClick={onAdd}
      >
        Adicionar outra disciplina
      </Button>
    </Stack>
  );
}
