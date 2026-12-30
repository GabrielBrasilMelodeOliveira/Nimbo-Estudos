import CardLink from "./components/CardLink.jsx";
import ErrorForm from "./components/ErrorForm.jsx";
import TopicLinks from "../../shared/components/TopicLinks.jsx";
import {
  Input,
  SearchableSelect,
} from "../../shared/components/FormControls.jsx";
import { Paper, Button, Stack } from "@mui/material";
import {
  NotebookPen,
  Plus,
  AlertTriangle,
  BookOpenText,
  CircleCheck,
  Search,
  Expand,
  Camera,
  RotateCcw,
} from "lucide-react";
import {
  Panel,
  Modal,
  PrimaryButton,
  Empty,
  DeleteButton,
} from "../../shared/components/UI.jsx";
import { fileUrl } from "../../shared/services/api.js";
import { dateBR } from "../../shared/utils/utils.js";
import { useErrorNotes } from "./hooks/useErrorNotes.jsx";
export default function ErrorNotes({
  data,
  action,
  working,
  navigate,
  focusTopicId,
}) {
  const {
    open,
    setOpen,
    form,
    setForm,
    zoom,
    setZoom,
    search,
    setSearch,
    discipline,
    setDiscipline,
    topic,
    setTopic,
    recurring,
    setRecurring,
    photo,
    setPhoto,
    from,
    setFrom,
    to,
    setTo,
    order,
    setOrder,
    notes,
    allowedTopics,
    visible,
    reset,
    save,
    recurringCount,
    withPhotos,
  } = useErrorNotes({
    focusTopicId,
    data,
    action,
    working,
  });
  return (
    <div className="view-stack error-notebook">
      <div className="section-toolbar">
        <span className="toolbar-info">
          <NotebookPen size={19} /> {notes.length}{" "}
          {notes.length === 1 ? "anotação" : "anotações"}
        </span>
        <div className="toolbar-buttons">
          <TopicLinks
            topic={data.topics.find((t) => String(t.id) === topic)}
            navigate={navigate}
            current="errors"
          />
          <PrimaryButton
            onClick={() => {
              if (!form.topicId && topic !== "all")
                setForm({ ...form, topicId: topic });
              setOpen(true);
            }}
          >
            <Plus size={18} /> Anotar erro
          </PrimaryButton>
        </div>
      </div>

      <Stack spacing={3}>
        <Panel className="notebook-filters" title="Encontrar anotação">
          <div className="filter-workspace">
            <label className="filter-item filter-search">
              <span>Buscar</span>
              <div className="search-wrap">
                <Search size={17} />
                <Input
                  type="search"
                  placeholder="Pegadinha, resposta, fonte, assunto..."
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
                <option value="all">Todas as disciplinas</option>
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
                <option value="all">Todos os assuntos</option>
                {allowedTopics.map((t) => (
                  <option key={t.id} value={String(t.id)}>
                    {t.title}
                  </option>
                ))}
              </SearchableSelect>
            </label>
            <details className="ux-more-filters">
              <summary>Mais filtros</summary>
              <div className="ux-extra-filter-grid">
                <label className="filter-item">
                  <span>Recorrência</span>
                  <SearchableSelect
                    value={recurring}
                    onChange={(e) => setRecurring(e.target.value)}
                  >
                    <option value="all">Todos os erros</option>
                    <option value="true">Errei mais de uma vez</option>
                    <option value="false">Não recorrentes</option>
                  </SearchableSelect>
                </label>
                <label className="filter-item">
                  <span>Capturas anexadas</span>
                  <SearchableSelect
                    value={photo}
                    onChange={(e) => setPhoto(e.target.value)}
                  >
                    <option value="all">Com ou sem prints</option>
                    <option value="both">Questão e resposta</option>
                    <option value="some">Pelo menos um print</option>
                    <option value="missing">Falta algum print</option>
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
                  <span>Ordenação</span>
                  <SearchableSelect
                    value={order}
                    onChange={(e) => setOrder(e.target.value)}
                  >
                    <option value="recent">Mais recentes</option>
                    <option value="oldest">Mais antigos</option>
                    <option value="topic">Por assunto</option>
                  </SearchableSelect>
                </label>
              </div>
            </details>
          </div>
          {(search ||
            discipline !== "all" ||
            topic !== "all" ||
            recurring !== "all" ||
            photo !== "all" ||
            from ||
            to ||
            order !== "recent") && (
            <Button onClick={reset} startIcon={<RotateCcw size={15} />}>
              Limpar filtros
            </Button>
          )}
        </Panel>
        <div className="mini-metric-grid">
          <Paper component="div" variant="outlined" className="mini-metric">
            <div className="mini-icon blue">
              <NotebookPen size={21} />
            </div>
            <span>ERROS FILTRADOS</span>
            <strong>{visible.length}</strong>
          </Paper>
          <Paper
            component="button"
            type="button"
            variant="outlined"
            className="mini-metric"
            aria-pressed={recurring === "true"}
            onClick={() => setRecurring(recurring === "true" ? "all" : "true")}
          >
            <div className="mini-icon purple">
              <AlertTriangle size={21} />
            </div>
            <span>RECORRENTES</span>
            <strong>{recurringCount}</strong>
          </Paper>
          <Paper
            component="button"
            type="button"
            variant="outlined"
            className="mini-metric"
            aria-pressed={photo === "some"}
            onClick={() => setPhoto(photo === "some" ? "all" : "some")}
          >
            <div className="mini-icon teal">
              <Camera size={21} />
            </div>
            <span>COM PRINTS</span>
            <strong>{withPhotos}</strong>
          </Paper>
        </div>
        <Panel title="Minhas anotações">
          {visible.length ? (
            <div className="note-grid">
              {visible.map((n) => (
                <Paper
                  component="article"
                  variant="outlined"
                  className="note-card"
                  key={n.id}
                >
                  <div className="note-card-top">
                    <span className="note-topic">
                      <BookOpenText size={15} />
                      {n.topic.title}
                    </span>
                    <DeleteButton
                      onClick={() => {
                        if (window.confirm("Excluir esta anotação?"))
                          action(
                            `error-notes/${n.id}`,
                            "DELETE",
                            undefined,
                            "Anotação excluída.",
                          );
                      }}
                    />
                  </div>
                  <div className="note-source">
                    <span>{n.source}</span>
                    <small>
                      {n.topic.discipline.name} · {dateBR(n.createdAt)}
                    </small>
                  </div>
                  {n.recurring && (
                    <span className="repeat-alert">
                      <AlertTriangle size={13} /> Erro recorrente
                    </span>
                  )}
                  {(n.questionImageId || n.answerImageId) && (
                    <div className="error-screenshots">
                      {[
                        ["Questão", n.questionImageId],
                        ["Resposta", n.answerImageId],
                      ]
                        .filter(([, id]) => id)
                        .map(([label, id]) => (
                          <Button
                            key={label}
                            onClick={() =>
                              setZoom({
                                label,
                                id,
                              })
                            }
                            title={`Ampliar print: ${label}`}
                            type="button"
                          >
                            <img
                              src={fileUrl(id)}
                              alt={`Print da ${label.toLowerCase()}`}
                            />
                            <span>
                              {label} <Expand size={13} />
                            </span>
                          </Button>
                        ))}
                    </div>
                  )}
                  {(n.trap || n.correctAnswer) && (
                    <div className="note-comparison">
                      {n.trap && (
                        <div className="note-block">
                          <span>POR QUE ERREI?</span>
                          <p>{n.trap}</p>
                        </div>
                      )}
                      {n.correctAnswer && (
                        <div className="note-block correct-block">
                          <span>
                            <CircleCheck size={14} /> COMO RESOLVER
                          </span>
                          <p>{n.correctAnswer}</p>
                        </div>
                      )}
                    </div>
                  )}
                  <Stack
                    direction="row"
                    sx={{ gap: 1, flexWrap: "wrap", mt: "auto" }}
                  >
                    <Button
                      size="small"
                      onClick={() =>
                        navigate("hub", {
                          topicId: n.topic.id,
                          panel: "errors",
                        })
                      }
                    >
                      Abrir na Central
                    </Button>
                    <CardLink note={n} action={action} working={working} />
                  </Stack>
                </Paper>
              ))}
            </div>
          ) : (
            <Empty
              icon={NotebookPen}
              title="Nenhum erro para estes filtros"
              description="Ajuste os filtros ou registre um novo erro."
            />
          )}
        </Panel>
      </Stack>
      {open && (
        <ErrorForm
          data={data}
          working={working}
          setOpen={setOpen}
          form={form}
          setForm={setForm}
          save={save}
        />
      )}
      {zoom && (
        <Modal
          title={`Print da ${zoom.label.toLowerCase()}`}
          wide
          onClose={() => setZoom(null)}
        >
          <div className="screenshot-lightbox">
            <img
              src={fileUrl(zoom.id)}
              alt={`Captura de tela: ${zoom.label}`}
            />
            <a className="btn btn-subtle" href={fileUrl(zoom.id, true)}>
              Baixar imagem
            </a>
          </div>
        </Modal>
      )}
    </div>
  );
}
