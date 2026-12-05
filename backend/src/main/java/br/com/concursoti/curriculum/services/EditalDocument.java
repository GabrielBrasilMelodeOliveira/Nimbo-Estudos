package br.com.concursoti.curriculum.services;

import java.io.*;
import java.util.List;
import org.apache.poi.xwpf.usermodel.*;

/** DOCX handling specific to syllabus imports; material editing keeps its original reader. */
public final class EditalDocument {

  private EditalDocument() {}

  public static String readDocx(byte[] bytes) {
    try (
      XWPFDocument document = new XWPFDocument(new ByteArrayInputStream(bytes))
    ) {
      StringBuilder text = new StringBuilder();
      for (IBodyElement element : document.getBodyElements()) {
        if (element instanceof XWPFParagraph paragraph) {
          String value = paragraph.getText().trim();
          String style = paragraph.getStyle();
          XWPFStyle definition =
            style == null || document.getStyles() == null
              ? null
              : document.getStyles().getStyle(style);
          boolean heading =
            List.of("heading1", "heading 1", "titulo1", "titulo 1").contains(
              EditalParser.canonical(style)
            ) ||
            (definition != null &&
              List.of("heading 1", "titulo 1").contains(
                EditalParser.canonical(definition.getName())
              ));
          if (
            heading &&
            !value.matches("(?iu)^Disciplina\\s*:.*") &&
            !isSectionTitle(value)
          ) text.append("Disciplina: ");
          text.append(value).append('\n');
        } else if (element instanceof XWPFTable table) {
          appendTable(text, table);
        }
        if (text.length() > 250000) throw new IllegalArgumentException(
          "O Word excede 250 mil caracteres. Separe o conteúdo programático em arquivos menores."
        );
      }
      return text.toString();
    } catch (IOException | org.apache.poi.ooxml.POIXMLException exception) {
      throw new IllegalArgumentException(
        "Não foi possível abrir o Word. Salve como Documento do Word (.docx) e envie novamente."
      );
    }
  }

  private static boolean isSectionTitle(String text) {
    String title = EditalParser.canonical(text);
    return (
      title.contains("conteudo programatico") ||
      title.contains("conteudos programaticos") ||
      title.equals("conhecimentos basicos") ||
      title.equals("conhecimentos especificos")
    );
  }

  private static void appendTable(StringBuilder text, XWPFTable table) {
    if (table.getRows().isEmpty()) return;
    List<XWPFTableCell> header = table.getRow(0).getTableCells();
    boolean syllabusTable =
      header.size() == 2 &&
      EditalParser.canonical(header.get(0).getText()).equals("disciplina") &&
      List.of("assunto", "assuntos").contains(
        EditalParser.canonical(header.get(1).getText())
      );
    for (
      int index = syllabusTable ? 1 : 0;
      index < table.getRows().size();
      index++
    ) {
      List<XWPFTableCell> cells = table.getRow(index).getTableCells();
      if (syllabusTable && cells.size() == 2) {
        String discipline = cells.get(0).getText().trim();
        if (!discipline.isBlank()) text
          .append("Disciplina: ")
          .append(discipline)
          .append('\n');
        appendCell(text, cells.get(1));
      } else {
        for (XWPFTableCell cell : cells) appendCell(text, cell);
      }
    }
  }

  private static void appendCell(StringBuilder text, XWPFTableCell cell) {
    // getText() joins cell paragraphs without a separator, merging distinct topics.
    for (IBodyElement element : cell.getBodyElements()) {
      if (element instanceof XWPFParagraph paragraph) {
        text.append(paragraph.getText()).append('\n');
      } else if (element instanceof XWPFTable nested) {
        appendTable(text, nested);
      }
    }
  }

  public static byte[] template() {
    try (
      XWPFDocument document = new XWPFDocument();
      ByteArrayOutputStream output = new ByteArrayOutputStream()
    ) {
      for (String line : List.of(
        "CONTEÚDO PROGRAMÁTICO",
        "",
        "Disciplina: Língua Portuguesa",
        "Interpretação de textos",
        "Ortografia e acentuação",
        "",
        "Disciplina: Banco de Dados",
        "SQL",
        "Modelagem de dados",
        "Normalização"
      )) {
        XWPFParagraph paragraph = document.createParagraph();
        paragraph.setSpacingAfter(120);
        XWPFRun run = paragraph.createRun();
        run.setFontFamily("Calibri");
        run.setFontSize(12);
        run.setBold(
          line.startsWith("Disciplina:") || line.equals("CONTEÚDO PROGRAMÁTICO")
        );
        run.setText(line);
      }
      document.write(output);
      return output.toByteArray();
    } catch (IOException exception) {
      throw new IllegalStateException("Não foi possível gerar o modelo Word.");
    }
  }
}
