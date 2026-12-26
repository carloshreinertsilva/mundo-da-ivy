// Níveis do jogo Letras, por faixa de idade (0: 3–4, 1: 5–6, 2: 7–8).
// Cada nível: { id, nome, tipos: [...], ...parâmetros }
//   tipos      'rima' | 'intruso' (rimas.js; faceis: só palavras bem conhecidas) | 'estourar' | 'comeca' | 'quem' | 'par' | 'falta' | 'montar' | 'ordem' | 'soletrar'
//   letras     letras usadas como alvo (e, se `pool` faltar, também como distratoras)
//   pool       letras que aparecem nos balões além do alvo (estourar)
//   caixa      'maiuscula' | 'minuscula' | 'ambas'  (como as letras aparecem)
//   opcoes     quantas opções de resposta · n: quantos pares (par)
//   estouros   quantos balões certos para completar um desafio (estourar)
//   tamanhos   [mín, máx] letras da palavra · acento: false | true | 'misto'
//   posicao    'inicial' | 'vogal' | 'qualquer' (falta) · primeira: a 1ª letra já vem pronta (montar)
//   extras     blocos a mais, que não são da palavra (montar) · modo 'depois' | 'antes' | 'misto' (ordem)
//   letrasBalao / poolBalao   letras só para os balões, sem figura (ex.: K, W, Y na faixa 1)
// Os 3 primeiros de cada faixa são grátis (a trilha cuida do cadeado). Ids estáveis: não renomeie.

import { ALFABETO } from './letras.js';

// letras com figuras boas (sem H/K/W/X/Y, que ficam para os níveis de "letras difíceis")
const COMUNS = ALFABETO.filter((l) => !'HKWXY'.includes(l));
const DIFICEIS = ['H', 'K', 'W', 'X', 'Y', 'Z', 'Q', 'J'];

