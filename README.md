# Nimbo 5.28.4 — Estudos integrados

A versão **5.28.4** aparece no menu lateral. Para atualizar uma instalação Docker existente:

```bash
git switch main
git pull --ff-only origin main
docker compose up -d --build
docker compose ps
```

Recarregue a página após a reconstrução. Apenas `git pull` não substitui o frontend que já está no container. Os volumes existentes são preservados.

## 5.28.4 — Filtros na Central e ranking no edital

Os cartões de tempo e questões usam o mesmo filtro. A Central abre em **Hoje**. Você também pode escolher **7 dias**, **30 dias** ou **Todo o período**. A seleção continua ao alternar os assuntos e inclui os registros salvos até hoje. O cronômetro e a contagem em andamento continuam independentes do filtro.

Em **Meu edital → Ranking de disciplinas**, selecione uma faixa para filtrar também a planilha ou use **Ver assuntos** para abrir uma única disciplina. Em **Mais filtros e ordenação**, escolha **Ranking de disciplinas** para ordenar os assuntos pelas prioridades.

| Faixa | Critério | Sugestão |
| --- | --- | --- |
| Reforçar | Menos de 60% de acertos | Retome a teoria e refaça os erros. |
| Consolidar | De 60% a menos de 80% | Treine os assuntos em que ainda tem dúvidas. |
| Pontos fortes | 80% de acertos ou mais | Mantenha as revisões e libere tempo para as dificuldades. |
| Poucos dados | Menos de 20 questões, com qualquer percentual | Pratique mais antes de tirar conclusões. |

O ranking considera o histórico até hoje e soma as questões de todos os assuntos da disciplina. O tempo vem das sessões, inclusive as sem assunto definido. Dentro de **Reforçar** e **Consolidar**, a prioridade usa `(erros + 2) / (questões + 8)`, o mesmo ajuste de amostras do plano adaptativo. Cada hora estudada aumenta esse valor em 2,5%, até o limite de 10%. O tempo não altera a faixa. Em **Pontos fortes**, as maiores taxas de acerto aparecem primeiro. O ranking não altera a agenda nem as revisões.

## 5.28.3 — Histórico completo no Início

Selecione **Todo o período** para ver os quatro cartões do resumo desde o primeiro registro até hoje. O filtro **Hoje** continua selecionado ao abrir a página.

## 5.28.2 — Resumo por período e histórico na Central

- No **Início**, o resumo começa em **Hoje**. Escolha **7 dias** ou **30 dias** para ver o período até hoje, incluindo o dia atual. Os cartões mostram assuntos distintos estudados, taxa de acertos, tempo registrado e revisões concluídas. O progresso geral do edital e as revisões pendentes até hoje continuam visíveis.
- Na **Central de estudos**, os dois cartões ao lado dos controles somam o histórico salvo dos assuntos selecionados. O cronômetro e os contadores mostram a sessão em andamento. Os totais mudam após salvar. Ao consultar outro assunto fora da sessão, você vê o histórico dele e o cronômetro continua vinculado à seleção original.
- Nos **flashcards**, a pergunta seguinte volta a ficar visível após uma resposta longa. A tecla **Esc** funciona também durante a troca do cartão. A busca de páginas volta ao primeiro resultado ao digitar.
- Se o servidor devolver anotações incompletas, a Central exibe um aviso e mantém o rascunho. O servidor usa o horário de Fortaleza também quando iniciado fora do Docker, para que o dia das revisões coincida com o das metas.

## 5.28.1 — Avisos de salvamento, Agenda e controles flutuantes

- **Correção da tela branca.** Os avisos de sucesso e de erro voltam a aparecer sem interromper o aplicativo. Se a tela ficou branca ao salvar uma sessão na versão 5.28.0, confira **Estudar → Sessões registradas** antes de repetir o lançamento.
- **Voltar à barra.** Ao soltar o contador ou o Nimbo, clique em **Acoplar** no local original ou arraste o controle de volta e solte sobre o botão correspondente. A patinha identifica o Nimbo e a lista identifica o contador. A tecla **Home** também funciona com o foco na bolinha ou no puxador do contador. Os acertos e erros já marcados são mantidos.
- **Agenda semanal.** O título da revisão ocupa a largura do cartão, com a opção de concluir acima e **Estudar** abaixo. As atividades com títulos longos também aproveitam a largura da coluna.

## 5.28.0 — Nimbo no computador

- **Navegação.** As 14 áreas ficam na barra lateral, que pode ser recolhida. Use **Ctrl + K** (ou **⌘ + K**), digite parte do nome da página e pressione **Enter**. A busca aceita palavras sem acentos. Use **↑** e **↓** para escolher e **Esc** para fechar.
- **Início e Agenda.** Selecione um assunto no plano de hoje para conferir a sugestão e iniciar o estudo. Na Agenda, o calendário vem antes dos detalhes de metas e resultados.
- **Meu edital.** O resumo mostra sete colunas, incluindo os controles de edição. **Planilha completa** exibe as 15 colunas e mantém os filtros. A importação continua no fim da página.
- **Central de estudos, Estudar e Questões.** O assunto e o cronômetro ficam próximos. Ao mudar de área durante a sessão, o tempo e os controles ocupam uma faixa própria. O contador e o companheiro começam na barra superior. Arraste para soltá-los. No puxador do contador, pressione **Home** ou clique duas vezes para devolvê-lo à barra. Para o mascote, use **Recuperar companheiro**.
- **Revisões, Flashcards e Caderno de erros.** A pergunta do cartão tem prioridade sobre os atalhos, que podem ser expandidos. Use **Recorrentes** e **Com prints** para combinar filtros no caderno.
- **Materiais.** A biblioteca mostra uma prévia dos textos. No leitor, use **Editar texto**, **Anotações e progresso** ou **Tela cheia** sem sair do material.
- **Desempenho e Simulados.** Os indicadores ocupam uma faixa compacta antes dos gráficos ou do histórico. Em **Meu Nimbo**, os cuidados ficam ao lado do mascote. Em **Configurações**, as metas ficam separadas das ações de exclusão.
- A atualização é visual e de navegação. Mantém os dados e as regras de estudo, revisão e evolução dos companheiros.

## 5.27.0 — O husky do Nimbo

- Em **Meu Nimbo → Trocar visual → Husky**, confira as animações e confirme em **Usar husky**. Você também pode voltar à coruja a qualquer momento. As prévias não consomem pontos de cuidado.
- Em **Personalizar husky**, escolha a pelagem, os olhos, o cachecol e os acessórios. Cada animal guarda suas próprias cores. Os dois compartilham equipamentos e progresso. O husky acompanha as sete etapas de Guerreiro, Mago ou Patrulheiro, com as mesmas regras de evolução e cuidados da coruja.
- Ao escolher seu primeiro companheiro ou recrutar outro, abra **Huskies** para ver as pelagens disponíveis. Há 11 opções ao todo.
- Na atualização, as corujas que usavam um visual retirado voltam à aparência original. Companheiros de espécies retiradas passam a ser huskies. O cadastro, o XP, o vínculo, os cuidados e as cargas de ressurreição são mantidos.

## 5.25.0 — Pausas, recuperação e sessões com vários assuntos

