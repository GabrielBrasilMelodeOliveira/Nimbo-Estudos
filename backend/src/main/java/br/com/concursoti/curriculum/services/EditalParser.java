package br.com.concursoti.curriculum.services;

import br.com.concursoti.curriculum.services.EditalService.Group;
import br.com.concursoti.curriculum.services.EditalService.Preview;
import java.text.Normalizer;
import java.util.*;
import java.util.regex.*;

/** Deterministic syllabus parsing; explicit discipline labels take precedence over heuristics. */
public final class EditalParser {

  private EditalParser() {}

  private static final String[] SUBJECTS = {
    "Língua Portuguesa",
    "Língua Inglesa",
    "Matemática",
    "Matemática Financeira",
    "Raciocínio Lógico",
    "Estatística",
    "Atualidades",
    "Conhecimentos Bancários",
    "Conhecimentos de Informática",
    "Tecnologia da Informação",
    "Banco de Dados",
    "Redes de Computadores",
    "Segurança da Informação",
    "Engenharia de Software",
    "Governança de TI",
    "Desenvolvimento de Software",
    "Arquitetura de Computadores",
    "Sistemas Operacionais",
    "Algoritmos e Estruturas de Dados",
    "Direito Constitucional",
    "Direito Administrativo",
    "Direito Civil",
    "Direito Penal",
    "Direito Tributário",
    "Direito do Trabalho",
    "Legislação Específica",
    "Ética",
    "Atendimento",
    "Vendas e Negociação",
    "Probabilidade",
    "Economia",
    "Contabilidade",
    "Administração Pública",
    "Inteligência Artificial",
    "Computação em Nuvem",
    "Programação",
    "Análise de Dados",
    "Gestão de Projetos",
    "Inovação",
  };
  private static final Pattern NUM = Pattern.compile(
    "^(?:\\d{1,3}(?:\\.\\d{1,3}){0,5}[.)]?|[a-zA-Z][.)]|[•●▪–-])\\s+(.+)$"
  );
  private static final Pattern PAGE = Pattern.compile(
    "(?iu)^(?:p[aá]gina\\s*\\d+|\\d+\\s*/\\s*\\d+|edital\\s+n[oº°.]?.{0,30}|anexo\\s+[IVX0-9]+|concurso p[uú]blico.*)$"
  );

  public static String canonical(String s) {
    String normalized = Normalizer.normalize(
      s == null ? "" : s,
      Normalizer.Form.NFD
    ).replaceAll("\\p{M}", "");
    return normalized
      .toLowerCase(Locale.ROOT)
      .replaceAll("[^a-z0-9+#]+", " ")
      .trim();
  }