export const NIVEIS = [
  // ---------------- 3 e 4 anos: maiúsculas grandes, poucas letras bem diferentes ----------------
  [
    { id: 'estoura-a-o', nome: 'Estoura o A e o O', tipos: ['estourar'], letras: ['A', 'O'], pool: ['A', 'O', 'M', 'B'] },
    { id: 'comeca-a-o-m', nome: 'Começa com A, O ou M?', tipos: ['comeca'], letras: ['A', 'O', 'M'], opcoes: 2 },
    { id: 'quem-a-o-m', nome: 'Quem começa com A, O, M?', tipos: ['quem'], letras: ['A', 'O', 'M'] },
    { id: 'estoura-m-b', nome: 'Estoura o M e o B', tipos: ['estourar'], letras: ['M', 'B'], pool: ['A', 'O', 'M', 'B', 'E'] },
    { id: 'comeca-a-o-m-b', nome: 'Começa com A, O, M ou B?', tipos: ['comeca'], letras: ['A', 'O', 'M', 'B'], opcoes: 2 },
    { id: 'rima-1', nome: 'O que rima?', tipos: ['rima'], faceis: true, opcoes: 2 },
    { id: 'quem-a-o-m-b', nome: 'Quem começa com A, O, M, B?', tipos: ['quem'], letras: ['A', 'O', 'M', 'B'] },
    { id: 'estoura-vogais', nome: 'Estoura as vogais', tipos: ['estourar'], letras: ['A', 'E', 'I', 'O', 'U'], pool: ['A', 'E', 'I', 'O', 'U', 'M', 'B'] },
    { id: 'comeca-vogais', nome: 'Vogais: com que letra começa?', tipos: ['comeca'], letras: ['A', 'E', 'I', 'O', 'U'] },
    { id: 'quem-vogais', nome: 'Vogais: quem começa?', tipos: ['quem'], letras: ['A', 'E', 'I', 'O', 'U'] },
    { id: 'estoura-p-s-t', nome: 'Estoura o P, o S e o T', tipos: ['estourar'], letras: ['P', 'S', 'T'], pool: ['P', 'S', 'T', 'A', 'O', 'M'] },
    { id: 'comeca-p-s-t', nome: 'Começa com P, S ou T?', tipos: ['comeca'], letras: ['P', 'S', 'T', 'A', 'O'] },
    { id: 'quem-p-s-t', nome: 'Quem começa com P, S, T?', tipos: ['quem'], letras: ['P', 'S', 'T', 'A', 'M'] },
    { id: 'rima-2', nome: 'O que rima? (3 figuras)', tipos: ['rima'], faceis: true, opcoes: 3 },
    { id: 'estoura-l-v-r', nome: 'Estoura o L, o V e o R', tipos: ['estourar'], letras: ['L', 'V', 'R'], pool: ['L', 'V', 'R', 'O', 'S', 'B'] },
    { id: 'comeca-mistura', nome: 'Com que letra começa? (mistura)', tipos: ['comeca'], letras: ['A', 'B', 'E', 'L', 'M', 'O', 'P', 'S', 'T', 'U', 'V'] },
    { id: 'quem-mistura', nome: 'Quem começa? (mistura)', tipos: ['quem'], letras: ['A', 'B', 'E', 'L', 'M', 'O', 'P', 'R', 'S', 'T', 'U', 'V'] },
    { id: 'festa-letras', nome: 'Festa das letras', tipos: ['estourar', 'comeca', 'quem'], letras: ['A', 'B', 'E', 'M', 'O', 'P', 'S', 'U'], pool: ['A', 'B', 'E', 'M', 'O', 'P', 'S', 'U'], desafios: 6 },
  ],
  // ---------------- 5 e 6 anos: o alfabeto todo, minúsculas, primeiras palavras ----------------
  [
    { id: 'comeca-consoantes', nome: 'Com que letra começa?', tipos: ['comeca'], letras: ['B', 'C', 'D', 'F', 'G', 'J', 'L', 'N', 'P', 'R', 'T', 'V'] },
    { id: 'quem-consoantes', nome: 'Quem começa com...?', tipos: ['quem'], letras: ['B', 'C', 'D', 'F', 'G', 'J', 'L', 'N', 'P', 'R', 'T', 'V'] },
    { id: 'estoura-grande-pequena', nome: 'Estoura grande e pequena', tipos: ['estourar'], caixa: 'ambas', letras: ['A', 'E', 'O', 'M', 'B'], pool: ['A', 'E', 'O', 'M', 'B', 'S', 'T', 'L'] },
    { id: 'par-vogais', nome: 'Liga: vogais grandes e pequenas', tipos: ['par'], letras: ['A', 'E', 'I', 'O', 'U'], n: 3 },
    { id: 'rima-3', nome: 'O que rima?', tipos: ['rima'], faceis: true, opcoes: 3 },
    { id: 'comeca-minusculas', nome: 'Começa com... (letra pequena)', tipos: ['comeca'], caixa: 'minuscula', letras: COMUNS },
    { id: 'falta-primeira', nome: 'Que letra falta? (a primeira)', tipos: ['falta'], posicao: 'inicial', tamanhos: [3, 4] },
    { id: 'par-consoantes', nome: 'Liga: consoantes', tipos: ['par'], letras: ['B', 'D', 'F', 'G', 'M', 'N', 'R', 'T'], n: 3 },
    { id: 'estoura-b-d-p', nome: 'Estoura o b, o d e o p', tipos: ['estourar'], caixa: 'minuscula', letras: ['B', 'D', 'P'], pool: ['B', 'D', 'P', 'Q', 'O', 'A'] },
    { id: 'quem-alfabeto', nome: 'Quem começa? (alfabeto)', tipos: ['quem'], caixa: 'ambas', letras: COMUNS },
    { id: 'rima-intruso', nome: 'Qual não rima?', tipos: ['intruso'], opcoes: 3 },
    { id: 'monta-3', nome: 'Monta a palavra (3 letras)', tipos: ['montar'], tamanhos: [3, 3], primeira: true },
    { id: 'falta-vogal', nome: 'Que vogal falta?', tipos: ['falta'], posicao: 'vogal', tamanhos: [4, 5] },
    { id: 'comeca-alfabeto', nome: 'Com que letra começa? (alfabeto)', tipos: ['comeca'], caixa: 'ambas', letras: COMUNS, opcoes: 4 },
    { id: 'par-alfabeto', nome: 'Liga: todas as letras', tipos: ['par'], letras: COMUNS, n: 4 },
    { id: 'rima-mistura', nome: 'Festa das rimas', tipos: ['rima', 'intruso'], opcoes: 3 },
    { id: 'estoura-alfabeto', nome: 'Estoura grande e pequena (alfabeto)', tipos: ['estourar'], caixa: 'ambas', letras: COMUNS, estouros: 4 },
    { id: 'monta-4', nome: 'Monta a palavra (4 letras)', tipos: ['montar'], tamanhos: [4, 4], primeira: true },
    // K, W e Y: só reconhecer a letra nos balões (kiwi, waffle e yoga confundem); figuras com H, X, Z, Q, J
    { id: 'letras-dificeis', nome: 'Letras diferentes: H, K, W, X, Y...', tipos: ['comeca', 'quem', 'estourar'], letras: ['H', 'X', 'Z', 'Q', 'J'], letrasBalao: ['K', 'W', 'Y'], poolBalao: ['K', 'W', 'Y', 'X', 'Z', 'J', 'B', 'M'] },
    { id: 'falta-mistura', nome: 'Que letra falta? (mistura)', tipos: ['falta'], posicao: 'qualquer', tamanhos: [3, 5], opcoes: 4 },
    { id: 'festa-letras', nome: 'Festa das letras', tipos: ['comeca', 'quem', 'par', 'falta', 'montar'], caixa: 'ambas', letras: COMUNS, n: 3, posicao: 'qualquer', tamanhos: [3, 4], primeira: true, desafios: 6 },
  ],
  // ---------------- 7 e 8 anos: palavras, ordem do alfabeto, acentos ----------------
  [
    { id: 'monta-4', nome: 'Monta a palavra (4 letras)', tipos: ['montar'], tamanhos: [4, 4] },
    { id: 'falta-meio', nome: 'Que letra falta?', tipos: ['falta'], posicao: 'qualquer', tamanhos: [4, 5] },
    { id: 'ordem-depois', nome: 'Que letra vem depois?', tipos: ['ordem'], modo: 'depois' },
    { id: 'rima-4', nome: 'O que rima?', tipos: ['rima'], opcoes: 4 },
    { id: 'soletra-3-4', nome: 'Estoura as letras da palavra', tipos: ['soletrar'], tamanhos: [3, 4] },
    { id: 'monta-5', nome: 'Monta a palavra (5 letras)', tipos: ['montar'], tamanhos: [5, 5] },
    { id: 'par-parecidas', nome: 'Liga: letras parecidas (b, d, p, q...)', tipos: ['par'], letras: ['B', 'D', 'P', 'Q', 'M', 'N', 'U', 'G', 'J', 'I', 'L', 'F', 'T'], n: 4 },
    { id: 'ordem-antes', nome: 'Que letra vem antes?', tipos: ['ordem'], modo: 'antes' },
    { id: 'monta-extras', nome: 'Monta a palavra (com letras a mais)', tipos: ['montar'], tamanhos: [4, 5], extras: 2 },
    { id: 'rima-intruso', nome: 'Qual não rima?', tipos: ['intruso'], opcoes: 4 },
    { id: 'quem-pequena', nome: 'Quem começa com a letra pequena?', tipos: ['quem'], caixa: 'minuscula', letras: ALFABETO.filter((l) => l !== 'H') },
    { id: 'falta-acento', nome: 'Que letra falta? (com acento)', tipos: ['falta'], posicao: 'qualquer', tamanhos: [3, 6], acento: true },
    { id: 'monta-6', nome: 'Monta a palavra (6 letras)', tipos: ['montar'], tamanhos: [6, 6] },
    { id: 'ordem-mista', nome: 'Antes ou depois?', tipos: ['ordem'], modo: 'misto' },
    { id: 'monta-acento', nome: 'Monta a palavra com acento e ç', tipos: ['montar'], tamanhos: [3, 6], acento: true },
    { id: 'soletra-5', nome: 'Estoura as letras (palavras maiores)', tipos: ['soletrar'], tamanhos: [5, 6] },
    { id: 'falta-dificil', nome: 'Que letra falta? (palavras grandes)', tipos: ['falta'], posicao: 'qualquer', tamanhos: [5, 6], acento: 'misto' },
    { id: 'rima-mistura', nome: 'Festa das rimas', tipos: ['rima', 'intruso'], opcoes: 4 },
    { id: 'monta-acento-extras', nome: 'Monta com acento (com letras a mais)', tipos: ['montar'], tamanhos: [3, 6], acento: true, extras: 2 },
    { id: 'letras-dificeis', nome: 'Letras diferentes: H, K, W, X, Y...', tipos: ['comeca', 'quem'], caixa: 'ambas', letras: DIFICEIS },
    { id: 'grande-desafio', nome: 'Grande desafio', tipos: ['montar', 'falta', 'ordem', 'soletrar'], modo: 'misto', posicao: 'qualquer', tamanhos: [4, 6], acento: 'misto', extras: 1 },
  ],
];

