# Arte da coruja

A base do personagem reproduz a referência de coruja azul fornecida pelo usuário para o Nimbo, convertida em geometria vetorial editável sobre uma grade de 51 × 73 pixels. A paleta indexada preserva o contorno, o rosto em três quartos e os detalhes do cachecol e da bolsa da imagem enviada. Não se atribui uma licença de terceiros à referência fornecida. As penas, rosto, asas, cachecol, acessórios e equipamentos são camadas independentes. Os pixels permanecem nítidos com `shapeRendering="crispEdges"` e movimentos em passos. A arte é local, sem requisições de imagens a terceiros durante o uso.

Arquivos principais:

- `art/owlReferencePixels.js`: geometria da referência separada em camadas e 24 cores.
- `art/referencePalette.js`: recoloração das famílias de penas e cachecol sem alterar os outros materiais.
- `PixelOwl.jsx`: composição, articulações, bolsa, cachecol e efeitos de humor.
- `owlPoses.js`: sete poses por caminho, separadas das animações para preservar a postura da classe.
- `PixelOwlFace.jsx`: olhos com base permanente, pálpebras coloridas sobrepostas e expressões. A piscada nunca remove a região que preenche os olhos.
- `OwlEquipment.jsx`: equipamentos dos três caminhos e acessórios opcionais.
- `equipment/AdvancedWarrior.jsx` e `equipment/AdvancedRanger.jsx`: etapas 6 e 7 adaptadas às duas referências adicionais enviadas pelo usuário. Guerreiro azul/prata com capa vermelha e escudo heráldico; arqueiro verde/couro com arco de madeira e aljava. As outras etapas e o Mago mantêm a arte anterior. Cores de cachecol personalizadas continuam influenciando os tecidos.
- `owlAppearance.js`: cores, opções do editor e nomes das classes para prévias.
- `petMotion.js`: keyframes de respiração, piscadas e gestos por articulação, mantendo os pivôs das poses.
- `useOwlGesture.js`: sequências embaralhadas sem repetição consecutiva, intervalos variáveis e pausa com aba oculta, personagem fora da tela ou movimento reduzido.

Os equipamentos originais são geometria adicional em camadas; o guarda-roupa também oferece sprites CC0 incorporados localmente. O rosto permanece visível; os equipamentos crescem em presença da terceira à sétima classe. Nenhuma imagem remota ou pacote externo é carregado durante o uso.

## Conjuntos avaliados em 20/11/2026

- [Tiny Dungeon — Kenney](https://kenney-assets.itch.io/tiny-dungeon): gratuito, CC0, com personagens, itens e armas em tiles de 16 × 16. A licença permite o uso em projetos comerciais. É uma alternativa para ícones de inventário, mas não fornece a coruja em camadas nem a proporção da referência. Não foi incorporado nesta versão.
- [Owlpack — SeethingSwarm](https://seethingswarm.itch.io/owlpack): coruja com animações, porém pago e com restrição à distribuição dos arquivos individuais. Não foi incorporado.

A base continua em código para manter o visual da referência e permitir recoloração. Os dois conjuntos acima não foram incorporados. Na versão 5.18.0, o guarda-roupa passou a incluir sprites do export CC0 do Crawl Stone Soup, conforme descrito abaixo.

## Continuidade nas animações (5.14.0)

`OwlBodyFoundation.jsx` preenche a anatomia por trás das peças recortadas: pescoço, tronco e articulações superiores das pernas. Essa base permanece presente em todas as classes e acessórios. As junções das pernas acompanham as poses dos pés, sobrepondo-se ao tronco durante a respiração. As cores vêm da mesma paleta personalizável do sprite. A base do pescoço também cobre o espaço revelado ao inclinar a cabeça e ajustar o cachecol, sem alterar o rosto de referência.

## Cenas de cuidado (5.15.0)

`OwlCareProps.jsx` acrescenta livro, páginas, pizza, migalhas, cobertor, letras de sono e confetes na grade original. `owlCareMotion.js` anima leitura, mordidas, respiração e comemoração. O treino usa os óculos editáveis existentes; durante as cenas de cuidado, armas e acessórios que atrapalhariam as ações ficam temporariamente ocultos. Nenhuma classe ou personalização é alterada no banco. A preferência de movimento reduzido é respeitada.

## Guarda-roupa CC0 (5.18.0)

101 acessórios prontos do Crawl Stone Soup/RLTiles são incorporados como PNGs transparentes, com licença, origem fixada e hashes em [art/accessories/ATTRIBUTION.md](art/accessories/ATTRIBUTION.md). O catálogo é agrupado em cabeça, corpo, arma e escudo ou objeto. `SpriteAccessory.jsx` enquadra a imagem sem modificar seus bytes; `spriteAccessories.js` valida o slot. A cabeça segue o pescoço, a capa segue o corpo e as armas seguem os movimentos dos equipamentos. O rosto e as bases anatômicas permanecem presentes. As sete evoluções continuam usando suas próprias armaduras e poses.

As novas cores dos sprites são originais do pacote, não recoloridas pelo seletor de penas/cachecol. `AUTO` mantém a evolução do equipamento da classe, `NONE` retira arma/escudo, e cada slot pode receber uma escolha independente. Armas e escudos ficam guardados durante treino, comida e sono; chapéus dão lugar aos óculos no treino e são retirados no sono, retornando sem alterar a aparência salva.

## Robôs em pixel art

Os visuais são adaptações desenhadas a partir da imagem de **[MegaRed225 — Robot Masters (32-Bit style)](https://www.deviantart.com/megared225/art/32-Bit-Style-Sprites-Attept-628432662)** fornecida na conversa. O autor pede crédito pelo uso. A galeria e a coleção exibem esse crédito com um link para a obra. O desenho foi refeito a partir da referência visível. Os nomes em português, os movimentos e os objetos de cuidado são adaptações para o Nimbo. A licença CC0 de outros pacotes não se aplica aos robôs.

O arquivo local `art/robots.png` mede 400 × 1120 pixels. Cada linha contém cinco células de 80 × 80, na ordem fundo ou peça traseira, corpo, braço esquerdo da imagem, braço direito e cabeça. Células sem peça são transparentes. As linhas seguem a ordem de `robotIds` e as três últimas guardam poses alternativas de Geada, Jade e Órbita. Os pivôs e o enquadramento ficam em `PixelRobot.jsx`. As animações em passos respeitam a preferência por movimento reduzido.
