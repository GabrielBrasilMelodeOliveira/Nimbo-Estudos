package br.com.concursoti;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import br.com.concursoti.companions.services.PetService;
import br.com.concursoti.curriculum.entities.*;
import br.com.concursoti.curriculum.repositories.*;
import br.com.concursoti.questions.repositories.QuestionRecordRepository;
import br.com.concursoti.questions.services.QuestionsService;
import br.com.concursoti.questions.services.QuestionsService.*;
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

  private final QuestionRecordRepository questions = mock(
    QuestionRecordRepository.class
  );
  private final QuestionsService answers = new QuestionsService(
    disciplines,
    topics,
    questions,
    sessions,
    pet
  );

  @Test
  void dividesQuestionTimeWithoutDividingScoresOrMultiplyingXp() {
    when(topics.findAllById(any())).thenReturn(
      List.of(topic(4, 1), topic(9, 1))
    );
    when(questions.save(any())).thenAnswer(call -> call.getArgument(0));
    var saved = answers.splitQuestions(
      new SplitQuestionsInput(
        1L,
        date,
        125L,
        List.of(
          new TopicResult(9L, 50, 48, " primeiro "),
          new TopicResult(4L, 3, 0, "")
        )
      )
    );
    assertEquals(9L, saved.getFirst().topic.id);
    assertEquals(48, saved.getFirst().correct);
    assertEquals("primeiro", saved.getFirst().notes);
    assertEquals(63L, saved.getFirst().focusDurationSeconds);
    assertEquals(62L, saved.getLast().focusDurationSeconds);
    assertEquals(0, saved.getLast().correct);
    assertEquals(3, saved.getLast().total);
    verify(sessions).save(
      argThat(
        s ->
          s.topic.id == 9 &&
          s.durationSeconds == 63 &&
          date.equals(s.studyDate) &&
          s.kind == StudySession.Kind.QUESTIONS
      )
    );
    verify(sessions).save(
      argThat(s -> s.topic.id == 4 && s.durationSeconds == 62)
    );
    verify(pet).awardExperience(122);
    verifyNoMoreInteractions(pet);
  }

  @Test
  void invalidQuestionGroupsDoNotWritePartialSessions() {
    var first = new TopicResult(9L, 4, 1, null);
    var second = new TopicResult(4L, 2, 0, null);
    when(topics.findAllById(any())).thenReturn(
      List.of(topic(9, 1), topic(4, 2))
    );
    for (var rows : List.of(
      List.of(first, first),
      List.of(first, second),
      List.of(first, new TopicResult(4L, 2, 3, null))
    )) {
      assertThrows(IllegalArgumentException.class, () ->
        answers.splitQuestions(new SplitQuestionsInput(1L, date, 60L, rows))
      );
    }
    assertThrows(IllegalArgumentException.class, () ->
      answers.splitQuestions(
        new SplitQuestionsInput(1L, date, 1L, List.of(first, second))
      )
    );
    verifyNoInteractions(sessions, questions, pet);
  }
}
