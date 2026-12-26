// Rimas: grupos de figuras cujas palavras terminam com o mesmo som (a partir da vogal forte), no português do Brasil.
// Só entra palavra com a mesma vogal aberta ou fechada: "borboleta" (ê) não rima com "bicicleta" (é).
//   RIMAS[i] = { fim: o que fica destacado, palavras: [nomes de arte] }
import { rotuloArte } from '../../core/recursos.js';

export const RIMAS = [
  { fim: 'ato', palavras: ['gato', 'rato', 'pato', 'prato'] },
  { fim: 'ão', palavras: ['leao', 'pao', 'aviao', 'balao', 'limao', 'mao', 'feijao', 'dragao', 'coracao'] },
  { fim: 'inho', palavras: ['pintinho', 'passarinho', 'ursinho', 'golfinho', 'bolinho', 'carrinho'] },
  { fim: 'oca', palavras: ['foca', 'pipoca', 'minhoca'] },
  { fim: 'elha', palavras: ['abelha', 'ovelha', 'orelha'] },
  { fim: 'ino', palavras: ['sino', 'pepino', 'violino'] },
  { fim: 'é', palavras: ['pe', 'jacare', 'bone'] },
  { fim: 'alo', palavras: ['galo', 'cavalo'] },
  { fim: 'ente', palavras: ['dente', 'presente'] },
  { fim: 'ol', palavras: ['sol', 'girassol'] },
  { fim: 'or', palavras: ['flor', 'trator'] },
  { fim: 'ela', palavras: ['janela', 'berinjela'] },
  { fim: 'elo', palavras: ['castelo', 'cogumelo'] },
  { fim: 'u', palavras: ['peru', 'canguru'] },
  { fim: 'uva', palavras: ['uva', 'guarda-chuva'] },
];
// mais conhecidas primeiro: a faixa dos pequenos usa só estas
export const FACEIS = ['gato', 'rato', 'pato', 'leao', 'pao', 'aviao', 'balao', 'limao', 'mao', 'coracao', 'pintinho', 'passarinho', 'ursinho',
  'foca', 'pipoca', 'minhoca', 'abelha', 'ovelha', 'orelha', 'pe', 'jacare', 'bone', 'galo', 'cavalo', 'dente', 'presente', 'sol', 'girassol', 'flor', 'trator'];

const semAcento = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
/** vogais do fim: quem termina parecido demais ("bola"/"foca") não serve de distrator para os pequenos */
const vogalForte = (g) => semAcento(g.fim)[0];

export function gruposDe(faceis) {
  if (!faceis) return RIMAS;
  return RIMAS.map((g) => ({ ...g, palavras: g.palavras.filter((p) => FACEIS.includes(p)) })).filter((g) => g.palavras.length > 1);
}

/** até n figuras, uma de cada grupo, que não rimam com `grupo` nem entre si; prefere final bem diferente */
export function foraDaRima(rng, grupos, grupo, n) {
  const outros = rng.embaralhar(grupos.filter((g) => g.fim !== grupo.fim));
  const longe = outros.filter((g) => vogalForte(g) !== vogalForte(grupo));
  return [...longe, ...outros.filter((g) => !longe.includes(g))].slice(0, n).map((g) => rng.escolher(g.palavras));
}

/** posição onde começa o pedaço que rima, para destacar: "gATO" */
export function cortar(nome, fim) {
  const r = rotuloArte(nome);
  const i = semAcento(r).lastIndexOf(semAcento(fim));
  return i < 0 ? [r, ''] : [r.slice(0, i), r.slice(i)];
}
