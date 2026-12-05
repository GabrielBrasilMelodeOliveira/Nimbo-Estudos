package br.com.concursoti;

import static org.junit.jupiter.api.Assertions.*;

import br.com.concursoti.curriculum.services.EditalService;
import org.junit.jupiter.api.Test;

class EditalParsingTest {

  @Test
  void explicitBlocksPreserveShortTopicsAndMergeRepeatedDisciplines() {
    var preview = EditalService.parse(
      "CONTEÚDO PROGRAMÁTICO\r\nDisciplina: Técnicas novas\r\nAssuntos:\r\n1. SQL\r\n• IP\r\n- C++\r\nC#\r\nDisciplina: TECNICAS NOVAS\r\nTransações\r\nDisciplina: Física\r\n"
    );
    assertEquals(2, preview.groups().size());
    assertEquals(
      java.util.List.of("SQL", "IP", "C++", "C#", "Transações"),
      preview.groups().get(0).topics()
    );
    assertEquals("Física", preview.groups().get(1).discipline());
    assertTrue(preview.groups().get(1).topics().isEmpty());
    assertTrue(preview.warnings().isEmpty());
  }

  @Test
  void parserKeepsLongTopicsForCorrectionAndDoesNotTruncateThePreview() {
    var preview = EditalService.parse(
      "Disciplina: Dados\nSQL\n" + "a".repeat(201)
    );
    assertEquals(
      java.util.List.of("SQL", "a".repeat(201)),
      preview.groups().getFirst().topics()
    );
    assertTrue(
      preview
        .warnings()
        .stream()
        .anyMatch(warning -> warning.contains("200 caracteres"))
    );
    String large =
      "Disciplina: Dados\n" +
      java.util.stream.IntStream.rangeClosed(1, 351)
        .mapToObj(number -> "Assunto " + number)
        .collect(java.util.stream.Collectors.joining("\n"));
    var complete = EditalService.parse(large);
    assertEquals(351, complete.groups().getFirst().topics().size());
    assertEquals(
      "Assunto 351",
      complete.groups().getFirst().topics().getLast()
    );
    assertTrue(complete.warnings().isEmpty());
  }

  @Test
  void everyDisciplineIsKeptIncludingAnEmptyLastBlockAndInvalidNamesForCorrection() {
    String document = java.util.stream.IntStream.rangeClosed(1, 80)
      .mapToObj(
        number -> "Disciplina: Matéria " + number + "\nAssunto " + number
      )
      .collect(java.util.stream.Collectors.joining("\n"));
    var preview = EditalService.parse(
      document + "\nDisciplina: Última disciplina\n"
    );
    assertEquals(81, preview.groups().size());
    assertEquals("Assunto 80", preview.groups().get(79).topics().getFirst());
    assertEquals("Última disciplina", preview.groups().getLast().discipline());
    assertTrue(preview.warnings().isEmpty());
    String longName = "Nome longo ".repeat(15);
    var invalid = EditalService.parse(
      "Disciplina: " + longName + "\nSQL\nDisciplina:\nIP"
    );
    assertEquals(2, invalid.groups().size());
    assertEquals(longName.trim(), invalid.groups().getFirst().discipline());
    assertEquals(java.util.List.of("IP"), invalid.groups().getLast().topics());
    assertEquals(2, invalid.warnings().size());
  }

  @Test
  void legacyExtractionKeepsAllTopicsAndEmptyRecognizedDisciplines() {
    String document =
      "CONTEÚDO PROGRAMÁTICO\nBANCO DE DADOS\n" +
      java.util.stream.IntStream.rangeClosed(1, 600)
        .mapToObj(number -> number + " Consulta SQL " + number)
        .collect(java.util.stream.Collectors.joining("\n"));
    var preview = EditalService.parse(document + "\nMATEMÁTICA\n");
    assertEquals(600, preview.groups().getFirst().topics().size());
    assertEquals(
      "Consulta SQL 600",
      preview.groups().getFirst().topics().getLast()
    );
    assertEquals("Matemática", preview.groups().getLast().discipline());
  }

  @Test
  void legacyCatalogAlsoPreservesShortTopics() {
    var preview = EditalService.parse(
      "CONTEÚDO PROGRAMÁTICO\nBANCO DE DADOS\n1 SQL\n2 IP\n3 C++\n4 C#"
    );
    assertEquals(
      java.util.List.of("SQL", "IP", "C++", "C#"),
      preview.groups().getFirst().topics()
    );
  }

  @Test
  void reconheceAssuntosComDisciplinaSemImportarInstrucoesAdministrativas() {
    String texto = """
    EDITAL Nº 01/2026
    Inscrições até 20/11/2026.
    CONTEÚDO PROGRAMÁTICO
    LÍNGUA PORTUGUESA
    1 Compreensão e interpretação de textos
    2 Ortografia e acentuação
    BANCO DE DADOS:
    1 SQL e consultas avançadas; 2 Normalização e modelos relacionais
    O candidato deverá comparecer ao local de prova no horário previsto
    """;
    var preview = EditalService.parse(texto);
    assertEquals(2, preview.groups().size());
    assertEquals("Língua Portuguesa", preview.groups().get(0).discipline());
    assertTrue(
      preview
        .groups()
        .get(0)
        .topics()
        .contains("Compreensão e interpretação de textos")
    );
    assertEquals("Banco de Dados", preview.groups().get(1).discipline());
    assertTrue(
      preview
        .groups()
        .get(1)
        .topics()
        .stream()
        .anyMatch(t -> t.contains("Normalização"))
    );
    assertFalse(
      preview
        .groups()
        .get(1)
        .topics()
        .stream()
        .anyMatch(t -> t.contains("candidato"))
    );
  }

  @Test
  void naoInventaDisciplinasQuandoConteudoEstaVazio() {
    var preview = EditalService.parse(
      "ANEXO I\nCRONOGRAMA DE INSCRIÇÕES\nO candidato deve preencher o formulário"
    );
    assertTrue(preview.groups().isEmpty());
    assertFalse(preview.warnings().isEmpty());
  }
}
