package br.com.concursoti.curriculum.services;

import br.com.concursoti.assets.services.AssetService;
import br.com.concursoti.curriculum.entities.Discipline;
import br.com.concursoti.curriculum.entities.EditalImport;
import br.com.concursoti.curriculum.entities.Topic;
import br.com.concursoti.curriculum.repositories.DisciplineRepository;
import br.com.concursoti.curriculum.repositories.EditalImportRepository;
import br.com.concursoti.curriculum.repositories.TopicRepository;
import java.io.*;
import java.util.*;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class EditalService {

  private final AssetService assets;
  private final DisciplineRepository disciplines;
  private final TopicRepository topics;
  private final EditalImportRepository imports;

  public EditalService(
    AssetService assets,
    DisciplineRepository disciplines,
    TopicRepository topics,
    EditalImportRepository imports
  ) {
    this.assets = assets;
    this.disciplines = disciplines;
    this.topics = topics;
    this.imports = imports;
  }

  public record Group(String discipline, List<String> topics) {}

  public record Preview(
    String fileName,
    int extractedLines,
    List<Group> groups,
    List<String> warnings
  ) {}

  public record ImportRequest(
    String assetId,
    String examName,
    List<Group> groups
  ) {}

  public static String canonical(String value) {
    return EditalParser.canonical(value);
  }

  public static Preview parse(String text) {
    return EditalParser.parse(text);
  }

  private String sourceText(String id) {
    String type = assets.type(id);
    if (type.contains("wordprocessingml")) return EditalDocument.readDocx(
      assets.bytes(id)
    );
    if (type.equals("application/pdf")) {
      try (PDDocument doc = Loader.loadPDF(assets.bytes(id))) {
        if (doc.getNumberOfPages() > 300) throw new IllegalArgumentException(
          "O PDF excede 300 páginas. Separe o anexo de conteúdo programático."
        );
        PDFTextStripper stripper = new PDFTextStripper();
        stripper.setSortByPosition(true);
        String text = stripper.getText(doc);
        if (text.length() > 750000) throw new IllegalArgumentException(
          "O PDF excede 750 mil caracteres. Separe o conteúdo programático em arquivos menores."
        );
        return text;
      } catch (IOException e) {
        throw new IllegalArgumentException(
          "Não consegui ler o texto do PDF. Confira se não está protegido."
        );
      }
    }
    throw new IllegalArgumentException("Envie o edital em PDF ou DOCX.");
  }

  public Preview preview(String assetId) {
    if (assetId == null) throw new IllegalArgumentException(
      "Envie um edital antes de visualizar."
    );
    String text = sourceText(assetId);
    Preview parsed = parse(text);
    List<String> warnings = new ArrayList<>(parsed.warnings());
    if (text.strip().isEmpty()) warnings.add(
      "Não encontrei texto suficiente. O PDF pode ser uma imagem escaneada. Use um arquivo com texto selecionável ou copie os assuntos manualmente."
    );
    return new Preview(
      assets.get(assetId).originalName,
      parsed.extractedLines(),
      parsed.groups(),
      warnings
    );
  }

  public record AppendRequest(List<Group> groups) {}

  public record AppendResult(
    int addedDisciplines,
    int addedTopics,
    int skippedTopics
  ) {}

  @Transactional
  public AppendResult appendReviewed(AppendRequest input) {
    if (input == null) throw new IllegalArgumentException(
      "Preencha as disciplinas."
    );
    return appendGroups(validateGroups(input.groups()));
  }

  @Transactional
  public EditalImport importReviewed(ImportRequest input) {
    if (
      input == null || input.assetId() == null || input.assetId().isBlank()
    ) throw new IllegalArgumentException(
      "Informe o PDF/DOCX de origem ou use Adicionar disciplinas."
    );
    String media = assets.type(input.assetId());
    if (
      !media.equals("application/pdf") && !media.contains("wordprocessingml")
    ) throw new IllegalArgumentException("O edital deve ser PDF ou DOCX.");
    List<Group> groups = validateGroups(input.groups());
    String fileName = assets.get(input.assetId()).originalName;
    AppendResult result = appendGroups(groups);
    EditalImport history = new EditalImport();
    history.assetId = input.assetId();
    history.fileName = fileName;
    history.addedDisciplines = result.addedDisciplines();
    history.addedTopics = result.addedTopics();
    history.skippedTopics = result.skippedTopics();
    return imports.save(history);
  }

  private List<Group> validateGroups(List<Group> groups) {
    if (groups == null || groups.isEmpty()) throw new IllegalArgumentException(
      "Inclua ao menos uma disciplina."
    );
    if (groups.size() > 60) throw new IllegalArgumentException(
      "Máximo de 60 disciplinas por vez."
    );
    List<Group> normalized = new ArrayList<>();
    int total = 0;
    for (int index = 0; index < groups.size(); index++) {
      Group group = groups.get(index);
      if (
        group == null ||
        group.discipline() == null ||
        canonical(group.discipline()).isEmpty() ||
        group.discipline().trim().length() > 120
      ) throw new IllegalArgumentException(
        "Disciplina " + (index + 1) + ": informe um nome de até 120 caracteres."
      );
      if (group.topics() == null) throw new IllegalArgumentException(
        "Confira a lista de assuntos da disciplina " + (index + 1) + "."
      );
      List<String> titles = new ArrayList<>();
      for (String raw : group.topics()) {
        if (raw == null || raw.isBlank()) continue;
        String title = raw.trim();
        if (
          canonical(title).isEmpty() || title.length() > 200
        ) throw new IllegalArgumentException(
          "Em " +
            group.discipline().trim() +
            ", cada assunto precisa de um texto de até 200 caracteres."
        );
        if (++total > 350) throw new IllegalArgumentException(
          "Limite de 350 assuntos por vez. Divida o conteúdo em mais de uma inclusão."
        );
        titles.add(title);
      }
      normalized.add(new Group(group.discipline().trim(), titles));
    }
    return normalized;
  }

  private AppendResult appendGroups(List<Group> groups) {
    List<Discipline> existing = disciplines.findAll();
    Map<String, Discipline> byName = new HashMap<>();
    for (Discipline discipline : existing)
      byName.putIfAbsent(canonical(discipline.name), discipline);
    Map<Long, Set<String>> topicKeys = new HashMap<>();
    for (Topic topic : topics.findAll())
      topicKeys
        .computeIfAbsent(topic.discipline.id, key -> new HashSet<>())
        .add(canonical(topic.title));
    int nextPosition =
      existing
        .stream()
        .mapToInt(discipline ->
          discipline.position == null ? 0 : discipline.position
        )
        .max()
        .orElse(-1) + 1;
    int addedTopics = 0,
      skippedTopics = 0,
      addedDisciplines = 0;
    for (Group group : groups) {
      Discipline discipline = byName.get(canonical(group.discipline()));
      if (discipline == null) {
        discipline = disciplines.save(
          new Discipline(group.discipline(), "#3282B8", nextPosition++)
        );
        byName.put(canonical(discipline.name), discipline);
        addedDisciplines++;
      }
      Set<String> keys = topicKeys.computeIfAbsent(discipline.id, key ->
        new HashSet<>()
      );
      for (String title : group.topics()) {
        if (!keys.add(canonical(title))) {
          skippedTopics++;
          continue;
        }
        Topic topic = new Topic();
        topic.discipline = discipline;
        topic.title = title;
        topic.status = Topic.Status.NOT_STARTED;
        topic.mastery = Topic.Mastery.WEAK;
        topic.theoryDone = false;
        topic.summaryDone = false;
        topic.importance = 3;
        topics.save(topic);
        addedTopics++;
      }
    }
    return new AppendResult(addedDisciplines, addedTopics, skippedTopics);
  }
}
