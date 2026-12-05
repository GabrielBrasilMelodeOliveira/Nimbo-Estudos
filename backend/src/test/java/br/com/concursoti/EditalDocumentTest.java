package br.com.concursoti;

import static org.junit.jupiter.api.Assertions.*;

import br.com.concursoti.curriculum.services.EditalDocument;
import br.com.concursoti.curriculum.services.EditalService;
import java.io.ByteArrayOutputStream;
import java.util.List;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.junit.jupiter.api.Test;

class EditalDocumentTest {

  @Test
  void largeWordFileKeepsEveryDisciplineAndTopicPastFormerCharacterLimits() throws Exception {
    try (
      var document = new XWPFDocument();
      var output = new ByteArrayOutputStream()
    ) {
      var random = new java.util.Random(5171);
      String lastTopic = null;
      for (int discipline = 1; discipline <= 80; discipline++) {
        document
          .createParagraph()
          .createRun()
          .setText("Disciplina: Matéria " + discipline);
        for (int topic = 1; topic <= 60; topic++) {
          var text = new StringBuilder("Assunto " + topic + " ");
          while (text.length() < 180)
            text.append((char) ('a' + random.nextInt(26)));
          lastTopic = text.toString();
          document.createParagraph().createRun().setText(lastTopic);
        }
      }
      document.write(output);
      var extracted = EditalDocument.readDocx(output.toByteArray());
      assertTrue(extracted.length() > 750000);
      var preview = EditalService.parse(extracted);
      assertEquals(80, preview.groups().size());
      assertEquals(
        4800,
        preview
          .groups()
          .stream()
          .mapToInt(group -> group.topics().size())
          .sum()
      );
      assertEquals("Matéria 80", preview.groups().getLast().discipline());
      assertEquals(lastTopic, preview.groups().getLast().topics().getLast());
      assertTrue(preview.warnings().isEmpty());
    }
  }

  @Test
  void downloadableWordTemplateCanBeImportedWithoutInstructionsBecomingTopics() {
    var preview = EditalService.parse(
      EditalDocument.readDocx(EditalDocument.template())
    );
    assertEquals(
      List.of(
        new EditalService.Group(
          "Língua Portuguesa",
          List.of("Interpretação de textos", "Ortografia e acentuação")
        ),
        new EditalService.Group(
          "Banco de Dados",
          List.of("SQL", "Modelagem de dados", "Normalização")
        )
      ),
      preview.groups()
    );
    assertTrue(preview.warnings().isEmpty());
  }

  @Test
  void wordHeadingsSupportSubjectsOutsideTheKnownCatalog() throws Exception {
    try (
      var document = new XWPFDocument();
      var output = new ByteArrayOutputStream()
    ) {
      var title = document.createParagraph();
      title.setStyle("Heading1");
      title.createRun().setText("CONTEÚDO PROGRAMÁTICO");
      var heading = document.createParagraph();
      heading.setStyle("Heading1");
      heading.createRun().setText("Astronomia observacional");
      document.createParagraph().createRun().setText("Mapas celestes");
      var nextHeading = document.createParagraph();
      nextHeading.setStyle("Título1");
      nextHeading.createRun().setText("Eletrônica aplicada");
      document.createParagraph().createRun().setText("Circuitos");
      document.write(output);
      var preview = EditalService.parse(
        EditalDocument.readDocx(output.toByteArray())
      );
      assertEquals(2, preview.groups().size());
      assertEquals(
        new EditalService.Group(
          "Astronomia observacional",
          List.of("Mapas celestes")
        ),
        preview.groups().get(0)
      );
      assertEquals(
        new EditalService.Group("Eletrônica aplicada", List.of("Circuitos")),
        preview.groups().get(1)
      );
    }
  }

  @Test
  void labeledWordTablePreservesParagraphsAndContinuesBlankDisciplineCells() throws Exception {
    try (
      var document = new XWPFDocument();
      var output = new ByteArrayOutputStream()
    ) {
      var table = document.createTable(4, 2);
      table.getRow(0).getCell(0).setText("Disciplina");
      table.getRow(0).getCell(1).setText("Assuntos");
      table.getRow(1).getCell(0).setText("Banco de Dados");
      table.getRow(1).getCell(1).setText("SQL");
      table
        .getRow(1)
        .getCell(1)
        .addParagraph()
        .createRun()
        .setText("Normalização");
      table.getRow(2).getCell(1).setText("Transações");
      table.getRow(3).getCell(0).setText("Redes");
      table.getRow(3).getCell(1).setText("IP");
      document.write(output);
      var preview = EditalService.parse(
        EditalDocument.readDocx(output.toByteArray())
      );
      assertEquals(
        List.of(
          new EditalService.Group(
            "Banco de Dados",
            List.of("SQL", "Normalização", "Transações")
          ),
          new EditalService.Group("Redes", List.of("IP"))
        ),
        preview.groups()
      );
    }
  }
}
