package br.com.concursoti;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import br.com.concursoti.assets.services.AssetService;
import br.com.concursoti.curriculum.entities.Discipline;
import br.com.concursoti.curriculum.entities.Topic;
import br.com.concursoti.curriculum.repositories.DisciplineRepository;
import br.com.concursoti.curriculum.repositories.EditalImportRepository;
import br.com.concursoti.curriculum.repositories.TopicRepository;
import br.com.concursoti.curriculum.services.EditalService;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class EditalAppendTest {

  @Test
  void pdfPreviewReadsAllPagesAndTopicsFromOneFile() throws Exception {
    try (
      var document = new org.apache.pdfbox.pdmodel.PDDocument();
      var output = new java.io.ByteArrayOutputStream()
    ) {
      var font = new org.apache.pdfbox.pdmodel.font.PDType1Font(
        org.apache.pdfbox.pdmodel.font.Standard14Fonts.FontName.HELVETICA
      );
      for (int pageNumber = 1; pageNumber <= 351; pageNumber++) {
        var page = new org.apache.pdfbox.pdmodel.PDPage();
        document.addPage(page);
        try (
          var content = new org.apache.pdfbox.pdmodel.PDPageContentStream(
            document,
            page
          )
        ) {
          content.beginText();
          content.setFont(font, 12);
          content.newLineAtOffset(40, 700);
          if (pageNumber == 1) {
            content.showText("Disciplina: Redes");
            content.newLineAtOffset(0, -20);
          }
          content.showText("Assunto pagina " + pageNumber);
          content.endText();
        }
      }
      document.save(output);
      var asset = new br.com.concursoti.assets.entities.StoredAsset();
      asset.originalName = "edital-completo.pdf";
      when(assets.type("complete")).thenReturn("application/pdf");
      when(assets.bytes("complete")).thenReturn(output.toByteArray());
      when(assets.get("complete")).thenReturn(asset);
      var preview = service.preview("complete");
      assertEquals("edital-completo.pdf", preview.fileName());
      assertEquals(351, preview.groups().getFirst().topics().size());
      assertEquals(
        "Assunto pagina 351",
        preview.groups().getFirst().topics().getLast()
      );
    }
  }

  private final AssetService assets = mock(AssetService.class);
  private final DisciplineRepository disciplines = mock(
    DisciplineRepository.class
  );
  private final TopicRepository topics = mock(TopicRepository.class);
  private final EditalImportRepository imports = mock(
    EditalImportRepository.class
  );
  private final EditalService service = new EditalService(
    assets,
    disciplines,
    topics,
    imports
  );
  private final List<Discipline> savedDisciplines = new ArrayList<>();
  private final List<Topic> savedTopics = new ArrayList<>();

  @BeforeEach
  void repositories() {
    when(disciplines.findAll()).thenReturn(savedDisciplines);
    when(topics.findAll()).thenReturn(savedTopics);
    when(disciplines.save(any())).thenAnswer(invocation -> {
      Discipline discipline = invocation.getArgument(0);
      discipline.id = (long) savedDisciplines.size() + 1;
      savedDisciplines.add(discipline);
      return discipline;
    });
    when(topics.save(any())).thenAnswer(invocation -> {
      Topic topic = invocation.getArgument(0);
      topic.id = (long) savedTopics.size() + 1;
      savedTopics.add(topic);
      return topic;
    });
  }

  @Test
  void appendingReusesExistingContentAndPreservesProgressWithoutAnAsset() {
    var discipline = new Discipline("Programação", "#123456", 7);
    discipline.id = 1L;
    savedDisciplines.add(discipline);
    var studied = new Topic(discipline, "SQL");
    studied.status = Topic.Status.COMPLETED;
    studied.mastery = Topic.Mastery.STRONG;
    studied.theoryDone = true;
    studied.theoryCompletedAt = LocalDate.of(2026, 11, 20);
    savedTopics.add(studied);
    var request = new EditalService.AppendRequest(
      List.of(
        new EditalService.Group(
          " programacao ",
          List.of("sql", "C++", "C#", "C++")
        ),
        new EditalService.Group("Astronomia", List.of("Órbitas")),
        new EditalService.Group("ASTRONOMIA", List.of("orbitas"))
      )
    );
    assertEquals(
      new EditalService.AppendResult(1, 3, 3),
      service.appendReviewed(request)
    );
    assertEquals(2, savedDisciplines.size());
    assertEquals(8, savedDisciplines.get(1).position);
    assertEquals("Programação", discipline.name);
    assertEquals("#123456", discipline.color);
    assertEquals(Topic.Status.COMPLETED, studied.status);
    assertEquals(Topic.Mastery.STRONG, studied.mastery);
    assertTrue(studied.theoryDone);
    assertEquals(LocalDate.of(2026, 11, 20), studied.theoryCompletedAt);
    assertEquals(
      new EditalService.AppendResult(0, 0, 6),
      service.appendReviewed(request)
    );
    verify(topics, never()).save(studied);
    verifyNoInteractions(assets, imports);
  }

  @Test
  void allowsCreatingAnEmptyDisciplineToAddTopicsLater() {
    var result = service.appendReviewed(
      new EditalService.AppendRequest(
        List.of(new EditalService.Group("Física", List.of()))
      )
    );
    assertEquals(new EditalService.AppendResult(1, 0, 0), result);
    assertEquals("Física", savedDisciplines.getFirst().name);
  }

  @Test
  void invalidLastGroupDoesNotSaveTheEarlierValidGroups() {
    var request = new EditalService.AppendRequest(
      List.of(
        new EditalService.Group("Válida", List.of("SQL")),
        new EditalService.Group(" ", List.of("Assunto"))
      )
    );
    assertThrows(IllegalArgumentException.class, () ->
      service.appendReviewed(request)
    );
    verify(disciplines, never()).save(any());
    verify(topics, never()).save(any());
  }

  @Test
  void invalidLongTopicIsRejectedBeforeAnyWrite() {
    assertThrows(IllegalArgumentException.class, () ->
      service.appendReviewed(
        new EditalService.AppendRequest(
          List.of(new EditalService.Group("Dados", List.of("x".repeat(201))))
        )
      )
    );
    verify(disciplines, never()).save(any());
    verify(topics, never()).save(any());
  }

  @Test
  void savesAnEntireLargeSyllabusInOneRequestAndSkipsDuplicatesOnRetry() {
    var groups = new ArrayList<EditalService.Group>();
    for (int discipline = 1; discipline <= 80; discipline++) {
      var titles = java.util.stream.IntStream.rangeClosed(
        1,
        discipline == 1 ? 400 : 10
      )
        .mapToObj(number -> "Assunto " + number)
        .toList();
      groups.add(new EditalService.Group("Matéria " + discipline, titles));
    }
    var request = new EditalService.AppendRequest(groups);
    assertEquals(
      new EditalService.AppendResult(80, 1190, 0),
      service.appendReviewed(request)
    );
    assertEquals(80, savedDisciplines.size());
    assertEquals(1190, savedTopics.size());
    assertEquals("Matéria 80", savedTopics.getLast().discipline.name);
    assertEquals("Assunto 10", savedTopics.getLast().title);
    assertEquals(
      new EditalService.AppendResult(0, 0, 1190),
      service.appendReviewed(request)
    );
  }
}
