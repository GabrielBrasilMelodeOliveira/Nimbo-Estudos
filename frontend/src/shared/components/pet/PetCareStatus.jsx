import { useState } from "react";
import {
  Alert,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  LinearProgress,
  Stack,
  Typography,
} from "@mui/material";
import { MessageCircle, Flame, HeartPulse } from "lucide-react";

export function RevivalPower({ care, compact = false }) {
  if (!care?.revival) return null;
  const { charges, progress, target } = care.revival;
  const balance = charges === 1 ? "1 carga" : charges + " cargas";
  return (
    <Stack
      spacing={0.75}
      sx={{
        p: compact ? 0 : 1.5,
        borderRadius: 2,
        bgcolor: compact ? "transparent" : "action.hover",
      }}
    >
      <Stack
        direction="row"
        sx={{
          alignItems: "center",
          gap: 0.75,
          flexWrap: "wrap",
          color:
            charges || care.freeRevivalAvailable
              ? "success.main"
              : "text.secondary",
        }}
      >
        <HeartPulse size={16} aria-hidden />
        <Typography variant={compact ? "caption" : "body2"} fontWeight={700}>
          Ressurreição ·{" "}
          {care.freeRevivalAvailable
            ? charges
              ? "1 grátis + " + balance
              : "1 grátis"
            : balance}
        </Typography>
        {!care.dead && (
          <Typography
            variant="caption"
            sx={{ ml: "auto" }}
            color="text.secondary"
          >
            {progress}/{target} dias
          </Typography>
        )}
      </Stack>
      {!care.dead && (
        <LinearProgress
          aria-label="Dias de progresso para a próxima ressurreição"
          aria-valuetext={progress + " de " + target + " dias"}
          variant="determinate"
          color="success"
          value={(100 * progress) / target}
          sx={{ height: 5, borderRadius: 3 }}
        />
      )}
      {!care.dead && care.studyBonusToday > 0 && (
        <Typography variant="caption" color="success.main">
          Bônus de estudo hoje · +{care.studyBonusToday} por barra, até o
          limite.
        </Typography>
      )}
      {care.dead ? (
        <Typography variant="body2">
          {care.freeRevivalAvailable
            ? "Sua volta gratuita mantém o XP, o nível e as cargas conquistadas."
            : charges
              ? "Use uma carga para manter seu XP e nível."
              : "Sem cargas disponíveis. Recomece para voltar a acumular dias."}
        </Typography>
      ) : (
        !compact && (
          <Typography variant="caption" color="text.secondary">
            {target === 5 ? "Primeira carga" : "Próxima carga"} após {target}{" "}
            dias seguidos com progresso parcial ou completo. Um dia sem
            progresso reinicia a contagem e preserva suas cargas.
          </Typography>
        )
      )}
    </Stack>
  );
}

export default function PetCareStatus({
  pet,
  action,
  working,
  compact = false,
}) {
  const [choice, setChoice] = useState(null);
  const reviving = choice === "revive";
  const care = pet?.care;
  if (!care) return null;
  const confirm = async () => {
    if (
      await action(
        `pet/${pet.id}/${choice}`,
        "POST",
        undefined,
        reviving
          ? "Nimbo voltou! Seu XP e nível foram preservados."
          : "Uma nova vida começou. Seu histórico de estudos foi preservado.",
      )
    )
      setChoice(null);
  };
  return (
    <Stack spacing={1.5}>
      <Stack direction="row" sx={{ gap: 1, flexWrap: "wrap" }}>
        <Chip
          size="small"
          color={care.dead ? "error" : care.streak ? "success" : "default"}
          label={
            care.dead ? care.moodLabel : "Humor pelas metas: " + care.moodLabel
          }
        />
        {!care.dead && (
          <Chip
            size="small"
            icon={<Flame size={14} />}
            label={`${care.streak} dia(s) de metas completas`}
          />
        )}
      </Stack>
      <Stack
        direction="row"
        spacing={1}
        role="status"
        sx={{
          p: 1.5,
          bgcolor: "action.hover",
          borderRadius: 2,
          border: "1px solid",
          borderColor: "divider",
        }}
      >
        <MessageCircle size={19} style={{ flexShrink: 0 }} />
        <Typography variant="body2">{pet.message || care.message}</Typography>
      </Stack>
      {!care.dead && (
        <>
          <Typography variant="caption">
            Próximo marco: {care.nextMilestone} dias · Recorde:{" "}
            {care.bestStreak}
          </Typography>
          <LinearProgress
            variant="determinate"
            value={Math.min(100, (care.streak / care.nextMilestone) * 100)}
            sx={{ height: 6, borderRadius: 3 }}
          />
          {!compact && (
            <Typography variant="body2" color="text.secondary">
              Marcos de constância: 3 dias orgulhoso, 7 empolgado, 14 radiante e
              30 lendário. A sequência continua contando depois disso.
            </Typography>
          )}
        </>
      )}
      <RevivalPower care={care} compact={compact} />
      {care.dead && (
        <>
          {(care.freeRevivalAvailable || care.revival?.charges > 0) && (
            <Button
              variant="contained"
              startIcon={<HeartPulse size={18} />}
              disabled={working}
              onClick={() => setChoice("revive")}
            >
              {care.freeRevivalAvailable ? "Reviver grátis" : "Ressuscitar"}
            </Button>
          )}
          <Button
            variant="outlined"
            color="warning"
            disabled={working}
            onClick={() => setChoice("restart")}
          >
            Recomeçar uma vida
          </Button>
          <Alert severity="warning">
            Vida {care.lifeNumber} encerrada em{" "}
            {care.deathDate?.split("-").reverse().join("/")}. {pet.xp} XP nesta
            vida.
          </Alert>
        </>
      )}
      <Dialog
        open={Boolean(choice)}
        onClose={() => !working && setChoice(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>
          {reviving ? "Ressuscitar este Nimbo?" : "Recomeçar com este Nimbo?"}
        </DialogTitle>
        <DialogContent>
          <Typography>
            {reviving
              ? (care.freeRevivalAvailable
                  ? "Este Nimbo tem uma volta gratuita. Você mantém os "
                  : "Você vai usar uma carga e manter os ") +
                pet.xp +
                " XP, o nível e o vínculo do Nimbo."
              : "O XP do Nimbo volta a zero e ele retorna ao nível 1. As cargas de ressurreição ficam guardadas."}
          </Typography>
          <Typography sx={{ mt: 1 }}>
            As barras voltam a 80 pontos e as sequências recomeçam. Seus
            estudos, recordes, acessórios e pontos de cuidado ficam salvos.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button disabled={working} onClick={() => setChoice(null)}>
            Cancelar
          </Button>
          <Button variant="contained" onClick={confirm} disabled={working}>
            {reviving
              ? care.freeRevivalAvailable
                ? "Confirmar volta gratuita"
                : "Usar 1 carga"
              : "Iniciar nova vida"}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