- **Volta gratuita.** Cada coruja tem uma ressurreição gratuita, inclusive se já estava morta. No painel do Nimbo ou em **Meu Nimbo**, escolha **Reviver grátis → Confirmar volta gratuita**. A coruja mantém XP, nível, vínculo, acessórios e cargas de ressurreição. O presente vale uma vez por coruja, mesmo que ela recomece outra vida.
- **Uma pausa é segura.** Barras zeradas causam cansaço recuperável. A vida só termina após quatro dias completos seguidos sem progresso nas metas. O fechamento diário segue o horário de Fortaleza.
- **O estudo ajuda nos cuidados.** O primeiro progresso do dia recupera até 20 pontos em cada barra da coruja ativa. Completar as metas recupera mais 20, respeitando o limite de cada barra. Se as metas forem completadas de uma vez, a recompensa é de até 40 pontos por barra.
- **Central de estudos.** Abra um assunto e clique em **Adicionar assuntos**. Selecione outros temas da mesma disciplina e clique em **Aplicar seleção**. Use **Editar assuntos** para ajustar a lista durante o estudo. Clique nos nomes para alternar entre materiais, anotações, flashcards, erros e histórico sem parar o cronômetro.
- **Teoria.** Confira a divisão igual do tempo ao finalizar e atualize a assimilação de cada assunto. Os segundos restantes vão para os primeiros assuntos selecionados.
- **Questões.** Inicie a sessão e selecione o assunto antes de marcar acertos e erros. Ao finalizar, confira ou preencha o resultado de cada tema. Só os assuntos preenchidos recebem uma parte do tempo. O Nimbo registra os resultados juntos e calcula o XP uma vez para a sessão.

## 5.24.0 — Ressurreição e evolução da coruja

- **Ressurreição.** Cada coruja ganha uma carga após cinco dias seguidos com progresso parcial ou completo nas metas diárias. As próximas exigem dez dias seguidos cada. Sem interrupções, você ganha cargas nos dias 5, 15, 25 e assim por diante. A atualização considera os registros da vida atual. Um dia encerrado sem progresso ou uma morte zera a contagem em andamento e preserva as cargas.
- **Volta à vida.** Acompanhe o saldo no painel flutuante ou em **Meu Nimbo**. Depois de uma morte, escolha **Ressuscitar → Usar 1 carga** para manter XP, nível e vínculo, ou **Recomeçar uma vida** para voltar ao nível 1 sem gastar uma carga. As barras recomeçam com 80 pontos.
- **Resistência.** Até o nível 21, subir de nível acrescenta um ponto ao saldo e ao limite de cada barra. O limite vai de 100 a 120 pontos. Com o desgaste da versão 5.25.0, a saciedade cheia dura de 50 a 60 horas com a coruja ativa e acordada.
- **Guarda-roupa.** Em **Meu Nimbo → Personalizar coruja**, procure capuz de urso, chapéu de detetive, chifres de marfim, lança de cristal, maça de fogo, lâmina elétrica, lanterna de vigília, grimório azul, chama esmeralda e escudo de caveira. O catálogo de pixel art agora reúne 101 peças.

## Como as áreas trabalham juntas

- **Início, Agenda e Plano adaptativo**. Inicie um bloco de hoje para abrir a Central no assunto e no modo certos. As metas usam o saldo de tempo e questões. Datas diferentes, blocos concluídos ou outra sessão em andamento abrem a leitura sem iniciar outro cronômetro.
- **Registro de estudo**. O contador acompanha a sessão na mesma aba e conta. Ao finalizar o cronômetro de questões, confira o resultado preenchido para o mesmo assunto. Cancelar mantém a contagem. Ao salvar, a Central oferece a continuação do plano recalculado. O lançamento manual de teoria de hoje também permite registrar a assimilação dos assuntos selecionados.
- **Anotações e flashcards**. Na Central, selecione até 20.000 caracteres de uma anotação e clique em **Criar flashcard**. Escreva a pergunta e confirme. O trecho selecionado vira a resposta e a anotação fica intacta. A quantidade disponível no momento aparece no Início, nas Revisões e na aba da Central para o assunto escolhido.
- **Questões e simulados**. Em um resultado com erros, use **Anotar erro**. O formulário aproveita a origem e, quando conhecida, a matéria. Para simulados, selecione o assunto de cada erro. O cartão entra no caderno e nos flashcards. Desvincule ou reative o cartão sem apagar a anotação. O desempenho geral mostra os simulados do período separadamente para evitar duplicar questões.
- **Mascote**. O treino acompanha a navegação pela Central e pelo leitor de materiais, inclusive durante a leitura ampliada. Inicie **Treinar** no painel do Nimbo. Com a aba visível, o servidor confirma a presença a cada 15 segundos. O XP de estudo segue os registros de estudo, questões e revisões. Apenas estar com a página aberta não lança tempo de estudo.
- **Revisões**. A Agenda e a página de Revisões permitem estudar o assunto na Central. Para reagendar, confirme a assimilação. O agendamento dos flashcards continua independente.

## Central de estudos

Abra **Central de estudos** no menu principal ou em **Recursos** ao lado de um assunto. Busque pelo assunto ou pelo nome da disciplina. A Central lembra o último assunto e o material escolhido em cada assunto neste navegador. Se já houver uma sessão em andamento, abrir outro assunto preserva a sessão original.

- **Leitura** — selecione um material no topo do leitor, use **+** para enviar um arquivo, escrever um texto ou cadastrar um link. A opção **Ampliar leitura** mantém o estado do HTML interativo. Marque **Já li** para atualizar a biblioteca.
- **Anotações** — o caderno pertence ao assunto, mesmo sem material. O Nimbo salva na sua conta após uma pausa na digitação. Use **Ctrl+S** para salvar na hora. Aguarde **Salvo** antes de fechar a aba. Rascunhos pendentes ficam separados por assunto e conta na sessão do navegador. Excluir o assunto também exclui o caderno.
- **Teoria e questões** — escolha o modo e inicie o cronômetro. Para um treino cronometrado, registre os acertos e erros e clique em **Finalizar**. Confira a contagem e o tempo juntos antes de salvar. Também é possível usar o contador sem cronometrar.
- **Flashcards e erros** — crie e revise cartões do assunto ou registre um erro com texto e capturas de tela. Os erros vinculados entram na fila de revisão.
- **Histórico** — acompanhe tempo, questões e acertos por dia. Conclua uma revisão pendente escolhendo o nível de assimilação.

### Intervalos de flashcards

