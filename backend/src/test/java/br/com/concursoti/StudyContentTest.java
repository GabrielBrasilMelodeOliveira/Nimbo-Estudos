package br.com.concursoti;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import br.com.concursoti.assets.services.AssetService;
import br.com.concursoti.curriculum.entities.Topic;
import br.com.concursoti.curriculum.repositories.TopicRepository;
import br.com.concursoti.errornotes.entities.ErrorNote;
import br.com.concursoti.errornotes.repositories.ErrorNoteRepository;
import br.com.concursoti.errornotes.services.ErrornotesService;
import br.com.concursoti.materials.entities.Material;
import br.com.concursoti.materials.repositories.MaterialRepository;
import br.com.concursoti.materials.services.MaterialsService;
import java.util.Optional;
import org.junit.jupiter.api.Test;

class StudyContentTest {
  @Test
  void acceptsScreenshotsWithoutTextButRejectsEmptyNotes() {
    var topics = mock(TopicRepository.class);
    when(topics.findById(1L)).thenReturn(Optional.of(new Topic()));
    var notes = mock(ErrorNoteRepository.class);
    when(notes.save(any(ErrorNote.class))).thenAnswer(call -> call.getArgument(0));
    var assets = mock(AssetService.class);
    var service = new ErrornotesService(topics, notes, assets);
    var note = service.addError(new ErrornotesService.ErrorInput(
      1L, "", "", null, false, "front", "back"
    ));
    verify(assets).ensureImage("front");
    verify(assets).ensureImage("back");
    assertEquals("front", note.questionImageId);
    assertEquals("back", note.answerImageId);
    assertEquals("", note.correctAnswer);
    assertTrue(note.flashcardEnabled);
    assertEquals("only", service.addError(new ErrornotesService.ErrorInput(
      1L, "", "", "", false, null, "only"
    )).answerImageId);
    assertThrows(IllegalArgumentException.class, () ->
      service.addError(new ErrornotesService.ErrorInput(
        1L, "", "", "", false, null, null
      )));
  }

  @Test
  void storesPlainTextAndPageLinksSeparately() {
    var materials = mock(MaterialRepository.class);
    when(materials.save(any(Material.class))).thenAnswer(call -> call.getArgument(0));
    var service = new MaterialsService(null, materials, null, null, null);
    String text = "Primeira linha\n" + "a".repeat(500);
    var note = service.addMaterial(new MaterialsService.MaterialInput(
      "Resumo", "", Material.Type.OTHER, null, "", text, null, null
    ));
    assertEquals(text, note.textContent);
    String url = "https://example.org/aula.html";
    assertEquals(url, service.addMaterial(new MaterialsService.MaterialInput(
      "Aula", url, Material.Type.OTHER, null, "", null, null, null
    )).url);
    assertThrows(IllegalArgumentException.class, () ->
      service.addMaterial(new MaterialsService.MaterialInput(
        "Vazio", "", Material.Type.OTHER, null, "", " ", null, null
      )));
  }
}