  public static Preview parse(String text) {
    if (
      text != null && text.length() > 750000
    ) throw new IllegalArgumentException(
      "O conteúdo excede 750 mil caracteres. Envie somente o conteúdo programático."
    );
    if (
      text != null &&
      Pattern.compile("(?imu)^\\s*Disciplina\\s*:").matcher(text).find()
    ) return parseStructured(text);

    String[] source = (text == null ? "" : text)
      .replace('\u00a0', ' ')
      .replace('\r', '\n')
      .split("\\n");
    Map<String, LinkedHashSet<String>> found = new LinkedHashMap<>();
    String active = null;
    boolean contentSection = false;
    int count = 0;
    int omitted = 0;
    for (String original : source) {
      String line = original.replaceAll("\\s+", " ").trim();
      if (line.isEmpty() || PAGE.matcher(line).matches()) continue;
      count++;

      String test = line.replaceFirst("^\\d+(?:\\.\\d+){0,2}[.)-]?\\s*", "");
      String canon = canonical(test.replaceAll("[:;]$", ""));
      if (
        canon.contains("conteudo programatico") ||
        canon.contains("conteudos programaticos") ||
        canon.equals("conhecimentos especificos") ||
        canon.equals("conhecimentos basicos") ||
        canon.equals("objetos de avaliacao")
      ) {
        contentSection = true;
        continue;
      }
      // Em editais, títulos das disciplinas costumam ser linhas em maiúsculas ou terminar com dois pontos.
      // Evitamos reconhecer menções à disciplina dentro de instruções longas.
      int colon = test.indexOf(':');
      String candidate =
        colon >= 0 && colon < 85 ? test.substring(0, colon).trim() : test;
      String header = matchSubject(candidate);
      // Disciplina fora do catálogo, mas apresentada como título destacado no conteúdo programático.
      // É somente uma SUGESTÃO: o usuário aprova/edita todos os itens na prévia.
      if (
        header == null &&
        contentSection &&
        candidate.length() >= 5 &&
        candidate.length() <= 74 &&
        candidate.matches(".*[A-Za-zÀ-ÿ].*") &&
        !candidate.matches(".*\\d.*") &&
        candidate.trim().split("\\s+").length <= 7 &&
        (candidate.equals(candidate.toUpperCase(Locale.ROOT)) ||
          (colon >= 0 && test.trim().endsWith(":"))) &&
        !looksAdministrative(candidate) &&
        !canonical(candidate).matches(
          ".*\\b(edital|capitulo|anexo|pagina|inscricoes|avaliacao|prova|requisitos|habilidades|competencias)\\b.*"
        )
      ) header = candidate;
      boolean looksLikeHeader =
        header != null &&
        candidate.length() < 90 &&
        (colon >= 0 ||
          candidate.equals(candidate.toUpperCase(Locale.ROOT)) ||
          canonical(candidate).equals(canonical(header)));
      if (looksLikeHeader) {
        active = header;
        contentSection = true;
        found.computeIfAbsent(active, k -> new LinkedHashSet<>());
        if (colon >= 0 && colon < test.length() - 1) omitted += addTopics(
          found.get(active),
          test.substring(colon + 1)
        );
        continue;
      }
      // Não confundir regras de inscrição/avaliação com o conteúdo programático.
      if (!contentSection || active == null) continue;
      if (line.isBlank() || looksAdministrative(line)) continue;
      Matcher numbered = NUM.matcher(line);
      if (numbered.matches()) line = numbered.group(1).trim();
      omitted += addTopics(found.get(active), line);
    }
    List<Group> groups = found
      .entrySet()
      .stream()
      .filter(e -> !e.getValue().isEmpty())
      .map(e -> new Group(e.getKey(), new ArrayList<>(e.getValue())))
      .toList();
    List<String> warnings = new ArrayList<>();
    if (groups.isEmpty()) warnings.add(
      "Não consegui identificar automaticamente as disciplinas. Confira se o PDF tem texto selecionável e, se necessário, adicione os assuntos manualmente."
    );
    else warnings.add(
      "Extração automática por regras. Confira disciplina, assunto e possíveis trechos faltantes antes de confirmar: nenhum item é importado sem sua aprovação."
    );
    if (omitted > 0) warnings.add(
      omitted +
        " trechos excederam 200 caracteres e precisam ser divididos em assuntos menores."
    );
    return limitedPreview(count, groups, warnings);
  }

  private static boolean looksAdministrative(String line) {
    String s = canonical(line);
    return (
      s.startsWith("o candidato") ||
      s.startsWith("a banca") ||
      s.startsWith("as inscricoes") ||
      s.startsWith("sera eliminado") ||
      s.startsWith("a prova objetiva") ||
      s.startsWith("o prazo para") ||
      s.startsWith("as vagas") ||
      s.startsWith("nota minima") ||
      s.startsWith("local de prova") ||
      s.startsWith("data da prova") ||
      s.startsWith("capitulo ") ||
      s.contains("www ") ||
      s.matches(".*\\b(cpf|matricula|inscricao online)\\b.*")
    );
  }

  private static String matchSubject(String raw) {
    String text = canonical(raw);
    if (text.startsWith("nocoes de ")) text = text.substring(
      "nocoes de ".length()
    );
    if (text.startsWith("fundamentos de ")) text = text.substring(
      "fundamentos de ".length()
    );
    if (text.length() < 3) return null;
    for (String known : SUBJECTS) {
      String c = canonical(known);
      if (
        text.equals(c) ||
        text.equals("disciplina " + c) ||
        text.equals("conhecimentos de " + c)
      ) return known;
    }
    if (text.equals("portugues")) return "Língua Portuguesa";
    if (text.equals("ingles")) return "Língua Inglesa";
    if (text.equals("informatica")) return "Conhecimentos de Informática";
    if (text.equals("raciocinio logico matematico")) return "Raciocínio Lógico";
    if (text.equals("ti")) return "Tecnologia da Informação";
    if (text.equals("direito e legislacao")) return "Legislação Específica";
    return null;
  }