const OPCOES_PADRAO = [3, 3, 4];
const DESAFIOS_PADRAO = [5, 5, 6];
const ESTOUROS_PADRAO = [3, 3, 4];

/** fora da trilha: a brincadeira que cada desenho do Cineminha convida a fazer no fim */
const AVULSOS = [
  { id: 'desenho-b', nome: 'Brincar com o B', tipos: ['quem', 'estourar'], letras: ['B'], desafios: 4 },
  { id: 'desenho-a', nome: 'Brincar com o A', tipos: ['quem', 'estourar'], letras: ['A'], desafios: 4 },
  { id: 'desenho-i', nome: 'Brincar com o I', tipos: ['quem', 'estourar'], letras: ['I'], desafios: 4 },
  { id: 'desenho-o', nome: 'Brincar com o O', tipos: ['quem', 'estourar'], letras: ['O'], desafios: 4 },
  { id: 'desenho-e', nome: 'Brincar com o E', tipos: ['quem', 'estourar'], letras: ['E'], desafios: 4 },
  { id: 'desenho-u', nome: 'Brincar com o U', tipos: ['quem', 'estourar'], letras: ['U'], desafios: 4 },
  { id: 'desenho-l', nome: 'Brincar com o L', tipos: ['quem', 'estourar'], letras: ['L'], desafios: 4 },
  { id: 'desenho-p', nome: 'Brincar com o P', tipos: ['quem', 'estourar'], letras: ['P'], desafios: 4 },
  { id: 'desenho-m', nome: 'Brincar com o M', tipos: ['quem', 'estourar'], letras: ['M'], desafios: 4 },
  { id: 'desenho-s', nome: 'Brincar com o S', tipos: ['quem', 'estourar'], letras: ['S'], desafios: 4 },
  { id: 'desenho-c', nome: 'Brincar com o C', tipos: ['quem', 'estourar'], letras: ['C'], desafios: 4 },
];
export function nivelAvulso(id, faixa) {
  const n = AVULSOS.find((x) => x.id === id);
  const f = Math.max(0, Math.min(2, faixa | 0));
  return n ? { opcoes: [2, 3, 4][f], estouros: ESTOUROS_PADRAO[f], caixa: f ? 'ambas' : 'maiuscula', acento: false, ...n, avulso: true, indice: -1 } : null;
}

export function niveisDaFaixa(faixa) {
  const f = Math.max(0, Math.min(2, faixa | 0));
  return NIVEIS[f].map((n) => ({
    desafios: DESAFIOS_PADRAO[f],
    opcoes: OPCOES_PADRAO[f],
    estouros: ESTOUROS_PADRAO[f],
    caixa: 'maiuscula',
    acento: false,
    ...n,
  }));
}
