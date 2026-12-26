// Níveis do Quebra-cabeça por faixa (0: 3–4 anos, 1: 5–6, 2: 7–8). Ids estáveis (o progresso usa o id).
// Cada nível = 1 tabuleiro grande ou alguns pequenos (`telas`), para durar de 1 a 2 minutos.
//
//   mec: 'encaixe'  itens (3–5 por tabuleiro), tema (fazenda | frutas | brinquedos | mar | selva | misto)
//   mec: 'imagem'   grade [colunas, linhas], recorte ('reto' | 'encaixe'), guia ('clara' | 'fraca' | 'nenhuma')
//   mec: 'metades'  bichos (3–4 por tabuleiro)
//   mec: 'falta'    grade, recorte, opcoes (3–4); telas = quantas perguntas
//   mec: 'tangram'  figuras (sorteadas), linhas (true: mostra o contorno de cada forma),
//                   giro (0: sem giro; 90: toque na peça gira 90°). Figuras '*-inteir*': silhueta sem divisões.

const enc = (id, nome, itens, tema, telas = 3) => ({ id, nome, mec: 'encaixe', itens, tema, telas });
const img = (id, nome, grade, telas = 1, recorte = 'reto', guia = 'clara') => ({ id, nome, mec: 'imagem', grade, telas, recorte, guia });
const met = (id, nome, bichos, telas = 2, grupo = 'todos') => ({ id, nome, mec: 'metades', bichos, telas, grupo });
const fal = (id, nome, grade, opcoes, recorte = 'reto', telas = 4) => ({ id, nome, mec: 'falta', grade, opcoes, recorte, telas });
const tan = (id, nome, figuras, linhas, telas = 3, giro = 0) => ({ id, nome, mec: 'tangram', figuras, linhas, telas, giro });

