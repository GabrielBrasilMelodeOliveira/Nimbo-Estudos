import MetricStrip from "../../shared/components/MetricStrip.jsx";
import TopicLinks from "../../shared/components/TopicLinks.jsx";
import { designColors } from "../../shared/theme/designColors.js";
import {
  Input,
  SearchableSelect,
} from "../../shared/components/FormControls.jsx";
import { Button } from "@mui/material";
import React from "react";
import {
  BookOpenText,
  Plus,
  Search,
  Trash2,
  ChevronDown,
  ChevronRight,
  RotateCcw,
  Clock3,
  Target,
  BookMarked,
  ListChecks,
} from "lucide-react";
import {
  Modal,
  Field,
  PrimaryButton,
  SubtleButton,
  Panel,
  ProgressBar,
  Empty,
} from "../../shared/components/UI.jsx";
import {
  statusLabels,
  masteryLabels,
  fmtHours,
  dateBR,
} from "../../shared/utils/utils.js";
import { fmtNumber, fmtAccuracy } from "../../shared/utils/editalMetrics.js";
import AssimilationPicker from "../../shared/components/AssimilationPicker.jsx";
import { revisionLabel } from "../../shared/utils/revisionLevels.js";
import CollapsiblePanel from "../../shared/components/CollapsiblePanel.jsx";
import DisciplineRanking from "./components/DisciplineRanking.jsx";
import EditalImporter from "./components/EditalImporter.jsx";
import { StepBox } from "./components/StepBox.jsx";
import { ReviewBox } from "./components/ReviewBox.jsx";
import { useEdital } from "./hooks/useEdital.jsx";
export default function Edital({ data, action, working, navigate }) {
  const [fullSheet, setFullSheet] = React.useState(false);
  const {
    modal,
    setModal,
    assimilation,
    setAssimilation,
    form,
    setForm,
    disciplineForm,
    setDisciplineForm,
    filter,
    ranking,
    rankGroup,
    selectDisciplines,
    search,
    setSearch,
    status,
    setStatus,
    masteryFilter,
    setMasteryFilter,
    reviewFilter,
    setReviewFilter,
    order,
    setOrder,
    pageSize,
    setPageSize,
    page,
    setPage,
    expanded,
    setExpanded,
    stats,
    saveTopic,
    openCreate,
    openEdit,
    patch,
    remove,
    rows,
    filtered,
    maxPage,
    safePage,
    shown,
    completed,
    allQuestions,
    allCorrect,
    trackedSeconds,
    pendingReviews,
    changeFilters,
  } = useEdital({
    data,
    action,
    working,
    navigate,
  });
  return (
    <div className="view-stack edital-advanced">
      <div className="section-toolbar">
        <span className="toolbar-info">
          <BookOpenText size={20} /> {fmtNumber(rows.length)} assuntos
          cadastrados
        </span>
        <div className="toolbar-buttons">
          <SubtleButton
            aria-pressed={fullSheet}
            onClick={() => setFullSheet(!fullSheet)}
          >
            <ListChecks size={17} />
            {fullSheet ? "Voltar ao resumo" : "Planilha completa"}
          </SubtleButton>
          <SubtleButton onClick={() => setModal("discipline")}>
            <Plus size={17} /> Disciplina avulsa
          </SubtleButton>
          <PrimaryButton onClick={openCreate}>
            <Plus size={18} /> Novo assunto
          </PrimaryButton>
        </div>
      </div>
      <MetricStrip
        label="Indicadores do edital"
        items={[
          {
            icon: BookMarked,
            label: "Conteúdo concluído",
            value:
              (rows.length ? Math.round((completed / rows.length) * 100) : 0) +
              "%",
            detail: `${fmtNumber(completed)} de ${fmtNumber(rows.length)} assuntos`,
          },
          {
            icon: Target,
            label: "Questões resolvidas",
            value: fmtNumber(allQuestions),
            detail: allQuestions
              ? fmtAccuracy((allCorrect * 100) / allQuestions) + " de acerto"
              : "Ainda sem questões",
            tone: "mint",
          },
          {
            icon: Clock3,
            label: "Tempo de estudo",
            value: fmtHours(trackedSeconds),
            detail: "Com assunto definido",
            tone: "violet",
          },
          {
            icon: RotateCcw,
            label: "Revisões pendentes",
            value: fmtNumber(pendingReviews),
            detail: "Por assimilação",
            tone: "amber",
          },
        ]}
      />
      <DisciplineRanking
        ranking={ranking}
        group={rankGroup}
        onGroup={selectDisciplines}
        onDiscipline={(id) => selectDisciplines("all", id)}
      />
      <Panel className="edital-sheet-panel">
        <div className="edital-filter-grid">
          <label className="sheet-filter sheet-search">
            <span>Buscar assunto</span>
            <div className="search-wrap">
              <Search size={18} />
              <Input
                type="search"
                placeholder="Ex.: SQL, modelagem, redes..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>
          </label>
          <label className="sheet-filter">
            <span>Disciplina</span>
            <SearchableSelect
              value={filter}
              onChange={(e) => selectDisciplines("all", e.target.value)}
            >
              <option value="all">Todas as disciplinas</option>
              {data.disciplines.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </SearchableSelect>
          </label>
          <label className="sheet-filter">
            <span>Status</span>
            <SearchableSelect
              value={status}
              onChange={changeFilters(setStatus)}
            >
              <option value="all">Todos</option>
              {Object.entries(statusLabels).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </SearchableSelect>
          </label>
          <details className="ux-more-filters">
            <summary>Mais filtros e ordenação</summary>
            <div className="ux-extra-filter-grid">
              <label className="sheet-filter">
                <span>Domínio</span>
                <SearchableSelect
                  value={masteryFilter}
                  onChange={changeFilters(setMasteryFilter)}
                >
                  <option value="all">Todos</option>
                  {Object.entries(masteryLabels).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </SearchableSelect>
              </label>
              <label className="sheet-filter">
                <span>Revisão</span>
                <SearchableSelect
                  value={reviewFilter}
                  onChange={changeFilters(setReviewFilter)}
                >
                  <option value="all">Todas</option>
                  <option value="due">Vencidas/hoje</option>
                  <option value="pending">Pendentes</option>
                  <option value="done">Com revisão feita</option>
                  <option value="notScheduled">Sem agendamento</option>
                </SearchableSelect>
              </label>
              <label className="sheet-filter">
                <span>Ordenar por</span>
                <SearchableSelect
                  value={order}
                  onChange={changeFilters(setOrder)}
                >
                  <option value="discipline">Disciplina</option>
                  <option value="priority">Ranking de disciplinas</option>
                  <option value="title">Assunto A–Z</option>
                  <option value="review">Mais revisões vencidas</option>
                  <option value="accuracy">Menor taxa de acerto</option>
                  <option value="questions">Mais questões</option>
                  <option value="time">Mais tempo de estudo</option>
                  <option value="progress">Mais etapas concluídas</option>
                </SearchableSelect>
              </label>
            </div>
          </details>
        </div>
        <div
          className="sheet-scroll table-scroll"
          role="region"
          tabIndex="0"
          aria-label="Planilha do edital com rolagem horizontal"
        >
          <table
            className={`data-table edital-sheet ${fullSheet ? "" : "compact-sheet"}`}
          >
            <thead>
              <tr>
                <th className="sheet-sticky">Assunto / disciplina</th>
                <th>Status</th>
                <th>Teoria</th>
                <th>Resumo</th>
                <th>Assimilação</th>
                <th>Próxima revisão</th>
                {fullSheet && (
                  <>
                    <th>Domínio</th>
                    <th>Questões</th>
                    <th>Acertos</th>
                    <th>Erros</th>
                    <th>Taxa acerto</th>
                    <th>Tempo teoria</th>
                    <th>Tempo questões</th>
                    <th>Etapas</th>
                  </>
                )}
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((row) => {
                const t = row.topic,
                  opened = expanded === t.id;
                return (
                  <React.Fragment key={t.id}>
                    <tr className={opened ? "sheet-open" : ""}>
                      <td className="sheet-sticky">
                        <Button
                          className="sheet-topic"
                          onClick={() => setExpanded(opened ? null : t.id)}
                          aria-expanded={opened}
                          title="Expandir informações do assunto"
                          type="button"
                        >
                          {opened ? (
                            <ChevronDown size={17} />
                          ) : (
                            <ChevronRight size={17} />
                          )}
                          <span
                            className="sheet-topic-dot"
                            style={{
                              background: t.discipline.color,
                            }}
                          />
                          <span className="sheet-topic-copy">
                            <strong>{t.title}</strong>
                            <small>{t.discipline.name}</small>
                          </span>
                        </Button>
                      </td>
                      <td>
                        <SearchableSelect
                          sx={{
                            minWidth: fullSheet ? 150 : 128,
                            maxWidth: 190,
                          }}
                          value={t.status}
                          disabled={working}
                          onChange={(e) =>
                            patch(t, {
                              status: e.target.value,
                            })
                          }
                          aria-label={`Status de ${t.title}`}
                        >
                          {Object.entries(statusLabels).map(([k, v]) => (
                            <option key={k} value={k}>
                              {v}
                            </option>
                          ))}
                        </SearchableSelect>
                      </td>
                      <td>
                        <StepBox
                          checked={Boolean(t.theoryDone)}
                          onChange={() =>
                            t.theoryDone
                              ? patch(t, {
                                  theoryDone: false,
                                })
                              : setAssimilation({
                                  mode: "theory",
                                  topic: t,
                                })
                          }
                          disabled={working}
                          label={`Teoria de ${t.title}`}
                        />
                      </td>
                      <td>
                        <StepBox
                          checked={Boolean(t.summaryDone)}
                          onChange={() =>
                            patch(t, {
                              summaryDone: !t.summaryDone,
                            })
                          }
                          disabled={working}
                          label={`Resumo de ${t.title}`}
                        />
                      </td>
                      <td className="assimilation-cell">
                        <Button
                          type="button"
                          className="btn btn-subtle"
                          disabled={!t.theoryDone}
                          title="Alterar avaliação"
                          onClick={() =>
                            setAssimilation({
                              mode: "reassess",
                              topic: t,
                            })
                          }
                        >
                          {t.assimilationLevel
                            ? `Nível ${t.assimilationLevel}`
                            : "Definir"}
                        </Button>
                      </td>
                      <td>
                        <ReviewBox
                          task={row.currentReview}
                          openReview={(review) =>
                            setAssimilation({
                              mode: "review",
                              topic: t,
                              review,
                            })
                          }
                          theoryDone={t.theoryDone}
                        />
                      </td>
                      {fullSheet && (
                        <>
                          <td>
                            <SearchableSelect
                              sx={{ minWidth: 120, maxWidth: 170 }}
                              value={t.mastery}
                              disabled={working}
                              onChange={(e) =>
                                patch(t, {
                                  mastery: e.target.value,
                                })
                              }
                              aria-label={`Domínio de ${t.title}`}
                            >
                              {Object.entries(masteryLabels).map(([k, v]) => (
                                <option key={k} value={k}>
                                  {v}
                                </option>
                              ))}
                            </SearchableSelect>
                          </td>
                          <td className="sheet-num">{fmtNumber(row.total)}</td>
                          <td className="sheet-num sheet-good">
                            {fmtNumber(row.correct)}
                          </td>
                          <td className="sheet-num sheet-wrong">
                            {fmtNumber(row.wrong)}
                          </td>
                          <td className="sheet-num">
                            {row.accuracy === null
                              ? "—"
                              : fmtAccuracy(row.accuracy)}
                          </td>
                          <td className="sheet-num">
                            {row.theorySeconds
                              ? fmtHours(row.theorySeconds)
                              : "—"}
                          </td>
                          <td className="sheet-num">
                            {row.questionSeconds
                              ? fmtHours(row.questionSeconds)
                              : "—"}
                          </td>
                          <td>
                            <div className="sheet-progress">
                              <strong>{row.stepsDone}/4</strong>
                              <ProgressBar
                                value={(100 * row.stepsDone) / 4}
                                color={designColors.primary}
                                height={6}
                              />
                            </div>
                          </td>
                        </>
                      )}
                      <td>
                        <div className="sheet-actions">
                          <Button
                            className="btn btn-subtle"
                            onClick={() => openEdit(t)}
                            type="button"
                          >
                            Editar
                          </Button>
                          <Button
                            className="icon-button danger-hover"
                            title={`Excluir ${t.title}`}
                            aria-label={`Excluir ${t.title}`}
                            onClick={() => remove(t)}
                            type="button"
                          >
                            <Trash2 size={17} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                    {opened && (
                      <tr className="sheet-details-row">
                        <td colSpan={fullSheet ? 15 : 7}>
                          <div className="sheet-detail">
                            <div>
                              <h4>{t.title}</h4>
                              <p>
                                <strong>Desempenho:</strong>{" "}
                                {fmtNumber(row.correct)} acertos e{" "}
                                {fmtNumber(row.wrong)} erros em{" "}
                                {fmtNumber(row.total)} questões
                                {row.total
                                  ? ` (${fmtAccuracy(row.accuracy)})`
                                  : ""}
                                .
                              </p>
                              <p>
                                <strong>Teoria:</strong>{" "}
                                {fmtHours(row.theorySeconds)} ·{" "}
                                <strong>Questões:</strong>{" "}
                                {fmtHours(row.questionSeconds)}.{" "}
                                <strong>Revisões:</strong>{" "}
                                {row.reviewsCompleted} concluída(s), {row.due}{" "}
                                vencida(s)/hoje. <strong>Assimilação:</strong>{" "}
                                {revisionLabel(t.assimilationLevel)}.
                              </p>
                              <p>
                                <strong>Importância:</strong>{" "}
                                {t.importance || 3}/5 ·{" "}
                                {t.theoryCompletedAt
                                  ? `Teoria concluída em ${dateBR(t.theoryCompletedAt)}`
                                  : "Teoria ainda não concluída"}
                                .
                              </p>
                            </div>
                            <div className="sheet-detail-actions">
                              <TopicLinks topic={t} navigate={navigate} />
                              <SubtleButton onClick={() => openEdit(t)}>
                                Editar assunto
                              </SubtleButton>
                              {navigate && (
                                <SubtleButton
                                  onClick={() =>
                                    navigate("cycle", {
                                      topicId: t.id,
                                    })
                                  }
                                >
                                  <Clock3 size={16} /> Registrar estudo
                                </SubtleButton>
                              )}
                              {navigate && (
                                <SubtleButton
                                  onClick={() =>
                                    navigate("questions", {
                                      topicId: t.id,
                                    })
                                  }
                                >
                                  <ListChecks size={16} /> Questões
                                </SubtleButton>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
          {!shown.length && (
            <Empty
              title="Nenhum assunto encontrado"
              description="Experimente alterar os filtros ou importe um edital."
            />
          )}
        </div>
        <div className="sheet-footer">
          <span>
            {filtered.length
              ? `${(safePage - 1) * pageSize + 1}–${Math.min(filtered.length, safePage * pageSize)} de ${filtered.length}`
              : "0 resultados"}
          </span>
          <label>
            Linhas por página{" "}
            <SearchableSelect
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
            >
              <option value={15}>15</option>
              <option value={30}>30</option>
              <option value={60}>60</option>
              <option value={200}>200</option>
            </SearchableSelect>
          </label>
          <div className="sheet-pager">
            <Button
              className="btn btn-subtle"
              disabled={safePage === 1}
              onClick={() => {
                setPage((p) => Math.max(1, p - 1));
                setExpanded(null);
              }}
              type="button"
            >
              Anterior
            </Button>
            <strong>
              {safePage} / {maxPage}
            </strong>
            <Button
              className="btn btn-subtle"
              disabled={safePage === maxPage}
              onClick={() => {
                setPage((p) => Math.min(maxPage, p + 1));
                setExpanded(null);
              }}
              type="button"
            >
              Próxima
            </Button>
          </div>
        </div>
      </Panel>
      <CollapsiblePanel title="Monte ou amplie seu edital">
        <EditalImporter
          action={action}
          working={working}
          history={data["edital/imports"] || []}
          disciplines={data.disciplines || []}
          topics={data.topics || []}
        />
      </CollapsiblePanel>

      {(modal === "create" || modal === "edit") && (
        <Modal
          title={modal === "create" ? "Adicionar assunto" : "Editar assunto"}
          onClose={() => setModal(null)}
        >
          <form className="form-stack" onSubmit={saveTopic}>
            <Field label="Disciplina">
              <SearchableSelect
                required
                value={form.disciplineId}
                onChange={(e) =>
                  setForm({
                    ...form,
                    disciplineId: e.target.value,
                  })
                }
              >
                {data.disciplines.map((d) => (
                  <option value={d.id} key={d.id}>
                    {d.name}
                  </option>
                ))}
              </SearchableSelect>
            </Field>
            <Field label="Assunto">
              <Input
                required
                maxLength="200"
                placeholder="Ex.: SQL, JOINs e subconsultas"
                value={form.title}
                onChange={(e) =>
                  setForm({
                    ...form,
                    title: e.target.value,
                  })
                }
              />
            </Field>
            <div className="form-grid">
              <Field label="Status">
                <SearchableSelect
                  value={form.status}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      status: e.target.value,
                    })
                  }
                >
                  {Object.entries(statusLabels).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </SearchableSelect>
              </Field>
              <Field label="Domínio">
                <SearchableSelect
                  value={form.mastery}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      mastery: e.target.value,
                    })
                  }
                >
                  {Object.entries(masteryLabels).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </SearchableSelect>
              </Field>
            </div>
            <Field label="Assimilação">
              <SearchableSelect
                value={form.assimilationLevel || 2}
                onChange={(e) =>
                  setForm({
                    ...form,
                    assimilationLevel: Number(e.target.value),
                  })
                }
              >
                <option value={1}>1 — Não assimilei (48h)</option>
                <option value={2}>2 — Vou esquecer logo (7 dias)</option>
                <option value={3}>3 — Assimilei bem (14 dias)</option>
                <option value={4}>4 — Domino (42 dias)</option>
              </SearchableSelect>
            </Field>
            <Field label={`Importância: ${form.importance}/5`}>
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={form.importance || 3}
                onChange={(e) =>
                  setForm({
                    ...form,
                    importance: Number(e.target.value),
                  })
                }
              />
            </Field>
            <div className="form-check-row">
              <label>
                <input
                  type="checkbox"
                  checked={form.theoryDone}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      theoryDone: e.target.checked,
                    })
                  }
                />{" "}
                Teoria estudada
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={form.summaryDone}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      summaryDone: e.target.checked,
                    })
                  }
                />{" "}
                Resumo pronto
              </label>
            </div>
            <div className="modal-actions">
              <SubtleButton type="button" onClick={() => setModal(null)}>
                Cancelar
              </SubtleButton>
              <PrimaryButton type="submit" loading={working}>
                Salvar assunto
              </PrimaryButton>
            </div>
          </form>
        </Modal>
      )}
      {assimilation && (
        <AssimilationPicker
          title={
            assimilation.mode === "review"
              ? "Como foi a revisão?"
              : "Como você assimilou?"
          }
          subject={assimilation.topic.title}
          onClose={() => setAssimilation(null)}
          working={working}
          submitLabel="Confirmar e agendar"
          onConfirm={(level) => {
            if (assimilation.mode === "review")
              return action(
                `reviews/${assimilation.review.id}/complete`,
                "PATCH",
                {
                  level,
                },
                "Próxima revisão agendada.",
              );
            if (assimilation.mode === "reassess")
              return action(
                `topics/${assimilation.topic.id}/assimilate`,
                "POST",
                {
                  level,
                },
                "Revisão reprogramada.",
              );
            return patch(assimilation.topic, {
              theoryDone: true,
              assimilationLevel: level,
            });
          }}
        />
      )}
      {modal === "discipline" && (
        <Modal title="Nova disciplina" onClose={() => setModal(null)}>
          <form
            className="form-stack"
            onSubmit={async (e) => {
              e.preventDefault();
              if (
                await action(
                  "disciplines",
                  "POST",
                  disciplineForm,
                  "Disciplina criada!",
                )
              ) {
                setModal(null);
                setDisciplineForm({
                  name: "",
                  color: designColors.accent,
                });
              }
            }}
          >
            <Field label="Nome da disciplina">
              <Input
                required
                maxLength="120"
                value={disciplineForm.name}
                placeholder="Ex.: Engenharia de Software"
                onChange={(e) =>
                  setDisciplineForm({
                    ...disciplineForm,
                    name: e.target.value,
                  })
                }
              />
            </Field>
            <Field label="Cor">
              <div className="color-field">
                <input
                  type="color"
                  value={disciplineForm.color}
                  onChange={(e) =>
                    setDisciplineForm({
                      ...disciplineForm,
                      color: e.target.value,
                    })
                  }
                />
                <span>{disciplineForm.color}</span>
              </div>
            </Field>
            <div className="modal-actions">
              <SubtleButton type="button" onClick={() => setModal(null)}>
                Cancelar
              </SubtleButton>
              <PrimaryButton type="submit" loading={working}>
                Adicionar disciplina
              </PrimaryButton>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
