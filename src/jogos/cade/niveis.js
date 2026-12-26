// Níveis do Cadê?  modo: 'cade' (um de cada vez) | 'sombra' (várias sombras, em qualquer ordem) | 'todos' (todos os iguais)
//   | 'pista' (acha um bicho que voa)   cena: id em cenas.js   figuras: quantas aparecem   alvos: quantas procurar
//   escondidas: quantas ficam atrás de moita, pedra ou caixa   largo: cenário maior que a tela (arrasta para o lado)
const n = (id, nome, modo, cena, figuras, alvos, escondidas = 0, extra = {}) => ({ id, nome, modo, cena, figuras, alvos, escondidas, ...extra });
export const NIVEIS = [
  [
    n('fazenda-1', 'Cadê? Na fazenda', 'cade', 'fazenda', 6, 4),
    n('mar-1', 'Cadê? No fundo do mar', 'cade', 'mar', 6, 4, 2),
    n('quarto-1', 'Cadê? No quarto', 'cade', 'quarto', 7, 4, 2),
    n('patos', 'Acha todos na fazenda', 'todos', 'fazenda', 7, 3, 1),
    n('floresta-1', 'Cadê? Na floresta', 'cade', 'floresta', 7, 5, 3),
    n('sombra-1', 'Sombras na cozinha', 'sombra', 'cozinha', 7, 3, 1),
    n('praia-1', 'Cadê? Na praia', 'cade', 'praia', 8, 5, 3),
    n('mar-todos', 'Acha todos no mar', 'todos', 'mar', 8, 4, 2),
    n('neve-1', 'Cadê? Na neve', 'cade', 'neve', 8, 5, 4),
    n('sombra-2', 'Sombras na fazenda', 'sombra', 'fazenda', 8, 4, 2),
    n('cidade-1', 'Cadê? Na cidade', 'cade', 'cidade', 9, 5, 4),
    n('cozinha-todos', 'Acha todas na cozinha', 'todos', 'cozinha', 9, 4, 3),
  ],
  [
    n('fazenda-2', 'Cadê? Na fazenda', 'cade', 'fazenda', 9, 5, 3),
    n('sombra-mar', 'Sombras no mar', 'sombra', 'mar', 9, 4, 3),
    n('pista-floresta', 'Pistas na floresta', 'pista', 'floresta', 9, 4, 3, { pistas: ['voa', 'penas', 'quatro'] }),
    n('quarto-largo', 'O quartão', 'cade', 'quarto', 13, 5, 5, { largo: 2 }),
    n('cidade-todos', 'Acha todos na cidade', 'todos', 'cidade', 11, 5, 4),
    n('pista-cozinha', 'Pistas na cozinha', 'pista', 'cozinha', 10, 4, 3, { pistas: ['fruta'] }),
    n('praia-largo', 'A praia grande', 'cade', 'praia', 14, 5, 6, { largo: 2 }),
    n('sombra-neve', 'Sombras na neve', 'sombra', 'neve', 11, 5, 4),
    n('floresta-largo', 'A floresta grande', 'cade', 'floresta', 15, 6, 7, { largo: 2 }),
    n('pista-cidade', 'Pistas na cidade', 'pista', 'cidade', 11, 4, 4, { pistas: ['rodas', 'quatro'] }),
    n('mar-largo', 'O mar inteiro', 'todos', 'mar', 15, 6, 6, { largo: 2 }),
    n('fazenda-largo', 'A fazenda inteira', 'sombra', 'fazenda', 15, 6, 7, { largo: 2 }),
  ],
  [
    n('floresta-3', 'Sombras na floresta', 'sombra', 'floresta', 12, 5, 6),
    n('pista-fazenda', 'Pistas na fazenda', 'pista', 'fazenda', 11, 5, 5, { pistas: ['voa', 'penas', 'quatro'] }),
    n('cidade-largo', 'A cidade grande', 'cade', 'cidade', 18, 6, 9, { largo: 2 }),
    n('cozinha-todos-3', 'Acha todas na cozinha', 'todos', 'cozinha', 14, 7, 6),
    n('mar-sombra-largo', 'Sombras no mar inteiro', 'sombra', 'mar', 14, 6, 9, { largo: 2 }),
    n('pista-quarto', 'Pistas no quarto', 'pista', 'quarto', 12, 4, 6, { pistas: ['vestir', 'rodas', 'musica'] }),
    n('neve-largo', 'A neve inteira', 'cade', 'neve', 16, 6, 10, { largo: 2 }),
    n('fazenda-todos-3', 'Acha todos na fazenda', 'todos', 'fazenda', 18, 8, 9, { largo: 2 }),
    n('pista-neve', 'Pistas na neve', 'pista', 'neve', 12, 5, 7, { pistas: ['vestir', 'penas', 'quatro'] }),
    n('praia-sombra-largo', 'Sombras na praia', 'sombra', 'praia', 18, 7, 10, { largo: 2 }),
    n('floresta-todos-3', 'Acha todos na floresta', 'todos', 'floresta', 20, 8, 12, { largo: 2 }),
    n('quarto-3', 'O quarto bagunçado', 'sombra', 'quarto', 20, 8, 12, { largo: 2 }),
  ],
];
export const niveisDaFaixa = (f) => NIVEIS[Math.max(0, Math.min(2, f | 0))].map((x) => ({ ...x }));
