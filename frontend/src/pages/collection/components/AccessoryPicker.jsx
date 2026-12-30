import { Autocomplete, Box, Stack, TextField, Typography } from "@mui/material";
import { Shirt } from "lucide-react";
import SpriteAccessory from "../../../shared/components/pet/SpriteAccessory.jsx";
import { spriteAccessory } from "../../../shared/components/pet/spriteAccessories.js";

function AccessoryThumbnail({ option, slot }) {
  return (
    <Box
      sx={{
        width: 44,
        height: 44,
        display: "grid",
        placeItems: "center",
        flexShrink: 0,
      }}
    >
      {spriteAccessory(option?.value, slot) ? (
        <SpriteAccessory value={option.value} slot={slot} thumbnail />
      ) : (
        <Shirt size={22} aria-hidden="true" />
      )}
    </Box>
  );
}

export default function AccessoryPicker({
  label,
  slot,
  value,
  options,
  onChange,
  disabled,
}) {
  const selected =
    options.find((option) => option.value === value) || options[0];
  return (
    <Stack
      direction="row"
      spacing={1}
      sx={{ alignItems: "center", minWidth: 0 }}
    >
      <AccessoryThumbnail option={selected} slot={slot} />
      <Autocomplete
        fullWidth
        disableClearable
        disabled={disabled}
        options={options}
        value={selected}
        onChange={(_, option) => onChange(option.value)}
        getOptionLabel={(option) => option.label}
        isOptionEqualToValue={(option, selection) =>
          option.value === selection.value
        }
        noOptionsText="Nenhum acessório encontrado"
        openText="Ver acessórios"
        closeText="Fechar lista"
        renderInput={(parameters) => (
          <TextField
            {...parameters}
            label={label}
            helperText={`${options.length} opções · digite para buscar`}
          />
        )}
        renderOption={(properties, option) => {
          const { key, ...optionProperties } = properties;
          return (
            <Box
              component="li"
              key={key}
              {...optionProperties}
              sx={{ gap: 1.5 }}
            >
              <AccessoryThumbnail option={option} slot={slot} />
              <Typography variant="body2">{option.label}</Typography>
            </Box>
          );
        }}
        slotProps={{ listbox: { sx: { maxHeight: 300 } } }}
      />
    </Stack>
  );
}
