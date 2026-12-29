import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Stack,
  Typography,
} from "@mui/material";
import { ChevronDown } from "lucide-react";
export default function PetCareRules() {
  return (
    <Accordion variant="outlined" disableGutters>
      <AccordionSummary expandIcon={<ChevronDown size={18} />}>
        <Typography fontWeight={600}>
          Regras da toca: estudo, cuidados e recompensas
        </Typography>
      </AccordionSummary>
      <AccordionDetails>
        <Stack spacing={1.5}>
          <Typography variant="body2">
            <strong>Duas jornadas:</strong> XP de estudo sobe o nível e a
            classe; só vem de estudos, questões e revisões registrados. Treinar,
            comer e descansar cuidam dos sinais vitais. Treinos completos dão 20
            pontos de cuidado; sonos completos dão 10. Esses pontos desbloqueiam
            títulos de cuidador em 30, 100, 300 e 600 pontos, sem conceder XP.
          </Typography>
          <Typography variant="body2">
            <strong>Bônus de nível.</strong> As três barras começam com limite
            de 100 pontos. Cada nível ganho até o 21 aumenta o limite e o saldo
            de cada barra em 1 ponto. No máximo de 120, a saciedade cheia dura
            60 horas.
          </Typography>
          <Typography variant="body2">
            <strong>Ressurreição.</strong> Cada coruja tem uma volta gratuita,
            usada antes das cargas conquistadas. A primeira carga vem com 5 dias
            seguidos de progresso parcial ou completo e outra a cada 10 dias
            seguidos depois disso. Um dia encerrado sem progresso ou uma morte
            reinicia a contagem. As cargas acumuladas ficam guardadas. Após a
            morte, use uma carga para voltar com o mesmo XP, nível e vínculo.
          </Typography>
          <Typography variant="body2">
            <strong>Treinar:</strong> 30 minutos com uma aba do Nimbo visível,
            inclusive navegando entre páginas ou com a bolinha recolhida. Sair,
            minimizar, trocar para outro site ou ficar sem conexão pausa a
            contagem; voltar retoma o que já foi confirmado. Concluir enche o
            preparo. O início consome 10 de saciedade e energia e exige ambas em
            pelo menos 20 pontos. Novo treino oito horas após o anterior.
          </Typography>
          <Typography variant="body2">
            <strong>Comer:</strong> a pizza enche a saciedade e recupera 25 de
            energia. Uma refeição a cada quatro horas. Durante os 12 segundos da
            refeição, o Nimbo termina de mastigar antes da próxima ação.
          </Typography>
          <Typography variant="body2">
            <strong>Descansar:</strong> só após concluir um treino e comer desde
            o último sono. Dura oito horas e continua com o site fechado. As
            barras ficam protegidas durante o sono; ao acordar, a energia enche,
            a saciedade fica em pelo menos 60 pontos e o preparo em pelo menos
            70. Os estudos do usuário podem continuar normalmente.
          </Typography>
          <Typography variant="body2">
            <strong>Descanso e recuperação.</strong> Uma barra zerada deixa a
            coruja cansada, mas ela continua viva. Enquanto estiver ativa e
            acordada, perde por hora 2 pontos de saciedade, 1,5 de energia e 1
            de preparo. O sono e a reserva pausam o desgaste.
          </Typography>
          <Typography variant="body2">
            <strong>Bônus diário de estudo.</strong> O primeiro progresso do dia
            recupera até 20 pontos em cada barra da coruja ativa. Completar as
            metas recupera mais 20, respeitando o limite de cada barra.
          </Typography>
          <Typography variant="body2">
            <strong>Uma pausa faz parte.</strong> Só quatro dias completos
            seguidos sem progresso encerram a vida. Registrar uma questão ou
            tempo de estudo já interrompe a sequência de faltas. Metas completas
            rendem marcos de humor em 3, 7, 14 e 30 dias.
          </Typography>
          <Typography variant="body2">
            O fechamento usa o horário de Fortaleza. Alterações retroativas não
            reescrevem os dias encerrados. As barras começam com 80 pontos em
            cada vida. Recomeçar uma vida zera o XP dessa vida, preservando
            histórico de estudo, aparência, recordes e títulos de cuidado.
          </Typography>
          <Alert severity="info">
            Os tempos e recompensas são verificados no servidor e salvos na sua
            conta. Abrir várias abas não multiplica o tempo de treino.
          </Alert>
        </Stack>
      </AccordionDetails>
    </Accordion>
  );
}
