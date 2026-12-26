package br.com.concursoti;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import br.com.concursoti.companions.services.PetService;
import br.com.concursoti.curriculum.entities.*;
import br.com.concursoti.curriculum.repositories.*;
import br.com.concursoti.studying.entities.StudySession;
import br.com.concursoti.studying.repositories.StudySessionRepository;
import br.com.concursoti.studying.services.StudyingService;
import br.com.concursoti.studying.services.StudyingService.*;
import java.time.LocalDate;
import java.util.*;
import org.junit.jupiter.api.Test;

class StudyTimeTest {

  private final DisciplineRepository disciplines = mock(
    DisciplineRepository.class
  );
  private final TopicRepository topics = mock(TopicRepository.class);
  private final StudySessionRepository sessions = mock(
    StudySessionRepository.class
  );
  private final PetService pet = mock(PetService.class);
  private final StudyingService service = new StudyingService(
    disciplines,
    topics,
    sessions,
    pet
  );
  private final LocalDate date = LocalDate.of(2026, 1, 1);
  private final List<Long> ids = List.of(9L, 4L, 7L);

  private Topic topic(long id, long disciplineId) {
    Topic topic = new Topic();
    topic.id = id;
    topic.discipline = new Discipline();
    topic.discipline.id = disciplineId;
    return topic;
  }

  @Test
  void keepsExactTotalInSelectionOrderAndAwardsExperienceOnce() {
    var first = topic(9, 1);
    when(disciplines.findById(1L)).thenReturn(Optional.of(first.discipline));
    when(topics.findAllById(ids)).thenReturn(
      List.of(topic(4, 1), topic(7, 1), first)
    );
    when(sessions.saveAll(anyList())).thenAnswer(call -> call.getArgument(0));
    var result = service.splitSession(
      new SplitSessionInput(1L, ids, 125L, date)
    );
    assertEquals(
      ids,
      result
        .stream()
        .map(s -> s.topic.id)
        .toList()
    );
    assertEquals(
      List.of(42L, 42L, 41L),
      result
        .stream()
        .map(s -> s.durationSeconds)
        .toList()
    );
    assertTrue(
      result
        .stream()
        .allMatch(
          s -> s.kind == StudySession.Kind.THEORY && date.equals(s.studyDate)
        )
    );
    verify(pet).awardExperience(2);
    verifyNoMoreInteractions(pet);
  }

  @Test
  void rejectsInvalidSelectionsBeforeWriting() {
    var first = topic(9, 1);
    when(disciplines.findById(1L)).thenReturn(Optional.of(first.discipline));
    when(topics.findAllById(ids)).thenReturn(
      List.of(first, topic(4, 1), topic(7, 2)),
      List.of(first)
    );
    for (int i = 0; i < 2; i++) assertThrows(
      IllegalArgumentException.class,
      () -> service.splitSession(new SplitSessionInput(1L, ids, 60L, date))
    );
    assertThrows(IllegalArgumentException.class, () ->
      service.splitSession(
        new SplitSessionInput(1L, List.of(9L, 9L), 60L, date)
      )
    );
    assertThrows(IllegalArgumentException.class, () ->
      service.splitSession(new SplitSessionInput(1L, ids, 2L, date))
    );
    verifyNoInteractions(sessions, pet);
  }
}
