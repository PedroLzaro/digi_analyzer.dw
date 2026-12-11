# Digi Analyzer
## Integrantes:
Rafael Victor Cabral de Azevêdo
Pedro Lázaro de Araújo Dantas
Vinícius Morais de Araújo
Reylton de Lira Tavares
## site:

Site de consulta de Digimons (a "Pokédex" do mundo Digimon), feito só com HTML, CSS e JavaScript.
Os dados vêm da API https://digi-api.com/.

## Como usar
Abra o `html/index.html` no navegador.

## Funcionalidades
- Lista paginada de Digimons, com busca por **nome** ou **ID**
- Página de detalhe com nível, tipo, atributo, áreas, lançamento, habilidades e descrição
- **Anterior / Próximo** e **Me surpreenda** (aleatório) na página de detalhe; "Me surpreenda" também na lista
- **Ordenação** por nome, ID, nível e lançamento (clicar de novo inverte a direção)
- **Filtros** por nível, tipo e atributo (combináveis entre si e com a busca)
- Estado de carregamento e tratamento de erros (sem internet, erro da API, Digimon não encontrado)

## Como os dados são tratados
- Nível e atributo: filtrados pela própria API (`?level=` e `?attribute=`)
- Tipo e lançamento: a lista da API não traz esses dados, então o JavaScript consulta o detalhe de cada
  Digimon (8 requisições ao mesmo tempo) e guarda em cache no `localStorage`; só demora na primeira vez
