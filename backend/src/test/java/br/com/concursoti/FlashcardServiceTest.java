package br.com.concursoti;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import br.com.concursoti.curriculum.entities.Discipline;
import br.com.concursoti.curriculum.entities.Topic;
import br.com.concursoti.errornotes.entities.ErrorNote;
import br.com.concursoti.errornotes.repositories.ErrorNoteRepository;
import br.com.concursoti.errornotes.services.FlashcardService;
import br.com.concursoti.flashcards.services.FlashcardSchedulingService;
import br.com.concursoti.flashcards.services.ManualFlashcardService;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.github.openspacedrepetition.Card;
import io.github.openspacedrepetition.Rating;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

class FlashcardServiceTest {

  ErrorNoteRepository repository;
  FlashcardService service;
  ErrorNote errorNote;

  @BeforeEach
  void prepare() {
    repository = mock(ErrorNoteRepository.class);
    service = new FlashcardService(
      repository,
      new FlashcardSchedulingService(new ObjectMapper()),
      mock(ManualFlashcardService.class)
    );
    errorNote = new ErrorNote();
    errorNote.id = 42L;
    errorNote.flashcardEnabled = true;
    errorNote.topic = new Topic(
      new Discipline("Java", "#123456", 0),
      "Transações"
    );
    errorNote.source = "Questão 42";
    errorNote.trap = "Quando ocorre rollback?";
    errorNote.correctAnswer = "Conforme as regras da transação.";
    when(repository.findLockedById(42L)).thenReturn(Optional.of(errorNote));
  }

  @Test
  void learningStepsAndPreviewsMatchTheSavedSchedule() {
    when(repository.findAll()).thenReturn(List.of(errorNote));
    var fresh = service.list().getFirst();
    assertEquals("NEW", fresh.stage());
    var start = fresh.previewAt();
    assertEquals(start.plusSeconds(60), fresh.nextReviews().get("AGAIN"));
    assertEquals(start.plusSeconds(330), fresh.nextReviews().get("HARD"));
    assertEquals(start.plusSeconds(600), fresh.nextReviews().get("GOOD"));
    assertEquals(
      start.plus(Duration.ofDays(8)),
      fresh.nextReviews().get("EASY")
    );
    var learning = service.review(
      42L,
      new FlashcardService.ReviewInput(Rating.GOOD, 0L)
    );
    assertEquals("LEARNING", learning.stage());
    assertEquals(learning.due(), learning.previewAt());
    assertEquals(
      learning.due().plusSeconds(600),
      learning.nextReviews().get("HARD")
    );
    var restored = Card.fromJson(errorNote.flashcardState);
    assertEquals(
      Duration.ofMinutes(10),
      Duration.between(restored.getLastReview(), learning.due())
    );
    var scheduler = new FlashcardSchedulingService(new ObjectMapper());
    restored.setDue(Instant.now().minusSeconds(2));
    errorNote.flashcardState = restored.toJson();
    var preview = scheduler.nextReviews(restored, Instant.now());
    var review = service.review(
      42L,
      new FlashcardService.ReviewInput(Rating.GOOD, 1L)
    );
    assertEquals("REVIEW", review.stage());
    assertTrue(
      Duration.between(preview.get("GOOD"), review.due())
        .abs()
        .compareTo(Duration.ofSeconds(5)) < 0
    );
    assertEquals(
      review.due().plusSeconds(600),
      review.nextReviews().get("AGAIN")
    );
  }

  @Test
  void existingErrorsBecomeDueCardsWithoutChangingTheNotes() {
    when(repository.findAll()).thenReturn(List.of(errorNote));
    var card = service.list().getFirst();
    assertEquals(errorNote.trap, card.question());
    assertEquals(errorNote.correctAnswer, card.answer());
    assertFalse(card.due().isAfter(Instant.now()));
    assertEquals(4, card.nextReviews().size());
    assertNull(errorNote.flashcardState);
    verify(repository, never()).save(any());
  }

  @Test
  void recordsFsrsScheduleAndHistoryAndRejectsRepeatedSubmission() {
    service.review(42L, new FlashcardService.ReviewInput(Rating.GOOD, 0L));
    Card saved = Card.fromJson(errorNote.flashcardState);
    assertEquals(saved.getLastReview().plusSeconds(600), saved.getDue());
    assertEquals(2.3065, saved.getStability(), 1e-6);
    assertEquals(1, errorNote.flashcardRevision);
    assertTrue(errorNote.flashcardHistory.contains("rating"));
    assertThrows(ResponseStatusException.class, () ->
      service.review(42L, new FlashcardService.ReviewInput(Rating.GOOD, 0L))
    );
    verify(repository, times(1)).save(errorNote);
  }

