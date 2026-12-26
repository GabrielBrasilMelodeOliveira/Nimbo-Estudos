package br.com.concursoti.studying.services;

import br.com.concursoti.companions.services.PetService;
import br.com.concursoti.curriculum.entities.Discipline;
import br.com.concursoti.curriculum.entities.Topic;
import br.com.concursoti.curriculum.repositories.DisciplineRepository;
import br.com.concursoti.curriculum.repositories.TopicRepository;
import br.com.concursoti.studying.entities.StudySession;
import br.com.concursoti.studying.repositories.StudySessionRepository;
import java.time.LocalDate;
import java.util.*;
import org.springframework.data.domain.Sort;
import org.springframework.transaction.annotation.Transactional;

@org.springframework.stereotype.Service
public class StudyingService {

  private final DisciplineRepository disciplines;
  private final TopicRepository topics;
  private final StudySessionRepository sessions;
  private final PetService pet;

  public StudyingService(
    DisciplineRepository disciplines,
    TopicRepository topics,
    StudySessionRepository sessions,
    PetService pet
  ) {
    this.disciplines = disciplines;
    this.topics = topics;
    this.sessions = sessions;
    this.pet = pet;
  }

  private LocalDate dateOrToday(LocalDate date) {
    return date == null ? LocalDate.now() : date;
  }

  private Discipline discipline(Long id) {
    if (id == null) throw new IllegalArgumentException(
      "Informe uma disciplina."
    );
    return disciplines.findById(id).orElseThrow();
  }

  public record SessionInput(
    Long disciplineId,
    Long topicId,
    Long durationSeconds,
    LocalDate studyDate,
    StudySession.Kind kind
  ) {}

  public List<StudySession> sessions() {
    return sessions.findAll(
      Sort.by(Sort.Direction.DESC, "studyDate", "createdAt")
    );
  }

  public record SplitSessionInput(
    Long disciplineId,
    List<Long> topicIds,
    Long durationSeconds,
    LocalDate studyDate
  ) {}

  @Transactional
  public StudySession addSession(SessionInput request) {
    return recordTime(
      request.disciplineId(),
      request.topicId() == null ? List.of() : List.of(request.topicId()),
      request.durationSeconds(),
      request.studyDate(),
      request.kind() == null ? StudySession.Kind.THEORY : request.kind()
    ).getFirst();
  }

  @Transactional
  public List<StudySession> splitSession(SplitSessionInput request) {
    List<Long> ids = request.topicIds();
    if (
      ids == null ||
      ids.size() < 2 ||
      ids.stream().anyMatch(Objects::isNull) ||
      new HashSet<>(ids).size() != ids.size()
    ) throw new IllegalArgumentException(
      "Selecione pelo menos dois assuntos diferentes."
    );
    return recordTime(
      request.disciplineId(),
      ids,
      request.durationSeconds(),
      request.studyDate(),
      StudySession.Kind.THEORY
    );
  }

  private List<StudySession> recordTime(
    Long disciplineId,
    List<Long> ids,
    Long seconds,
    LocalDate date,
    StudySession.Kind kind
  ) {
    if (
      seconds == null || seconds <= 0 || seconds > 86400
    ) throw new IllegalArgumentException(
      "A sessão deve durar entre 1 segundo e 24 horas."
    );
    if (seconds < ids.size()) throw new IllegalArgumentException(
      "Reserve pelo menos um segundo por assunto."
    );
    if (
      kind == StudySession.Kind.QUESTIONS && ids.isEmpty()
    ) throw new IllegalArgumentException(
      "Selecione um assunto para o treino de questões."
    );

    Discipline subject = discipline(disciplineId);
    Map<Long, Topic> selected = new HashMap<>();
    if (!ids.isEmpty()) {
      for (Topic topic : topics.findAllById(ids)) {
        if (
          !topic.discipline.id.equals(subject.id)
        ) throw new IllegalArgumentException(
          "O assunto não pertence à disciplina."
        );
        selected.put(topic.id, topic);
      }
      if (selected.size() != ids.size()) throw new IllegalArgumentException(
        "Um dos assuntos selecionados não está disponível."
      );
    }

    int count = Math.max(1, ids.size());
    LocalDate studyDate = dateOrToday(date);
    List<StudySession> entries = new ArrayList<>();
    for (int i = 0; i < count; i++) {
      StudySession entry = new StudySession();
      entry.discipline = subject;
      entry.topic = ids.isEmpty() ? null : selected.get(ids.get(i));
      entry.kind = kind;
      entry.studyDate = studyDate;
      entry.durationSeconds = seconds / count + (i < seconds % count ? 1 : 0);
      entries.add(entry);
    }
    List<StudySession> saved = sessions.saveAll(entries);
    pet.awardExperience((int) Math.min(120, seconds / 60));
    return saved;
  }

  public void deleteSession(Long id) {
    sessions.delete(sessions.findById(id).orElseThrow());
  }
}
