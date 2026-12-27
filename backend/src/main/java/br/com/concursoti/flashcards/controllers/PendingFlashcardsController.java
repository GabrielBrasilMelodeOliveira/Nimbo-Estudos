package br.com.concursoti.flashcards.controllers;

import br.com.concursoti.errornotes.repositories.ErrorNoteRepository;
import br.com.concursoti.flashcards.repositories.ManualFlashcardRepository;
import io.github.openspacedrepetition.Card;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import java.util.stream.Stream;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/flashcards/pending")
public class PendingFlashcardsController {

  private final ErrorNoteRepository notes;
  private final ManualFlashcardRepository manual;

  public PendingFlashcardsController(ErrorNoteRepository notes, ManualFlashcardRepository manual) {
    this.notes = notes;
    this.manual = manual;
  }

  public record Pending(int total, Map<Long, Integer> byTopic, Instant nextDue) {}

  @GetMapping
  @Transactional(readOnly = true)
  public Pending pending() {
    var now = Instant.now();
    var byTopic = new HashMap<Long, Integer>();
    Instant next = null;
    int total = 0;
    // Use the same stored FSRS due time as the deck, without simulating four reviews per card.
    var rows = Stream.concat(notes.findCardTimings().stream(), manual.findCardTimings().stream()).iterator();
    while (rows.hasNext()) {
      var row = rows.next();
      var state = row.getState();
      var due = state == null ? now : Card.fromJson(state).getDue();
      if (due.isAfter(now)) {
        if (next == null || due.isBefore(next)) next = due;
      } else {
        total++;
        if (row.getTopicId() != null) byTopic.merge(row.getTopicId(), 1, Integer::sum);
      }
    }
    return new Pending(total, byTopic, next);
  }
}
