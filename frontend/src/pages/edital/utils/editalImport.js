export const maximumDisciplines = 60;
export const maximumTopics = 350;
export const exampleSyllabus = `CONTEÚDO PROGRAMÁTICO

Disciplina: Língua Portuguesa
Interpretação de textos
Ortografia e acentuação

Disciplina: Banco de Dados
SQL
Modelagem de dados
Normalização`;

export function curriculumKey(value = "") {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9+#]+/g, " ")
    .trim();
}

export function reviewGroups(drafts, disciplines = [], topics = []) {
  if (!drafts.length) return { error: "Adicione pelo menos uma disciplina." };
  if (drafts.length > maximumDisciplines)
    return { error: "Inclua até 60 disciplinas por vez." };
  const groups = [];
  let total = 0;
  for (const [index, draft] of drafts.entries()) {
    const discipline = draft.discipline.trim();
    if (!curriculumKey(discipline) || discipline.length > 120)
      return {
        error: `Disciplina ${index + 1}: preencha o nome, com até 120 caracteres.`,
      };
    const titles = draft.text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    const invalid = titles.findIndex(
      (title) => !curriculumKey(title) || title.length > 200,
    );
    if (invalid >= 0)
      return {
        error: `${discipline}, assunto ${invalid + 1}: use até 200 caracteres por assunto. Divida o texto em linhas menores.`,
      };
    total += titles.length;
    groups.push({ discipline, topics: titles });
  }
  if (total > maximumTopics)
    return {
      error: `São ${total} assuntos. O limite é 350 por vez; divida em mais de uma inclusão.`,
    };
  const names = new Set(
    disciplines.map((discipline) => curriculumKey(discipline.name)),
  );
  const topicKeys = new Set(
    topics.map((topic) =>
      JSON.stringify([
        curriculumKey(topic.discipline?.name),
        curriculumKey(topic.title),
      ]),
    ),
  );
  let addedDisciplines = 0,
    addedTopics = 0,
    skippedTopics = 0;
  for (const group of groups) {
    const name = curriculumKey(group.discipline);
    if (!names.has(name)) {
      addedDisciplines++;
      names.add(name);
    }
    for (const title of group.topics) {
      const key = JSON.stringify([name, curriculumKey(title)]);
      if (topicKeys.has(key)) skippedTopics++;
      else {
        addedTopics++;
        topicKeys.add(key);
      }
    }
  }
  return { groups, total, addedDisciplines, addedTopics, skippedTopics };
}

export function importSuccessMessage(result) {
  return `${result.addedDisciplines} disciplina(s) e ${result.addedTopics} assunto(s) adicionados. ${result.skippedTopics} assunto(s) repetido(s) ignorado(s). Seu progresso foi mantido.`;
}
