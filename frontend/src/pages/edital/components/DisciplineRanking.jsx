import { useState } from "react";
import { ArrowRight, ChevronDown, ChevronUp, ListOrdered } from "lucide-react";
import { Button } from "@mui/material";
import { fmtHours } from "../../../shared/utils/utils.js";
import { fmtAccuracy, fmtNumber } from "../../../shared/utils/editalMetrics.js";
import { groups, minimumQuestions } from "../utils/disciplineRanking.js";
import "./disciplineRanking.css";

const guidance = {
  all: "Prioridades de estudo e pontos fortes com base em todo o histórico até hoje.",
  reinforce: "Retome os assuntos com mais erros e pratique antes de avançar.",
  consolidate:
    "Pratique os pontos que ainda geram dúvidas e refaça as questões erradas.",
  strong:
    "Bom desempenho. Mantenha as revisões e dedique mais tempo às disciplinas que precisam de reforço.",
  sample:
    "Resolva mais questões antes de decidir quanto tempo dedicar a estas disciplinas.",
};

export default function DisciplineRanking({
  ranking,
  group,
  onGroup,
  onDiscipline,
}) {
  const [open, setOpen] = useState(false);
  if (!ranking.length) return null;
  const visible =
    group === "all" ? ranking : ranking.filter((row) => row.group === group);
  const Chevron = open ? ChevronUp : ChevronDown;
  return (
    <section
      className="discipline-ranking"
      aria-label="Prioridade de estudo por disciplina"
    >
      <div className="ranking-toolbar">
        <Button
          startIcon={<ListOrdered size={19} />}
          endIcon={<Chevron size={16} />}
          aria-expanded={open}
          aria-controls="discipline-ranking-list"
          onClick={() => setOpen(!open)}
        >
          Ranking de disciplinas
        </Button>
        <div
          role="group"
          aria-label="Filtrar edital por desempenho"
          className="ranking-filters"
        >
          {Object.entries({ all: "Todas", ...groups }).map(([key, label]) => {
            const count =
              key === "all"
                ? ranking.length
                : ranking.filter((row) => row.group === key).length;
            return (
              <button
                type="button"
                key={key}
                data-group={key}
                aria-pressed={group === key}
                disabled={!count && group !== key}
                onClick={() => {
                  onGroup(key);
                  setOpen(true);
                }}
              >
                {label}
                <span>{count}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div id="discipline-ranking-list" hidden={!open}>
        {open && (
          <>
            <div className="ranking-guidance">
              <span>{guidance[group]}</span>
              <details>
                <summary>Como funciona</summary>
                <p>
                  A partir de {minimumQuestions} questões, menos de 60% de
                  acertos indica reforço, de 60% a menos de 80% indica
                  consolidação e a partir de 80% indica um ponto forte. O
                  percentual considera todas as questões da disciplina.
                </p>
                <p>
                  Nas faixas de reforço e consolidação, mais erros após muitas
                  questões e horas de estudo aumentam a prioridade. Amostras
                  menores têm menos peso. O tempo aumenta a prioridade em até
                  10% nas primeiras quatro horas, sem alterar a faixa. Os pontos
                  fortes aparecem por maior taxa de acerto.
                </p>
              </details>
            </div>
            <div
              className="ranking-scroll"
              tabIndex={0}
              role="region"
              aria-label="Comparação das disciplinas"
            >
              <table aria-label="Ranking de disciplinas">
                <thead>
                  <tr>
                    <th scope="col">Disciplina</th>
                    <th scope="col">Tempo</th>
                    <th scope="col">Questões</th>
                    <th scope="col">Erros</th>
                    <th scope="col">Acertos</th>
                    <th scope="col">Orientação</th>
                    <th scope="col" aria-label="Ações" />
                  </tr>
                </thead>
                <tbody>
                  {visible.map((row, index) => (
                    <tr key={row.id} data-group={row.group}>
                      <th scope="row">
                        <div className="ranking-name">
                          <span>
                            {row.group === "sample" ? "—" : index + 1}
                          </span>
                          {row.name}
                        </div>
                      </th>
                      <td>{fmtHours(row.seconds)}</td>
                      <td>{fmtNumber(row.total)}</td>
                      <td>{fmtNumber(row.wrong)}</td>
                      <td>
                        <div className="ranking-accuracy">
                          <span aria-hidden="true">
                            <i style={{ width: (row.accuracy ?? 0) + "%" }} />
                          </span>
                          {row.total ? fmtAccuracy(row.accuracy) : "—"}
                        </div>
                      </td>
                      <td>
                        <span className="ranking-tag">
                          {row.group === "sample"
                            ? `${row.total} de ${minimumQuestions}`
                            : row.group === "strong"
                              ? "Manter revisões"
                              : groups[row.group]}
                        </span>
                      </td>
                      <td>
                        <Button
                          size="small"
                          endIcon={<ArrowRight size={14} />}
                          aria-label={"Ver assuntos de " + row.name}
                          onClick={() => {
                            onDiscipline(row.id);
                            setOpen(false);
                          }}
                        >
                          Ver assuntos
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
