import CaptureError from "../errorNotes/components/CaptureError.jsx";
import TopicLinks from "../../shared/components/TopicLinks.jsx";
import SubjectPerformanceList from "./components/SubjectPerformanceList.jsx";
import HistoryPeriodFilter from "../../shared/components/history/HistoryPeriodFilter.jsx";
import HistoryScrollArea from "../../shared/components/history/HistoryScrollArea.jsx";
import FocusTimer from "../../shared/components/focus/FocusTimer.jsx";
import CollapsiblePanel from "../../shared/components/CollapsiblePanel.jsx";
import {
  Input,
  SearchableSelect,
} from "../../shared/components/FormControls.jsx";
import { Paper, Button, TextareaAutosize } from "@mui/material";
import { Plus, Target, Search, RotateCcw, Clock3 } from "lucide-react";
import {
  Modal,
  Field,
  PrimaryButton,
  SubtleButton,
  Panel,
  TopicSelect,
  Empty,
  AccuracyTag,
  DeleteButton,
} from "../../shared/components/UI.jsx";
import {
  percentage,
  fmtPercent,
  fmtHours,
  fmtTimer,
  dateBR,
} from "../../shared/utils/utils.js";
import { useQuestions } from "./hooks/useQuestions.jsx";
export default function Questions({
  data,
  action,
  working,
  focusTopicId,
  focusDisciplineId,
  navigate,
}) {
  const {
    historyPeriod,
    open,
    setOpen,
    form,
    setForm,
    search,
    setSearch,
    discipline,
    setDiscipline,
    topic,
    setTopic,
    result,
    setResult,
    from,
    setFrom,
    to,
    setTo,
    order,
    setOrder,
    openManual,
    submit,
    records,
    topicsForDiscipline,
    filtered,
    rows,
    total,
    correct,
    focusedSeconds,
    clearFilters,
  } = useQuestions({
    data,
    action,
    working,
    focusTopicId,
  });
  return (
    <div className="view-stack questions-page">
      <FocusTimer
        navigate={navigate}
        kind="QUESTIONS"
        data={data}
        working={working}
        focusTopicId={focusTopicId}
        focusDisciplineId={focusDisciplineId}
      />
      <div className="section-toolbar">
        <span className="toolbar-info">
          <Target size={18} /> Questões registradas ({records.length})
        </span>
        <div className="toolbar-buttons">
          <TopicLinks
            navigate={navigate}
            topic={data.topics.find((t) => String(t.id) === topic)}
            current="questions"
          />
          <SubtleButton onClick={openManual}>
            <Plus size={16} /> Registro manual
          </SubtleButton>
        </div>
      </div>
      <CollapsiblePanel title="Métricas e histórico de questões">
        <Panel title="Registros e filtros">
          <HistoryPeriodFilter {...historyPeriod} />
          <div className="filter-workspace">
            <label className="filter-item filter-search">
              <span>Buscar</span>
              <div className="search-wrap">
                <Search size={17} />
                <Input
                  type="search"
                  placeholder="Assunto ou disciplina"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </label>
            <label className="filter-item">
              <span>Disciplina</span>
              <SearchableSelect
                value={discipline}
                onChange={(e) => {
                  setDiscipline(e.target.value);
                  setTopic("all");
                }}
              >
                <option value="all">Todas</option>
                {data.disciplines.map((d) => (
                  <option key={d.id} value={String(d.id)}>
                    {d.name}
                  </option>
                ))}
              </SearchableSelect>
            </label>
            <label className="filter-item">
              <span>Assunto</span>
              <SearchableSelect
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              >
                <option value="all">Todos</option>
                {topicsForDiscipline.map((t) => (
                  <option key={t.id} value={String(t.id)}>
                    {t.title}
                  </option>
                ))}
              </SearchableSelect>
            </label>
            <details className="ux-more-filters">
              <summary>Mais filtros: acertos, datas e ordem</summary>
              <div className="ux-extra-filter-grid">
                <label className="filter-item">
                  <span>Acertos</span>
                  <SearchableSelect
                    value={result}
                    onChange={(e) => setResult(e.target.value)}
                  >
                    <option value="all">Todos</option>
                    <option value="weak">Abaixo de 60%</option>
                    <option value="medium">60–79%</option>
                    <option value="strong">80% ou mais</option>
                    <option value="errors">Com erros</option>
                  </SearchableSelect>
                </label>
                <label className="filter-item">
                  <span>De</span>
                  <Input
                    type="date"
                    value={from}
                    max={to || undefined}
                    onChange={(e) => setFrom(e.target.value)}
                  />
                </label>
                <label className="filter-item">
                  <span>Até</span>
                  <Input
                    type="date"
                    value={to}
                    min={from || undefined}
                    onChange={(e) => setTo(e.target.value)}
                  />
                </label>
                <label className="filter-item">
                  <span>Ordenar</span>
                  <SearchableSelect
                    value={order}
                    onChange={(e) => setOrder(e.target.value)}
                  >
                    <option value="recent">Recentes</option>
                    <option value="oldest">Antigos</option>
                    <option value="errors">Mais erros</option>
                    <option value="accuracy">Menor acerto</option>
                  </SearchableSelect>
                </label>
              </div>
            </details>
          </div>
          <div className="filter-foot">
            <span>{filtered.length} registros</span>
            <Button
              type="button"
              className="btn btn-subtle"
              onClick={clearFilters}
            >
              <RotateCcw size={14} /> Limpar
            </Button>
          </div>
        </Panel>
        <div className="question-stat-grid">
          <Paper component="div" variant="outlined">
            <span>Questões</span>
            <strong>{total.toLocaleString("pt-BR")}</strong>
          </Paper>
          <Paper component="div" variant="outlined">
            <span>Acertos / erros</span>
            <strong>
              {correct.toLocaleString("pt-BR")}{" "}
              <em>/ {(total - correct).toLocaleString("pt-BR")}</em>
            </strong>
          </Paper>
          <Paper component="div" variant="outlined">
            <span>Aproveitamento</span>
            <strong>
              {total ? fmtPercent(percentage(correct, total)) : "—"}
            </strong>
          </Paper>
          <Paper component="div" variant="outlined">
            <span>Tempo em questões</span>
            <strong>{fmtHours(focusedSeconds)}</strong>
          </Paper>
        </div>
        <Panel
          title="Por assunto"
          action={<span className="small-chip">{rows.length} assuntos</span>}
        >
          {rows.length ? (
            <SubjectPerformanceList subjects={rows} />
          ) : (
            <Empty
              title="Nenhuma questão encontrada"
              description="Registre o resultado de uma sessão."
              icon={Target}
            />
          )}
        </Panel>
        <Panel title="Histórico">
          {filtered.length ? (
            <HistoryScrollArea
              label="Histórico de questões"
              filterKey={`${from}:${to}:${search}:${discipline}:${topic}:${result}:${order}`}
            >
              <table className="data-table">
                <thead>
                  <tr>
                    <th>DATA</th>
                    <th>ASSUNTO</th>
                    <th>TOTAL</th>
                    <th>ACERTOS</th>
                    <th>ERROS</th>
                    <th>TEMPO</th>
                    <th>ACERTO</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r) => (
                    <tr key={r.id}>
                      <td className="table-muted">{dateBR(r.date)}</td>
                      <td>
                        <div className="table-cell-main">
                          <strong>{r.topic.title}</strong>
                          <small>{r.topic.discipline.name}</small>
                          {r.notes && <small>{r.notes}</small>}
                          {r.total > r.correct && (
                            <CaptureError
                              {...{ data, action, working }}
                              topic={r.topic}
                              source={
                                "Questões de " +
                                dateBR(r.date) +
                                " · " +
                                r.topic.title
                              }
                            />
                          )}
                        </div>
                      </td>
                      <td>{r.total}</td>
                      <td>{r.correct}</td>
                      <td>{r.total - r.correct}</td>
                      <td>
                        {r.focusDurationSeconds
                          ? fmtHours(r.focusDurationSeconds)
                          : "—"}
                      </td>
                      <td>
                        <AccuracyTag correct={r.correct} total={r.total} />
                      </td>
                      <td>
                        <DeleteButton
                          onClick={() => {
                            if (window.confirm("Excluir este registro?"))
                              action(
                                `questions/${r.id}`,
                                "DELETE",
                                undefined,
                                "Registro excluído.",
                              );
                          }}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </HistoryScrollArea>
          ) : (
            <Empty
              title="Sem registros"
              description="Altere os filtros ou comece uma sessão."
            />
          )}
        </Panel>
      </CollapsiblePanel>
      {open && (
        <Modal title="Registrar resultado" onClose={() => setOpen(false)}>
          <form className="form-stack" onSubmit={submit}>
            <Field label="Assunto">
              <TopicSelect
                topics={data.topics}
                disabled={form.durationSeconds > 0}
                value={form.topicId}
                onChange={(v) =>
                  setForm({
                    ...form,
                    topicId: v,
                  })
                }
              />
            </Field>
            {form.durationSeconds > 0 ? (
              <div className="question-record-time">
                <Clock3 size={17} /> Tempo em questões{" "}
                <strong>{fmtTimer(form.durationSeconds)}</strong>
              </div>
            ) : (
              <Field label="Tempo gasto (minutos, opcional)">
                <Input
                  type="number"
                  min="0"
                  max="1440"
                  step="1"
                  value={form.manualMinutes}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      manualMinutes: e.target.value,
                    })
                  }
                  placeholder="0"
                />
              </Field>
            )}
            <div className="form-grid">
              <Field label="Questões resolvidas">
                <Input
                  required
                  type="number"
                  min="1"
                  max="100000"
                  value={form.total}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      total: e.target.value,
                    })
                  }
                />
              </Field>
              <Field label="Acertos">
                <Input
                  required
                  type="number"
                  min="0"
                  max={form.total}
                  value={form.correct}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      correct: e.target.value,
                    })
                  }
                />
              </Field>
            </div>
            <Field label="Data">
              <Input
                type="date"
                required
                value={form.date}
                onChange={(e) =>
                  setForm({
                    ...form,
                    date: e.target.value,
                  })
                }
              />
            </Field>
            <Field label="Observação (opcional)">
              <TextareaAutosize
                minRows="2"
                maxLength="400"
                value={form.notes}
                onChange={(e) =>
                  setForm({
                    ...form,
                    notes: e.target.value,
                  })
                }
              />
            </Field>
            <div className="modal-actions">
              <SubtleButton type="button" onClick={() => setOpen(false)}>
                Cancelar
              </SubtleButton>
              <PrimaryButton type="submit" loading={working}>
                Salvar
              </PrimaryButton>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
