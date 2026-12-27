# Sprites gratuitos do guarda-roupa

Os 101 PNGs deste diretório vêm do export oficial **Crawl Stone Soup / RLTiles**, distribuído sob **CC0 1.0 Universal**. São artes prontas; não foram geradas por IA nem redesenhadas para esta versão.

- Origem: [crawl/tiles](https://github.com/crawl/tiles/blob/a6ea1655db5c044829d9eea19a232fa6fcac87b0/README.md).
- Versão fixada: `a6ea1655db5c044829d9eea19a232fa6fcac87b0`, pasta `releases/Nov-2015/player/`.
- Licença: [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/), [texto legal](https://creativecommons.org/publicdomain/zero/1.0/legalcode).
- Créditos: [artistas que autorizaram CC0](https://github.com/crawl/tiles/blob/a6ea1655db5c044829d9eea19a232fa6fcac87b0/ARTISTS.md) e equipe RLTiles/Crawl Stone Soup.
- Exclusões: [tiles de licença desconhecida](https://github.com/crawl/tiles/blob/a6ea1655db5c044829d9eea19a232fa6fcac87b0/TILES_UNDER_UNKNOWN_LICENSE.md). Nenhuma peça foi obtida fora do export CC0; os caminhos selecionados não constam dessa lista.

`catalog.json` contém 43 peças de cabeça, 11 capas, 27 armas e 20 escudos e objetos. Cada entrada registra nome, slot, caminho original, hash Git do arquivo, retângulo visível, posição na coruja e o PNG original em data URL. Os bytes do PNG são preservados e sua integridade é conferida pelos testes. Cada imagem usa uma tela transparente de 32 × 32 pixels; apenas seu enquadramento e escala mudam na composição SVG. O jogo funciona sem buscar imagens externas.

Os direitos deste pacote não se estendem à referência de coruja fornecida pelo usuário nem às outras artes do Nimbo. A lista de artistas do projeto é coletiva; não atribuímos uma peça a um artista específico sem documentação correspondente.

## Manutenção

1. Escolha somente arquivos do export com licença confirmada e verifique suas exclusões.
2. Inclua os bytes originais, o caminho e SHA do blob no catálogo. Use IDs únicos de até 16 caracteres e o slot correto.
3. Ajuste `bounds` ao conteúdo transparente e `placement` à grade da coruja, mantendo rosto, asas e animações livres.
4. Atualize a lista correspondente em `companions/types/CompanionAccessories.java`.
5. Execute `owlAccessories.test.jsx`, os testes Java de aparência/isolamento e confira visualmente a composição nas sete evoluções e nas cenas de cuidado.