export const NIVEIS = [
  // ---------------- 3 e 4 anos ----------------
  [
    enc('encaixe-fazenda-3', 'Encaixe: bichos da fazenda', 3, 'fazenda'),
    img('figura-2', 'Figura de 2 peças', [2, 1], 3),
    met('metades-3', 'Junta as metades', 3, 2, 'faceis'),
    enc('encaixe-frutas-3', 'Encaixe: frutas', 3, 'frutas'),
    img('figura-4', 'Figura de 4 peças', [2, 2], 2),
    enc('encaixe-brinquedos-4', 'Encaixe: brinquedos', 4, 'brinquedos'),
    met('metades-3-bichos', 'Metades dos bichos', 3, 3),
    img('figura-4-b', 'Figura em 4 tiras', [4, 1], 3),
    enc('encaixe-mar-4', 'Encaixe: bichos do mar', 4, 'mar'),
    img('figura-6', 'Figura de 6 peças', [3, 2], 2),
    met('metades-4', 'Quatro bichos pela metade', 4, 2, 'faceis'),
    enc('encaixe-selva-5', 'Encaixe: bichos da selva', 5, 'selva', 2),
    img('figura-6-b', 'Figura de 6 peças em pé', [2, 3], 2),
    met('metades-4-b', 'Metades misturadas', 4, 3),
    enc('encaixe-misto-5', 'Encaixe: grande mistura', 5, 'misto', 2),
    img('figura-9', 'Figura de 9 peças', [3, 3], 1),
  ],
  // ---------------- 5 e 6 anos ----------------
  [
    img('figura-4', 'Figura de 4 peças', [2, 2], 2),
    met('metades-4', 'Junta as metades', 4, 2),
    img('figura-6', 'Figura de 6 peças', [3, 2], 2),
    fal('falta-6', 'Qual peça falta?', [3, 2], 3),
    img('figura-9', 'Figura de 9 peças', [3, 3], 1),
    met('metades-4-b', 'Cinco bichos pela metade', 5, 2),
    img('encaixe-6', 'Peças de encaixe: 6', [3, 2], 2, 'encaixe'),
    fal('falta-9', 'Qual peça falta? (9)', [3, 3], 3),
    img('encaixe-9', 'Peças de encaixe: 9', [3, 3], 1, 'encaixe'),
    met('metades-4-c', 'Metades difíceis', 4, 3, 'parecidos'),
    fal('falta-9-4', 'Qual peça falta? 4 opções', [3, 3], 4),
    img('figura-12', 'Figura de 12 peças', [4, 3], 1),
    fal('falta-encaixe-9', 'Qual peça de encaixe falta?', [3, 3], 4, 'encaixe'),
    img('encaixe-12', 'Peças de encaixe: 12', [4, 3], 1, 'encaixe'),
    img('encaixe-9-duplo', 'Dois de 9, ajuda fraquinha', [3, 3], 2, 'encaixe', 'fraca'),
    fal('falta-12', 'Qual peça falta? (12)', [4, 3], 4, 'encaixe'),
    img('encaixe-12-final', 'Grande quebra-cabeça de 16', [4, 4], 1, 'encaixe'),
  ],
  // ---------------- 7 e 8 anos ----------------
  [
    img('encaixe-9', 'Peças de encaixe: 9', [3, 3], 1, 'encaixe'),
    fal('falta-9', 'Qual peça falta?', [3, 3], 4, 'encaixe'),
    tan('tangram-formas', 'Formas: monta a figura', ['sorvete', 'pinheiro', 'barco'], true),
    img('encaixe-12', 'Peças de encaixe: 12', [4, 3], 1, 'encaixe'),
    fal('falta-12', 'Qual peça falta? (12)', [4, 3], 4, 'encaixe'),
    tan('tangram-formas-2', 'Formas: mais figuras', ['peixe', 'carro', 'casa'], true),
    img('encaixe-12-fraca', '12 peças, ajuda fraquinha', [4, 3], 1, 'encaixe', 'fraca'),
    img('encaixe-16', 'Peças de encaixe: 16', [4, 4], 1, 'encaixe'),
    tan('tangram-sombra', 'Formas pela sombra', ['sorvete', 'pinheiro', 'barco', 'peixe'], false),
    fal('falta-16', 'Qual peça falta? (16)', [4, 4], 4, 'encaixe'),
    img('encaixe-12-sem-guia', '12 peças sem ajuda', [4, 3], 1, 'encaixe', 'nenhuma'),
    tan('tangram-sombra-2', 'Formas pela sombra 2', ['carro', 'casa', 'foguete', 'robo'], false),
    tan('tangram-inteiro', 'Sombra inteira', ['casa-inteira', 'peixe-inteiro', 'gato-inteiro'], false),
    img('encaixe-16-fraca', '16 peças, ajuda fraquinha', [4, 4], 1, 'encaixe', 'fraca'),
    tan('tangram-giro', 'Gira as formas', ['casa-inteira', 'peixe-inteiro', 'gato-inteiro', 'foguete-inteiro'], false, 3, 90),
    fal('falta-16-b', 'Qual peça falta? 5 opções', [4, 4], 5, 'encaixe', 5),
    tan('tangram-desafio', 'Formas: desafio com giro', ['barco-inteiro', 'foguete-inteiro', 'trem-inteiro'], false, 3, 90),
    img('encaixe-16-sem-guia', '16 peças sem ajuda', [4, 4], 1, 'encaixe', 'nenhuma'),
    img('grande-desafio', 'Grande desafio: 20 peças', [5, 4], 1, 'encaixe', 'nenhuma'),
  ],
];

export function niveisDaFaixa(faixa) {
  const f = Math.max(0, Math.min(2, faixa | 0));
  return NIVEIS[f].map((n) => ({ ...n }));
}

/** quantas peças o nível tem ao todo (para a barrinha de progresso) */
export function pecasPorTela(n) {
  switch (n.mec) {
    case 'encaixe': return n.itens;
    case 'imagem': return n.grade[0] * n.grade[1];
    case 'metades': return n.bichos;
    case 'falta': return 1;
    default: return 0; // tangram: depende da figura
  }
}
