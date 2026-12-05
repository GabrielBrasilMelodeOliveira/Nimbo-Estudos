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
  void parserReportsOmittedLongTopicsAndLimitsInsteadOfSilentlyDiscardingThem() {
    var preview = EditalService.parse(
      "Disciplina: Dados\nSQL\n" + "a".repeat(201)
    );
    assertEquals(
      java.util.List.of("SQL"),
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
    var limited = EditalService.parse(large);
    assertEquals(350, limited.groups().getFirst().topics().size());
    assertTrue(
      limited
        .warnings()
        .stream()
        .anyMatch(warning -> warning.contains("350 assuntos"))
    );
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