  private static int addTopics(Set<String> topics, String raw) {
    if (topics == null) return 0;
    int omitted = 0;
    for (String chunk : raw
      .replaceAll("\\s+", " ")
      .trim()
      .split("\\s*;\\s*|\\s+(?=\\d{1,3}\\.\\s+[A-ZÁÀÉÍÓÚÂÊÔÃÕÇ])")) {
      String title = cleanTopic(chunk);
      if (title.length() > 200) {
        omitted++;
        continue;
      }
      if (!canonical(title).isEmpty() && !title.matches("\\d+")) topics.add(
        title
      );
    }
    return omitted;
  }

  private static String cleanTopic(String raw) {
    String value = raw.trim().replaceFirst("(?iu)^assuntos?\\s*:\\s*", "");
    Matcher numbered = NUM.matcher(value);
    if (numbered.matches()) value = numbered.group(1);
    return value.replaceAll("^[\\s:•●▪–-]+|[\\s;.]+$", "").trim();
  }

  private static Preview parseStructured(String text) {
    Map<String, LinkedHashSet<String>> found = new LinkedHashMap<>();
    Map<String, String> names = new LinkedHashMap<>();
    List<String> warnings = new ArrayList<>();
    String active = null;
    int count = 0;
    for (String original : text.replace('\u00a0', ' ').split("\\R")) {
      String line = original.trim();
      if (line.isBlank()) continue;
      count++;
      Matcher heading = Pattern.compile(
        "(?iu)^Disciplina\\s*:\\s*(.*)$"
      ).matcher(line);
      if (heading.matches()) {
        String name = heading.group(1).trim();
        if (
          name.isEmpty() || name.length() > 120 || canonical(name).isEmpty()
        ) {
          warnings.add(
            "Linha " +
              count +
              ": nome de disciplina vazio ou maior que 120 caracteres. Confira esse bloco."
          );
          active = null;
        } else {
          active = canonical(name);
          names.putIfAbsent(active, name);
          found.computeIfAbsent(active, key -> new LinkedHashSet<>());
        }
        continue;
      }
      if (
        active == null ||
        PAGE.matcher(line).matches() ||
        canonical(line).equals("assuntos")
      ) continue;
      String title = cleanTopic(line);
      if (title.length() > 200) {
        warnings.add(
          "Linha " +
            count +
            ": assunto maior que 200 caracteres. Divida em linhas menores; esse trecho não entrou na prévia."
        );
      } else if (!canonical(title).isEmpty()) found.get(active).add(title);
    }
    List<Group> groups = found
      .entrySet()
      .stream()
      .map(entry ->
        new Group(names.get(entry.getKey()), new ArrayList<>(entry.getValue()))
      )
      .toList();
    if (groups.isEmpty()) warnings.add(
      "Nenhuma disciplina válida. Use Disciplina: nome e escreva os assuntos abaixo, um por linha."
    );
    return limitedPreview(count, groups, warnings);
  }

  private static Preview limitedPreview(
    int count,
    List<Group> groups,
    List<String> warnings
  ) {
    List<Group> accepted = new ArrayList<>();
    int remaining = 350;
    boolean limited = false;
    for (Group group : groups) {
      if (accepted.size() == 60) {
        limited = true;
        break;
      }
      int take = Math.min(remaining, group.topics().size());
      if (take < group.topics().size()) limited = true;
      if (remaining == 0 && !group.topics().isEmpty()) continue;
      accepted.add(
        new Group(group.discipline(), group.topics().subList(0, take))
      );
      remaining -= take;
    }
    if (limited) warnings.add(
      "A prévia foi limitada a 60 disciplinas e 350 assuntos. Importe os demais em outro arquivo; não substituímos o que já existe."
    );
    return new Preview("", count, accepted, warnings);
  }
}