Os cartões manuais e os do caderno de erros usam os [parâmetros FSRS-6 do fsrs-rs 6.6.2](https://github.com/open-spaced-repetition/fsrs-rs/blob/v6.6.2/src/inference.rs), retenção de 90% e as [etapas de aprendizado padrão do Anki](https://github.com/ankitects/anki/blob/main/rslib/src/deckconfig/mod.rs). Na primeira resposta, **Novamente** marca 1 minuto, **Difícil** marca 5 minutos e 30 segundos, **Bom** marca 10 minutos e **Fácil** pula o aprendizado e marca 8 dias.

Os intervalos mudam conforme o histórico de cada cartão. A duração mostrada começa na avaliação. O Nimbo mantém os horários já agendados e aplica os parâmetros novos nas próximas respostas. Usa intervalos determinísticos a partir da hora da resposta. O Anki pode variar o dia por arredondamento, aleatoriedade e parâmetros personalizados.

## Plano adaptativo

1. Em **Configurações**, salve a data da prova e a meta semanal. As metas de uma semana específica, definidas na **Agenda**, têm preferência.
2. Em **Início** ou **Agenda**, abra **Plano adaptativo → Ajustar plano**. Informe quantos minutos livres você tem de segunda a domingo. Zero reserva um dia de descanso. Em **Prioridade por disciplina**, escolha uma disciplina e ajuste o peso na prova, a importância e sua confiança de 1 a 5. As preferências ficam na sua conta.
3. Confira os motivos das sugestões. Você pode aceitar uma atividade, um dia ou a semana. A agenda mantém seus compromissos e permite editar os blocos aceitos. Recalcular as sugestões não move nem apaga atividades.
4. Em **Início**, escolha um bloco de hoje e clique em **Iniciar próximo estudo**. O cronômetro abre em teoria ou questões com o assunto escolhido. Para um treino de questões, use **Finalizar com o cronômetro** no contador flutuante e confirme a contagem para registrar tempo e respostas juntos.
5. Use **Recursos** para consultar materiais, erros, flashcards, revisões e desempenho do mesmo assunto. Depois de uma sessão de teoria com revisão pendente, confirme a assimilação para concluir e reagendar a revisão.

### Como o plano é calculado

O Nimbo desconta o tempo estudado e o restante das atividades já marcadas. Distribui o saldo da meta semanal pelos dias disponíveis, até a véspera da prova. No modo automático, o limite diário é uma vez e meia a média diária da meta, com mínimo de uma hora. Sem meta de horas, usa a disponibilidade informada ou uma hora por dia. A disponibilidade é o tempo líquido reservado para estudo. Os demais compromissos não são descontados novamente.

O cálculo considera as disciplinas escolhidas para cada dia, as revisões, a importância dos assuntos, o domínio, a assimilação, os erros recorrentes e o intervalo desde o último estudo. Usa o desempenho dos últimos 30 dias quando há questões recentes, com menor influência de amostras pequenas. Nas três semanas anteriores à prova, aumenta o peso da prática e das disciplinas mais cobradas. As sugestões são calculadas com os dados do próprio Nimbo.

A meta semanal de assuntos pode encurtar os blocos para distribuir melhor o tempo. A de questões orienta a quantidade sugerida nos treinos. Há no máximo oito sugestões por dia e cada assunto aparece uma vez na semana de sugestões. Quando o tempo ou os assuntos disponíveis não bastam, o Nimbo mostra o saldo. Os limites do plano não alteram as metas do **Fechamento do dia**.

Se você perdeu um bloco nos últimos sete dias, o plano pode oferecer **Reagendar bloco**. A sugestão procura um dia com tempo livre para a atividade inteira, sem horário fixo, estudo registrado desde aquela data ou outro bloco futuro do mesmo assunto. Confira a nova data antes de confirmar. Para escolher outras pendências ou outra data, use **Fechamento do dia → Revisar atividades e reagendar**.

## Outros recursos

- Em **Materiais**, clique na capa ou em **Detalhes** para abrir a página de leitura. Use **Anotações e progresso** para acompanhar os estudos e **Tela cheia** para ocultar a barra de leitura. O botão **Materiais** volta à biblioteca com os filtros da sessão.
- Em **Estudar**, selecione vários assuntos da mesma disciplina antes de iniciar, ao finalizar o cronômetro ou em **Registrar tempo manualmente**. Confira a divisão antes de salvar. O histórico mostra uma linha por assunto. Os segundos restantes vão para os primeiros assuntos selecionados. Sem seleção, o tempo conta como estudo geral.
- Em **Meu edital**, as disciplinas e os assuntos aparecem primeiro. Expanda **Monte ou amplie seu edital** no fim da página para importar um arquivo ou adicionar várias disciplinas.
- Em **Materiais → Novo material → Arquivo**, selecione o próprio arquivo HTML ou HTM. Use um arquivo em UTF-8 de até 20 MB com JavaScript, imagens e estilos incorporados. Para proteger a conta, o leitor executa o HTML em um quadro isolado, sem acesso ao armazenamento do Nimbo nem a bibliotecas externas. Arquivos vizinhos no computador não acompanham o envio. Abra apenas materiais de confiança.
- Em **Texto**, cole o conteúdo e salve. Sem título, o Nimbo usa a primeira linha. Para corrigir um texto salvo, abra o material, clique em **Editar texto**, ajuste o título ou o conteúdo e clique em **Salvar alterações**. As anotações, o assunto e o progresso são mantidos. Um endereço local como `file:///C:/...` salvo como texto é apenas uma anotação. Para abrir o HTML, envie o arquivo. Em **Link**, use endereços HTTP ou HTTPS.
- Em **Flashcards**, clique em **Ampliar imagem** na pergunta ou na resposta. Use as lupas para mudar o zoom ou clique na imagem aberta para alternar entre 100% e 200%.
- Use o contador flutuante para registrar acertos e erros por disciplina e assunto. No caderno de erros, selecione um assunto e anexe um ou dois prints para salvar sem preencher os textos.

## 5.18.0 — Guarda-roupa ampliado

- **91 novos acessórios prontos em pixel art:** 40 peças de cabeça, 11 capas, 24 armas e 16 escudos, incluindo variações de cor. Sprites gratuitos CC0 do export oficial Crawl Stone Soup/RLTiles, incorporados ao aplicativo para funcionar sem carregar imagens externas.
- **Quatro escolhas independentes:** em Meu Nimbo → Personalizar minha coruja, procure cada peça pelo nome e veja sua miniatura e a composição na prévia. Arma e escudo podem seguir a classe, ser personalizados ou ficar ocultos. Os acessórios existentes permanecem disponíveis.
- **Evolução e cuidados preservados:** as armaduras e poses de cada classe continuam. Chapéus acompanham a cabeça; capas e equipamentos acompanham os movimentos. Durante treino/comida/sono, peças incompatíveis são guardadas temporariamente e depois voltam. Personalizar não concede XP nem muda sinais vitais.
- **Persistência por conta:** duas colunas opcionais, `weapon_accessory` e `offhand_accessory`, são adicionadas a `pet_companions` pelo sincronizador existente, inclusive nos schemas de contas anteriores. Valores antigos recebem o equipamento da classe por padrão. Nenhuma tabela ou histórico é excluído.

Licença, origem fixada e inventário: [créditos dos sprites](frontend/src/shared/components/pet/art/accessories/ATTRIBUTION.md). O catálogo conserva os bytes originais e o hash de cada PNG. Testes cobrem integridade, escolhas válidas por slot, todas as evoluções, substituição independente, cenas de cuidado, busca/salvamento, atualização de schemas antigos e isolamento entre contas.

Recursos da versão 5.17.1 preservados:

- **Edital completo em uma inclusão:** removidos os cortes de 60 disciplinas e 350 assuntos na extração, na interface e na gravação. Todas as disciplinas identificadas ficam disponíveis na prévia e são confirmadas juntas. A leitura de Word/PDF não exige dividir arquivos por quantidade de páginas ou caracteres; permanece o limite de upload de 20 MB.
- **Duas entradas visíveis em Meu edital:** Adicionar disciplinas permite empilhar várias disciplinas e seus assuntos sem arquivo; Importar arquivo abre o fluxo de Word/PDF. Ambas acrescentam conteúdo ao edital atual.
- **Inclusão manual:** digite uma nova disciplina ou procure uma existente, cole um assunto por linha e use Adicionar outra disciplina. É possível criar só a disciplina e preencher os assuntos depois. A opção Disciplina avulsa continua disponível para escolher sua cor.
- **Word explicado e com modelo:** antes de enviar, veja o exemplo e baixe um `.docx` pronto. Cada bloco começa com `Disciplina: nome da matéria`, seguido de um assunto por linha usando Enter. Aceita também estilo Título 1 e tabelas com duas colunas chamadas Disciplina e Assuntos, com um assunto por parágrafo na célula. Arquivos `.doc` devem ser salvos como `.docx` no Word.
- **Prévia editável e confirmação:** ajuste disciplinas/assuntos, confira quantos serão acrescentados e quantos já existem, depois confirme. Nomes equivalentes por maiúsculas e acentos reutilizam a disciplina; assuntos repetidos dentro dela são ignorados. C++ e C# continuam distintos. Status, revisões e registros existentes são preservados.
- **Leitura mais previsível:** assuntos curtos como SQL e IP são mantidos; parágrafos de tabelas Word ficam separados. Disciplinas sem assuntos também aparecem. Nomes acima de 120 caracteres e assuntos acima de 200 permanecem na prévia com aviso para correção antes de salvar, sem descartar o texto. PDF precisa ter texto selecionável; não há OCR para arquivos escaneados.

Exemplo para o Word:

```text
Disciplina: Língua Portuguesa
Interpretação de textos
Ortografia e acentuação

Disciplina: Banco de Dados
SQL
Modelagem de dados
Normalização
```

Novas rotas autenticadas: `POST /api/edital/append` recebe `{ "groups": [{ "discipline": "Banco de Dados", "topics": ["SQL"] }] }`; `GET /api/edital/template` baixa o modelo Word. As rotas de prévia e importação por arquivo continuam disponíveis. A inclusão manual não cria um registro fictício de arquivo importado.

A versão 5.17.1 não alterou o esquema do banco. A validação do lote ocorre antes de qualquer gravação e a inclusão é transacional. Testes cobrem Word com 80 disciplinas e 4.800 assuntos, PDF com 351 páginas, prévia/envio completo pela interface, importação de 65 disciplinas e 780 assuntos em uma única chamada com PostgreSQL, deduplicação, preservação do progresso e isolamento entre contas.

Recursos da versão 5.16.0 preservados:

- **Menu e cabeçalho:** menu sobreposto até 1023 px, busca compacta no celular e espaço do conteúdo sincronizado com a barra lateral recolhida/expandida.
- **Agenda:** até 1199 px, escolha o dia por uma faixa de abas e veja atividades e disciplinas em largura completa. Em telas maiores, os sete dias continuam lado a lado. O calendário mensal compacto mostra contagens e abre todos os detalhes ao tocar no dia. Use Mover para reagendar sem arrastar no celular.
- **Formulários e painéis:** formulários em tela cheia até 599 px, espaçamento menor, filtros que reorganizam as colunas, controles de toque maiores e campos com fonte de 16 px no celular. Tabelas extensas mantêm rolagem dentro da própria seção.
- **Gráficos e flashcards:** legendas abaixo dos gráficos com quebra de linha, cobertura do edital proporcional, rótulos de comparação compactos e avaliações de flashcards em duas colunas no celular.
- **Foco e Nimbo:** cronômetro flutuante acompanha o espaço real da barra lateral, respeita a área segura inferior e continua acessível; a coruja não cobre o menu sobreposto. O treino, o descanso e o XP mantêm as mesmas regras.

A versão 5.16.0 alterou apenas a interface. Os ajustes compartilhados ficam em `shared/theme/layout.js`, `shared/theme/responsiveStyles.js` e nos componentes MUI.

Validação da responsividade: testes automatizados de navegação com breakpoints simulados de 320, 390, 768 e 1023 px, formulários móveis e agenda semanal/desktop, além das suítes de interface e lógica. A conferência visual em navegador não pôde ser concluída neste ambiente.

Recursos da versão 5.15.0 preservados:

- **Agenda editável:** botões explícitos para alterar as disciplinas, retirar uma delas ou limpar o planejamento de um dia, nas visões semanal e mensal. O seletor permite pesquisar e limpar a seleção. Remover do dia preserva disciplinas, assuntos e histórico.
- **Painel do Nimbo simplificado:** coruja, XP de estudo, uma fala contextual e três barras com três ações. Voz do computador, chat, incentivo por clique e métricas duplicadas foram removidos. Falas da coruja apontam revisões vencidas, disciplinas planejadas e outros próximos passos reais, com atalhos para estudá-los.
- **Dois tipos de progresso:** XP de estudo continua sendo a única forma de subir nível/classe. Treinar e completar o descanso rendem pontos de cuidado e títulos cosméticos próprios, sem gerar XP de estudo.
- **Treino de 30 minutos:** óculos e livro animados, progresso confirmado no servidor a cada 15 segundos, recompensa única de 20 pontos e preparo cheio. A aba precisa permanecer visível; fechar, minimizar, trocar para outro site ou perder conexão pausa a contagem. Voltar retoma o tempo já confirmado. Recarregar e abrir várias abas não multiplicam a recompensa.
- **Pizza:** animação de 12 segundos, saciedade cheia e +25 de energia. Intervalo de quatro horas entre refeições.
- **Sono de oito horas:** liberado após treinar e comer desde o último sono. Continua offline, preserva as barras enquanto dorme e termina com energia cheia, saciedade mínima de 60 pontos, preparo mínimo de 70 pontos e +10 pontos. Treino/sono concluídos geram aviso de sucesso e comemoração.
- **Cuidados.** Enquanto a coruja está ativa e acordada, a saciedade cai 2 pontos por hora, a energia 1,5 e o preparo 1, inclusive fora do site. Uma barra zerada causa cansaço. O sono e a reserva pausam o desgaste.
- **Regras diárias mantidas para toda a coleção:** 1 dia encerrado sem progresso dá fome; 2, cansaço; 3, tristeza pela manhã/irritação à tarde; o 4º causa morte. Cuidados não substituem estudo. Recomeçar preserva estudos, aparência, recordes e pontos de cuidado, mas reinicia o XP daquela vida.
- **Recompensas de cuidado:** títulos em 30, 100, 300 e 600 pontos, exibidos em Meu Nimbo, além do histórico de ciclos completos. O próximo treino fica disponível oito horas após concluir o anterior.

As novas colunas de sinais vitais e temporizadores são adicionadas a `pet_companions`, inclusive nos schemas de outras contas. As barras de companheiros existentes começam com 80 pontos no primeiro acesso; não há desgaste vital retroativo. O histórico de metas e XP existente permanece. O horário dos fechamentos continua sendo America/Fortaleza.

A implementação fica em `companions/services/PetVitalCare.java`; os acessórios animados usam a mesma arte vetorial editável de `shared/components/pet/`. Nenhuma imagem externa nova ou serviço de voz foi adicionado. As rotas autenticadas são `POST /api/pet/interact` com `TRAIN`, `FEED` ou `REST`, e `POST /api/pet/{id}/presence` com `{ "present": true|false }`; o cliente nunca envia a quantidade de tempo a conceder. Todas as operações usam o bloqueio transacional diário da conta para evitar recompensas duplicadas.

Recursos da versão 5.14.0 preservados:

- **Cadastro e login:** nome, e-mail e senha, com telas MUI, confirmação de senha, mostrar/ocultar senha e opção de sair no perfil.
- **Dados por conta no PostgreSQL:** disciplinas, assuntos, agenda, metas, sessões, questões, revisões, flashcards, erros, materiais, anexos e companheiros ficam separados. A limpeza de dados também se limita à conta conectada.
- **Primeira conta preserva o histórico existente:** copie o valor `NIMBO_SETUP_KEY` dos logs da API e informe a chave no primeiro cadastro. Ela é necessária para assumir os dados antigos e deixa de valer depois desse cadastro. As próximas contas começam vazias e não pedem a chave.
- **Sessões persistidas no banco:** senha com BCrypt, cookie HTTP-only e SameSite, proteção CSRF, limite de tentativas e renovação do identificador ao entrar. O login expira após 12 horas de inatividade. A saída invalida a sessão.
- **Troca de conta:** conteúdo privado só é carregado após autenticação; abas antigas são atualizadas e requisições da conta anterior são rejeitadas. Posição do Nimbo, menu lateral e rascunho do cronômetro ficam separados por conta neste navegador. Ao sair, o cronômetro pausa e seu tempo pode ser retomado na mesma aba ao entrar novamente.
- **Coruja sem recortes vazios:** anatomia contínua atrás das asas, pescoço, barriga e junções das pernas. As partes móveis se sobrepõem ao respirar, olhar, acenar e executar os gestos de cada classe; desenho, acessórios e cores aprovados foram mantidos.

### Primeiro acesso e armazenamento

O cadastro inicial exige a chave dos logs mesmo em uma instalação vazia. Se a API reiniciar antes desse cadastro, uma nova chave é gerada. Opcionalmente, configure `NIMBO_SETUP_KEY` no ambiente da API para fixar a chave até a criação da primeira conta. Não há envio ou recuperação de senha por e-mail nesta versão.

As tabelas `nimbo_accounts`, `nimbo_installation`, `nimbo_sessions` e `nimbo_sessions_attributes` ficam em `public`. A primeira conta utiliza as tabelas de estudos existentes em `public`; cada conta adicional recebe um schema PostgreSQL `nimbo_<id>`, com tabelas, sequências e chaves estrangeiras próprias. A API escolhe o schema pela sessão autenticada, nunca pelo conteúdo enviado pelo navegador. Os arquivos também são consultados no schema da conta antes de serem entregues.

No início da API, o modelo JPA atualiza a base existente e `AccountSchemaService` adiciona tabelas/colunas/chaves estrangeiras ausentes nos schemas das outras contas. Alterações destrutivas, mudanças de tipos e de índices existentes exigem migração explícita em uma versão futura. O usuário do banco precisa poder criar schemas. Um backup completo do banco deve incluir **todos os schemas**, além do volume de anexos antigos.

O frontend usa `/api` na mesma origem. O proxy do Vite e o Nginx do Docker já encaminham essas chamadas. Em uma hospedagem pública, configure HTTPS e um proxy confiável; o cookie recebe `Secure` nas requisições HTTPS. A instalação Docker continua vinculada ao endereço local por padrão.

### API de acesso

- `GET /api/auth/session`: usuário atual (ou `null`), token CSRF e indicação de configuração inicial.
- `POST /api/auth/register`: `{ "name":"Nome", "email":"nome@exemplo.com", "password":"senha-com-10-ou-mais-caracteres", "setupKey":"somente-no-primeiro-cadastro" }`.
- `POST /api/auth/login`: `{ "email":"nome@exemplo.com", "password":"sua-senha" }`.
- `POST /api/auth/logout`: invalida a sessão. Chamadas de escrita exigem o cabeçalho `X-CSRF-TOKEN` recebido em `/session`; após login/cadastro, consulte `/session` novamente para receber o novo token. Cookies devem acompanhar as chamadas.
- As demais rotas, inclusive uploads, prévias e `/api/health`, exigem login. O cliente envia `X-Nimbo-Account` para impedir gravações de abas que ainda pertencem à conta anterior; URLs de arquivos usam o parâmetro `account` com a mesma finalidade.

Recursos da versão 5.13.1 preservados:

- Pálpebras na cor das penas, inclusive nos estados de cansaço e morte.
- Equipamentos finais de Guerreiro e Patrulheiro baseados nas referências: armadura azul/prata, capa vermelha e escudo com brasão; traje verde, aljava e arco recurvo/tensionado.

Recursos da versão 5.13.0 preservados:

- **Base refeita a partir da imagem enviada:** contorno em três quartos, olhos, bico, penas, cachecol e bolsa reproduzidos em uma grade de pixels com cores editáveis. A silhueta original permanece reconhecível nos três caminhos.
- **Sete poses diferentes por caminho:** viajante em repouso, aprendiz lendo e posturas próprias de guarda, combate, comando e ascensão. As asas, cabeça e pés são articulados separadamente. Guerreiro, Mago e Patrulheiro possuem equipamentos e poses próprios a partir da terceira etapa.
- **Armaduras com evolução visível:** peitoral na terceira classe, ombreiras e manto na quarta, detalhes dourados na quinta, proteção de comandante na sexta e ornamentos/aura na última. Espada e escudo, cajado e runas, arco e aljava distinguem os caminhos sem esconder os olhos.
- **Gestos variados com intervalos diferentes:** olhar, limpar penas, espreguiçar, dar um passo, ajustar o cachecol e acenar; leitura para o aprendiz e gestos de espada/escudo, conjuração/cajado e arco/vigilância nas classes avançadas. A sequência percorre as ações disponíveis antes de repetir e evita repetir o último gesto ao iniciar outra sequência. Fome, tristeza, cansaço e raiva têm repertórios próprios. Animações são pausadas fora da área visível, com a aba oculta ou com movimento reduzido; a coruja morta permanece imóvel.
- Personalizações, XP, classes conquistadas, regras de metas e recuperação da bolinha continuam preservados. Esta atualização é visual e não exige migração de dados.

Recursos da versão 5.12 preservados:

- **Coruja em pixel art de 16 bits**, inspirada na referência enviada: olhos grandes, penas com sombras, cachecol, asas e bolsa. A arte em camadas permite mudar cores e equipamentos sem perder as expressões e animações. Ela respira, pisca, olha para os lados e movimenta as asas mesmo em repouso. Os humores e as sequências de metas continuam visíveis; na morte, fica imóvel e sem cor. Movimento reduzido do dispositivo é respeitado.
- **Meu Nimbo → Personalizar coruja:** escolha Guerreiro, Mago ou Patrulheiro; cores das penas, olhos e cachecol/equipamentos; acessório da classe, nenhum, óculos, chapéu, capuz ou coroa; bolsa, capa ou nenhum acessório no corpo. Os seletores permitem digitar para procurar. Veja a prévia das sete evoluções e dos humores antes de salvar. A prévia não altera o XP ou o humor real. Há um botão para restaurar o visual azul original.
- **Personalização persistida por companheiro:** trocar o caminho ou os acessórios mantém XP, vínculo, vida, humor e dados de estudo. As colunas de aparência são opcionais e adicionadas à tabela existente. Companheiros antigos recebem valores visuais padrão sem recriação de registros. Reiniciar uma vida preserva os acessórios, mas continua zerando o XP daquela vida conforme as regras anteriores.
- **Bolinha recuperável:** renderizada acima da barra lateral, em uma camada própria, com a posição limitada à área visível do conteúdo. Posições antigas atrás do menu são corrigidas ao abrir a página; abrir/recolher o menu e redimensionar a janela reajusta os limites. “Recuperar companheiro”, no menu e em Meu Nimbo, recolhe o painel e traz a bolinha para o canto inferior direito. Ela continua visível durante o cronômetro de estudo; em telas pequenas, a bolinha fica acima dele para não cobrir seus botões.
- XP, coleção, regras de metas e desbloqueio de outro companheiro no nível 13 são preservados. Só estudos, questões e revisões concedem XP; personalização é cosmética.

| Etapa | XP total | Guerreiro | Mago | Patrulheiro |
| --- | ---: | --- | --- | --- |
| 1 | 0 | Coruja Viajante | Coruja Viajante | Coruja Viajante |
| 2 | 200 | Aprendiz | Aprendiz | Aprendiz |
| 3 | 400 | Soldado | Mago | Batedor |
| 4 | 800 | Guardião da Vigília | Guardião das Runas | Sentinela do Bosque |
| 5 | 1.200 | Mestre de Batalha | Mestre Arcano | Mestre Rastreador |
| 6 | 2.400 | Comandante da Aurora | Arquimago da Aurora | Guardião do Horizonte |
| 7 | 4.000 | Lenda da Constância | Lenda da Constância | Lenda da Constância |

A progressão é definida em `backend/src/main/java/br/com/concursoti/companions/types/CompanionClass.java`; a personalização usa `PUT /api/pet/{id}/appearance`. O sprite e as opções de aparência ficam em `frontend/src/shared/components/pet/`. A avaliação dos conjuntos gratuitos e a documentação da arte em camadas baseada na referência enviada estão em [ASSETS.md](frontend/src/shared/components/pet/ASSETS.md).

Recursos da versão 5.10.2 preservados:

- Cards e painéis usam `Paper` do MUI, inclusive os indicadores e cards legados do Início, Edital, Questões, Caderno de erros, Materiais, Simulados, Agenda, Configurações e coleção do Nimbo. Sombra neutra e discreta dá profundidade sem alterar a cor branca do fundo. O padrão é ajustável em `frontend/src/shared/theme/surfaceStyles.js`.
- Flashcards próprios aceitam imagem na pergunta e na resposta, selecionada no dispositivo ou colada com Ctrl+V/⌘V. É possível usar texto, imagem ou ambos em cada lado. PNG/JPG/WEBP até 20 MB, com pré-visualização, troca e remoção. O envio precisa terminar antes de salvar; as imagens são armazenadas pelo mesmo serviço de anexos do caderno de erros. A imagem da resposta só aparece na revisão depois de revelada.
- Editar as imagens preserva o agendamento FSRS. A atualização adiciona duas colunas opcionais à tabela de cartões pessoais e mantém os cartões antigos.
- Bordas de cards, painéis, filtros e separadores em cinza neutro `#D0D0D0`, definido em `designColors.border`. Destaques de foco e erros de formulário continuam visíveis.
- Seções de página com respiro de 24 px; o grupo de filtros, indicadores e anotações do caderno recebeu espaçamento próprio.
- Os dois gráficos de “Estudo nos últimos 7 dias” dividem igualmente a largura disponível no computador e ficam empilhados em telas menores.

Recursos da versão 5.10.1 preservados:

- Indicadores de fechamento do dia, registros e metas concluídas seguem a paleta ativa. Verde/vermelho permanecem nas métricas de acertos e erros.
- “Por assunto”, em Questões, usa colunas alinhadas para acertos, erros, barras e percentuais, com disposição adaptada a telas menores.
- Barra lateral MUI sem rolagem horizontal. O botão de recolher/expandir alterna entre menu completo e ícones com dicas; a preferência é lembrada. A área de conteúdo aproveita o espaço liberado. No celular, permanece um menu sobreposto, com fechamento por botão, Escape ou toque fora.

Recursos da versão 5.10 preservados:

- **Flashcards próprios:** botão “Novo flashcard”, pergunta/resposta lado a lado e disciplina/assunto opcionais. Em “Meus flashcards”, edite ou exclua os cartões criados. Usam a mesma revisão FSRS, atalhos e desfazer dos erros vinculados, sem criar uma anotação no caderno. Editar preserva o agendamento e invalida a avaliação pendente de desfazer. Excluir remove somente aquele cartão pessoal e seu histórico.
- **Históricos de Estudar e Questões:** rolagem vertical com cabeçalho fixo, navegação por teclado e filtros “Por dia”, “Últimos 7 dias”, “Último mês” (30 dias incluindo hoje) e “Todo o histórico”. Na aba Questões, o período também atualiza as métricas e combina com os filtros de assunto, disciplina, acertos e datas personalizadas.
- **Nimbo recolhido:** bolinha arrastável com mouse ou toque, posição lembrada entre acessos e limitada ao espaço da tela. Clique para expandir; as setas do teclado também movem a bolinha quando ela está focada. Um arraste não abre o painel.
- **Cores centralizadas:** quatro paletas prontas, com a azul solicitada ativa e fundo branco em todas as páginas. Botões, campos, menu e gráficos usam os mesmos tokens. Acertos/erros preservam verde/vermelho para manter o significado das métricas.

### Como mudar as cores

Edite **`frontend/src/shared/theme/designColors.js`**. Troque `activePaletteName` por `ocean`, `forest`, `violet` ou `terracotta`, ou edite as quatro cores de uma paleta. A paleta `ocean` começa com:

| Papel | Cor |
| --- | --- |
| `dark` — texto e menu | `#1B262C` |
| `primary` — ações principais | `#0F4C75` |
| `accent` — destaques e séries de gráficos | `#3282B8` |
| `light` — superfícies e realces | `#BBE1FA` |
| `siteBackground` — fundo fixo | `#FFFFFF` |

As variações suaves são calculadas a partir da paleta; as bordas estruturais usam cinza neutro independente da paleta. As cores semânticas de sucesso, erro e atenção também estão nesse arquivo, em `statusColors`. A arte dos mascotes e cores de disciplinas já escolhidas pelo usuário permanecem próprias. Depois de alterar o arquivo, reconstrua o frontend (ou execute `docker compose up -d --build`).

A atualização cria a tabela `manual_flashcards` automaticamente pelo mecanismo de esquema já usado no projeto. As colunas e os agendamentos de revisão dos erros existentes são preservados. Limpar apenas o edital ou os assuntos mantém os cartões pessoais, retirando suas associações; “Excluir tudo” também exclui os cartões pessoais.

Recursos da versão 5.9 preservados:

- Desempenho: “Questões por dia” na primeira linha inteira e “Tempo de estudo por dia” na segunda. Gráficos com linhas suaves, cores consistentes, grade discreta e barras arredondadas. Um registro isolado continua visível; os demais pontos aparecem ao interagir.
- Início: barras agrupadas para tempo de teoria e questões, com a quantidade de questões resolvidas em outro gráfico de linha.
- Flashcards: pergunta e resposta lado a lado no computador. No celular, adaptam-se em uma coluna. A resposta continua escondida até ser revelada.
- Materiais: PDF, imagens, visualização de DOCX com formatação e vídeos do YouTube dentro do Nimbo. Botão “Tela cheia” amplia a leitura; Escape retorna ao tamanho normal sem fechar o material. O player do YouTube também oferece tela cheia nativa.
- Links do YouTube (watch, youtu.be, shorts e live) são reconhecidos ao cadastrar. Vídeos com incorporação desativada pelo autor mantêm o acesso pelo link externo. Links de documentos em servidores que bloqueiam incorporação/CORS podem exigir enviar o arquivo para o Nimbo.
- A visualização DOCX acontece no navegador, sem enviar o documento para serviços de terceiros. O editor de texto existente fica recolhido e opcional; salvar uma edição simples continua preservando o arquivo original para download. A representação visual pode variar em documentos com recursos avançados do Word.

Recursos da versão 5.8 preservados:

- **Fechamento do dia** no Início e na Agenda: metas diárias editáveis, tempo/questões/assuntos realizados, atividades planejadas/concluídas/pendentes, histórico de 14 dias e reagendamento em lote. Pode incluir pendências anteriores e escolher a data de destino. A operação inteira é cancelada se uma atividade mudou, já foi concluída ou conflita com um estudo no destino.
- **Flashcards** com filtro pesquisável por disciplina, Espaço para revelar, teclas 1–4 para avaliar e Z para desfazer a última avaliação da sessão. Desfazer restaura o estado e o histórico FSRS anteriores; revisões feitas em outra aba são protegidas por uma revisão numérica. Atalhos ficam inativos ao digitar ou abrir diálogos.
- **Nimbo** com expressões, movimentos e falas para fome, cansaço, tristeza, irritação, morte, neutralidade, felicidade e marcos de constância. Respeita a preferência de reduzir movimentos do sistema. A voz é opcional.

### Regras de metas e do Nimbo

As metas diárias iniciais dividem por sete as metas semanais de minutos e assuntos, arredondando para cima (mínimo de um minuto). Edite em **Fechamento do dia → Editar metas diárias**, inclusive a meta de questões. Zero desativa uma medida; ao menos uma precisa ser positiva. Alterações valem para hoje e os próximos dias. Essas metas são independentes dos objetivos semanais/mensais da agenda depois de criadas.

O horário de referência é **America/Fortaleza**. O dia atual fica em aberto até meia-noite. Dias encerrados têm metas e resultados preservados; edições retroativas não reescrevem resultados já fechados. O servidor contabiliza dias de ausência na próxima consulta, sem depender de o navegador ficar aberto. A contagem de cuidado começa no primeiro acesso da versão nova ou na adoção, sem punir dias anteriores à atualização.

| Resultado | Estado do Nimbo |
| --- | --- |
| Todas as metas configuradas atingidas | Feliz; soma um dia à sequência |
| Algum progresso, sem completar tudo | Neutro, sem fome/cansaço; interrompe as sequências positiva e negativa |
| 1 dia encerrado sem progresso | Com fome |
| 2 dias consecutivos sem progresso | Cansado |
| 3 dias consecutivos sem progresso | Triste pela manhã, irritado à tarde |
| 4 dias consecutivos sem progresso | Morre; precisa de recomeço explícito |
| 3 / 7 / 14 / 30 dias de metas completas | Orgulhoso / empolgado / radiante / lendário |

Um dia parcialmente cumprido interrompe a contagem de faltas. Progresso hoje neutraliza fome e cansaço, mas não revive um Nimbo já morto. Carinho, conversa, brincadeira e descanso fortalecem o vínculo e não substituem metas. A coleção inteira acompanha as metas, inclusive os companheiros inativos. Recomeçar zera XP, vínculo e sequência daquela vida, preservando recorde, número de vidas, XP da vida anterior e todos os estudos. O estado é calculado no backend; trocar de aba ou recarregar a página não muda as regras.

Os recursos anteriores permanecem: cronômetro contínuo entre páginas, planejamento de duas disciplinas por dia, gráficos de acertos/erros e novos erros automaticamente vinculados aos flashcards.

Aplicação local para concursos e organização pessoal. **Java 21 / Spring Boot 3.5, React 19, PostgreSQL 17 e Docker Compose**. Esta atualização preserva os recursos e dados da versão 5.4 e modifica o backend, frontend e o esquema de dados.

## O que há de novo

### 1. Revisão adaptativa com quatro níveis

O Nimbo agora agendará **uma próxima revisão ativa por assunto**, em vez de fixar 24h, 7 dias e 30 dias em todos os casos.

| Nível escolhido após estudar ou revisar | Intervalo da próxima revisão |
| --- | ---: |
| 1 — Não assimilei | 48h (2 dias) |
| 2 — Assimilei, mas vou esquecer logo | 7 dias |
| 3 — Assimilei bem | 14 dias |
| 4 — Domino o conhecimento | 42 dias |

Como usar:

1. Em **Meu edital**, marque **Teoria** de um assunto. O Nimbo pede o nível de assimilação e agenda a revisão.
2. Em **Estudar**, ao finalizar uma sessão de teoria vinculada a um assunto, você pode avaliar o aprendizado ou fechar a janela se ainda não concluiu o conteúdo.
3. Em **Revisões**, clique **Revisar** ou **Reestudar** (nível 1); depois de revisar, escolha novamente seu nível. A revisão é concluída e outra é agendada com a nova data.
4. No **Meu edital**, a tabela exibe nível de assimilação, próxima revisão, quantidade histórica de revisões, acertos/erros e tempos líquidos.

Nível 4 **não apaga revisões futuras**. Nível 1 recomenda reestudar a teoria. As classificações são *autoavaliações* do aluno, não inferências automáticas da taxa de acerto.

**Migração automática das revisões antigas:** na primeira inicialização da versão 5.5, os registros concluídos de 1/7/30 dias são preservados como histórico. As revisões antigas ainda pendentes são canceladas logicamente (`cancelled_at`) e substituídas por uma única revisão. Se o assunto nunca teve nível definido, o Nimbo utiliza temporariamente **nível 2 (sete dias)**; você pode alterá-lo em Meu edital. A data de referência é a data de conclusão da teoria ou da última revisão concluída, escolhendo a mais recente. Revisões que já estejam atrasadas continuam aparecendo como atrasadas. Esta migração é executada apenas uma vez por assunto para não desfazer uma limpeza de revisões feita posteriormente.

### 2. Agenda semanal e mensal que se conecta aos estudos

A agenda continua com atividades **pessoais, acadêmicas, de concurso, trabalho e saúde**, mas passa a mostrar também:

- **Estudos planejados**: assunto do edital, teoria ou questões, minutos previstos, quantidade de questões prevista e data; o horário é opcional.
- **Revisões automáticas**: aparecem no calendário de acordo com o ciclo de assimilação, sem gerar cópias como atividades.
- **Estudos realmente feitos**: tempo de teoria, tempo de questões, quantidade de questões e assuntos vêm diretamente dos registros originais. Se você estudou sem ter planejado, o registro aparece como **Realizado** no dia.
- **Meta por período**: ao entrar em Semana ou Mês, clique num indicador ou em **Editar metas** para definir horas, questões e assuntos. O valor zero significa “não definido”. A tela apresenta **realizado / meta**.
- **Sugestões de estudo**: clique **Sugestões** para ver até cinco blocos sugeridos a partir da prioridade dos assuntos e da disponibilidade aparente dos dias. As sugestões **só são gravadas quando você as confirma** e podem ser editadas depois.
- **Planejado × realizado por atividade**: um bloco de 45 minutos de teoria apresenta o tempo efetivo daquele assunto no mesmo dia. Um bloco de questões também mostra quantas questões já foram registradas. Apenas dados reais atendem a meta.

**Regra de confiabilidade:** um plano com assunto vinculado **não pode ser marcado manualmente como concluído**. Ele é realizado pelo cronômetro e pelo registro de questões. Tarefas pessoais e atividades livres continuam com checkbox manual. O sistema impede dois blocos com **mesmo assunto, mesmo tipo e mesma data**, para não contar a mesma sessão em dois planos diferentes. Um registro de questões com cronômetro soma a duração uma única vez, a partir de `study_sessions`.

**Distinção importante:** uma sessão sem assunto registrado entra nas horas totais do período, mas não é distribuída artificialmente entre os tópicos do edital. A agenda indica tempos e resultados conforme foram registrados; não cria horas fictícias.

## Atualizar sua instalação sem perder os dados

**Use a mesma pasta `concurso-ti` que já contém seus volumes.** O nome da pasta pode afetar o nome do projeto Docker Compose, portanto não inicie uma instalação paralela em outra pasta esperando encontrar seus dados anteriores automaticamente.

Na pasta anterior, com o PostgreSQL rodando, faça primeiro um backup:

```powershell
docker compose exec db sh -c "pg_dump -U concurso -d concurso_ti -Fc -f /tmp/nimbo-backup.dump"
docker compose cp db:/tmp/nimbo-backup.dump ./nimbo-backup-antes-5.5.dump
```

Depois copie o conteúdo da pasta `concurso-ti` deste ZIP **sobre o código anterior**, substituindo os arquivos. Em seguida:

```powershell
docker compose up -d --build
docker compose ps
docker compose logs --tail=80 api
```

Abra **http://localhost:3000**. A API também responde em `http://localhost:8080/api/health` após autenticação.

**NÃO execute `docker compose down -v`, `docker volume prune` nem apague os volumes** `postgres_data` e `uploads_data`. O banco preserva assuntos, questões, estudos, anexos, simulados e o Nimbo.

### O que muda no PostgreSQL

Hibernate (configurado com `ddl-auto: update` para uso pessoal local) adiciona:

- `topics.assimilation_level` e `topics.review_schedule_initialized`;
- `review_tasks.assimilation_level` e `review_tasks.cancelled_at`;
- `agenda_items.topic_id`, `agenda_items.study_kind` e `agenda_items.target_questions`;
- nova tabela `period_goals` (metas semanais/mensais);
- `daily_goal_settings` e `daily_goal_days` para metas diárias e resultados encerrados;
- campos de cuidado, sequências, morte e vidas anteriores em `pet_companions`;
- `error_notes.flashcard_undo_state` para desfazer a última avaliação do cartão.

Os registros antigos permanecem e são atribuídos à primeira conta mediante a chave de configuração. A autenticação e a separação entre contas estão incluídas; migrações destrutivas futuras devem ser versionadas.

## Instalação do zero

Com Docker Desktop instalado e rodando, abra o terminal na pasta `concurso-ti`:

```powershell
docker compose up -d --build
```

Acesse **http://localhost:3000**. O edital começa vazio para você importar seu próprio documento PDF/DOCX ou cadastrar disciplinas e assuntos manualmente.

## Rotas adicionais da API

- `GET/PUT /api/daily-progress`: resultado de hoje e metas `{ "targetMinutes":60, "targetQuestions":20, "targetTopics":1 }`.
- `POST /api/agenda/reschedule`: `{ "scheduledDate":"AAAA-MM-DD", "items":[{ "id":1, "expectedVersion":0 }] }`.
- `POST /api/flashcards/{id}/undo`: `{ "expectedRevision":1 }` restaura a avaliação anterior uma única vez.
- `POST /api/pet/{id}/restart`: inicia uma nova vida apenas para um Nimbo morto.

- `POST /api/topics/{id}/assimilate` com `{ "level": 1|2|3|4 }`: reavaliação da assimilação e reagendamento do assunto cuja teoria está concluída.
- `PATCH /api/reviews/{id}/complete` com `{ "level": 1|2|3|4 }`: conclui revisão e cria uma única próxima revisão.
- `GET /api/agenda/goals`: metas salvas.
- `PUT /api/agenda/goals`: salva `{ "periodType":"WEEK"|"MONTH", "periodStart":"AAAA-MM-DD", "targetMinutes":600, "targetQuestions":100, "targetTopics":5 }`. Semana inicia na segunda-feira e mês no dia 1.
- `POST/PUT /api/agenda`: opcionalmente recebe `topicId`, `studyKind:"THEORY"|"QUESTIONS"`, `targetQuestions` para vincular uma atividade de concurso a resultados reais.

## Verificações e limitações

- Sintaxe dos arquivos Java (via parser do JDK 21) analisada.
- Sintaxe JavaScript/JSX (via parser TypeScript) e CSS (tinycss2) analisada.
- **7 testes de regras de cálculo do frontend passaram** (`cd frontend; npm run test:logic`).
- Há testes Java novos para revisão, metas e migração, mas **não foi possível executar Maven nem o build Vite completo neste ambiente** porque as dependências de Maven/npm não estavam disponíveis e o acesso à rede estava bloqueado. A primeira compilação e a verificação visual ainda precisam acontecer no Docker do usuário.

Veja `docs/VALIDACAO-5.5.md` para uma sequência de testes após a atualização. Documentação anterior: `docs/README-HISTORICO-ATE-5.4.md`.

## Organização do código

O frontend usa React e Material UI. `src/shared` reúne componentes reutilizados, serviços HTTP, utilitários e tema. `src/pages/<pagina>` contém a página, seus hooks, componentes e utilitários locais quando necessários. As regras visuais existentes são mantidas em CSS-in-JS no `GlobalStyles` do MUI. Os gráficos de cobertura e prioridades usam MUI X Charts.

O backend é um monólito modular. Cada funcionalidade possui seus pacotes de controllers, services, entities e repositories. Os controllers extraídos delegam os casos de uso aos services, com injeção pelo construtor. Os módulos ainda compartilham relacionamentos JPA e algumas dependências de persistência entre funcionalidades.

Classes e componentes usam PascalCase. Funções e variáveis usam camelCase. Para formatar o frontend, execute `npm run format` em `frontend`. Para validar, execute `npm run build`, `npm run test:logic` e `mvn test` em `backend`, usando JDK 21.


### Agenda e revisões dos erros

A agenda permite concluir e reabrir atividades e blocos de estudo, mover pendências entre dias pela alça de arrastar ou pelo menu Mover, buscar atividades e filtrar pendentes/concluídas. Prioridade e atraso aparecem nos cartões. A conclusão manual é persistida e não cria registros de tempo ou questões. O quadro semanal tem rolagem horizontal para manter os títulos legíveis em telas menores.

Em Desempenho, as disciplinas podem ser comparadas por cobertura, taxa de acerto, horas estudadas e prioridade. Os detalhes e ajustes ficam na disciplina selecionada.

Em Caderno de erros → Flashcards, cada erro existente vira um cartão. A pergunta usa a pegadinha e a resposta usa a explicação correta, incluindo as imagens cadastradas. O backend usa Java-FSRS 1.0.0, com retenção desejada de 90%, aprendizagem em 1 e 10 minutos e reaprendizagem em 10 minutos. Os parâmetros são os padrões da biblioteca. A variação aleatória dos intervalos está desativada. Estado e histórico são persistidos junto ao erro, e avaliações concorrentes são rejeitadas. O otimizador automático de parâmetros do Anki não faz parte desta implementação.

Os novos campos são adicionados pela configuração existente `ddl-auto: update`. Validação do frontend inclui `npm run test:ui`, `npm run test:logic` e `npm run build`.
