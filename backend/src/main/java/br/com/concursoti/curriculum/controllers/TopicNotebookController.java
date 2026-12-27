package br.com.concursoti.curriculum.controllers;

import br.com.concursoti.curriculum.entities.TopicNotebook;
import br.com.concursoti.curriculum.repositories.TopicNotebookRepository;
import br.com.concursoti.curriculum.repositories.TopicRepository;
import jakarta.transaction.Transactional;
import java.util.Objects;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/topics/{id}/notebook")
public class TopicNotebookController {

  private final TopicRepository topics;
  private final TopicNotebookRepository notebooks;

  public TopicNotebookController(
    TopicRepository topics,
    TopicNotebookRepository notebooks
  ) {
    this.topics = topics;
    this.notebooks = notebooks;
  }

  public record Note(String content, Long revision) {}

  @GetMapping
  public Note read(@PathVariable Long id) {
    if (!topics.existsById(id)) throw new java.util.NoSuchElementException();
    return notebooks
      .findById(id)
      .map(n -> new Note(n.content, n.revision))
      .orElse(new Note("", null));
  }

  @PutMapping
  @Transactional
  public Note save(@PathVariable Long id, @RequestBody Note input) {
    if (
      input.content() == null || input.content().length() > 100000
    ) throw new IllegalArgumentException(
      "A anotação deve ter até 100.000 caracteres."
    );
    // Lock the topic so simultaneous first saves also respect the revision.
    var topic = topics.findLockedById(id).orElseThrow();
    var note = notebooks.findById(id).orElseGet(TopicNotebook::new);
    if (
      !Objects.equals(note.revision, input.revision())
    ) throw new ResponseStatusException(
      HttpStatus.CONFLICT,
      "As anotações foram alteradas em outra janela."
    );
    note.topic = topic;
    note.content = input.content();
    var saved = notebooks.saveAndFlush(note);
    return new Note(saved.content, saved.revision);
  }
}