  @Test
  void eachRatingMatchesPreviewForNewCards() {
    when(repository.findAll()).thenReturn(List.of(errorNote));
    for (Rating rating : Rating.values()) {
      var fresh = service.list().getFirst();
      var reviewed = service.review(
        42L,
        new FlashcardService.ReviewInput(rating, fresh.revision())
      );
      var last = Card.fromJson(errorNote.flashcardState).getLastReview();
      assertEquals(
        Duration.between(
          fresh.previewAt(),
          fresh.nextReviews().get(rating.name())
        ),
        Duration.between(last, reviewed.due())
      );
      service.undo(42L, new FlashcardService.UndoInput(reviewed.revision()));
    }
  }

  @Test
  void preventsEarlyReviewAfterReload() {
    service.review(42L, new FlashcardService.ReviewInput(Rating.EASY, 0L));
    var restoredService = new FlashcardService(
      repository,
      new FlashcardSchedulingService(new ObjectMapper()),
      mock(ManualFlashcardService.class)
    );
    assertThrows(IllegalArgumentException.class, () ->
      restoredService.review(
        42L,
        new FlashcardService.ReviewInput(Rating.AGAIN, 1L)
      )
    );
    assertEquals(1, errorNote.flashcardRevision);
  }

  @Test
  void newNotesBecomeCardsAndUnlinkingPreservesSchedule() {
    assertTrue(new ErrorNote().flashcardEnabled);
    service.review(42L, new FlashcardService.ReviewInput(Rating.GOOD, 0L));
    String savedState = errorNote.flashcardState;
    String savedHistory = errorNote.flashcardHistory;
    when(repository.findAll()).thenReturn(List.of(errorNote));
    service.setLinked(42L, new FlashcardService.LinkInput(false));
    assertTrue(service.list().isEmpty());
    assertThrows(ResponseStatusException.class, () ->
      service.review(
        42L,
        new FlashcardService.ReviewInput(
          Rating.GOOD,
          errorNote.flashcardRevision
        )
      )
    );
    service.setLinked(42L, new FlashcardService.LinkInput(true));
    assertEquals(1, service.list().size());
    assertEquals(savedState, errorNote.flashcardState);
    assertEquals(savedHistory, errorNote.flashcardHistory);
    long revision = errorNote.flashcardRevision;
    service.setLinked(42L, new FlashcardService.LinkInput(true));
    assertEquals(revision, errorNote.flashcardRevision);
  }

  @Test
  void undoRestoresNewCardAndRejectsSecondUndo() {
    service.review(42L, new FlashcardService.ReviewInput(Rating.GOOD, 0L));
    assertNotNull(errorNote.flashcardUndoState);
    var restored = service.undo(42L, new FlashcardService.UndoInput(1L));
    assertNull(errorNote.flashcardState);
    assertNull(errorNote.flashcardHistory);
    assertNull(errorNote.flashcardUndoState);
    assertEquals(2, restored.revision());
    assertFalse(restored.due().isAfter(Instant.now()));
    assertThrows(ResponseStatusException.class, () ->
      service.undo(42L, new FlashcardService.UndoInput(2L))
    );
  }

  @Test
  void undoRestoresExactFsrsStateAndHistoryAfterAnotherReview() {
    errorNote.flashcardState = Card.builder()
      .cardId(42)
      .due(Instant.now().minusSeconds(300))
      .build()
      .toJson();
    errorNote.flashcardHistory = "[]";
    String previousState = errorNote.flashcardState;
    service.review(42L, new FlashcardService.ReviewInput(Rating.EASY, 0L));
    assertThrows(ResponseStatusException.class, () ->
      service.undo(42L, new FlashcardService.UndoInput(0L))
    );
    service.undo(42L, new FlashcardService.UndoInput(1L));
    assertEquals(previousState, errorNote.flashcardState);
    assertEquals("[]", errorNote.flashcardHistory);
    service.review(42L, new FlashcardService.ReviewInput(Rating.HARD, 2L));
    service.setLinked(42L, new FlashcardService.LinkInput(false));
    assertNull(errorNote.flashcardUndoState);
    assertThrows(ResponseStatusException.class, () ->
      service.undo(
        42L,
        new FlashcardService.UndoInput(errorNote.flashcardRevision)
      )
    );
  }
}
