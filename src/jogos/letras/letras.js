// Dados do jogo Letras: nomes das letras, figuras por letra inicial (revisadas para não confundir)
// e listas de palavras para montar e completar.
//
// Regra da letra inicial: tira o acento do rótulo de src/dados/arte.js ("águia" → A, "ímã" → I).
// Cada figura pode ter `alt`: letras com que a criança poderia chamar a mesma figura (ex.: "navio"
// pode ser "barco" → B). Uma figura nunca aparece como distrator dessas letras, e essas letras nunca
// aparecem como opção errada para ela.

import { ARTE } from '../../dados/arte.js';

export const ALFABETO = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
export const VOGAIS = ['A', 'E', 'I', 'O', 'U'];

// nome falado de cada letra (como a professora fala)
export const NOME_LETRA = {
  A: 'á', B: 'bê', C: 'cê', D: 'dê', E: 'é', F: 'efe', G: 'gê', H: 'agá', I: 'i', J: 'jota', K: 'cá',
  L: 'ele', M: 'eme', N: 'ene', O: 'ó', P: 'pê', Q: 'quê', R: 'erre', S: 'esse', T: 'tê', U: 'u',
  V: 'vê', W: 'dáblio', X: 'xis', Y: 'ípsilon', Z: 'zê',
};

// letras com acento e o Ç têm nome próprio ("a com til", "cê-cedilha"), nunca o da letra sem acento
const ACENTOS = { '\u0303': 'com til', '\u0301': 'com acento agudo', '\u0302': 'com chapeuzinho', '\u0300': 'com crase' };
export function nomeLetra(l) {
  const L = String(l).toUpperCase();
  if (L === 'Ç') return 'cê-cedilha';
  const [base, marca] = L.normalize('NFD');
  if (marca && ACENTOS[marca]) return `${base.toLowerCase()} ${ACENTOS[marca]}`;
  return NOME_LETRA[semAcento(L)] || l;
}
export const capitalizar = (s) => s.charAt(0).toUpperCase() + s.slice(1);
/** "Bê de bola": a letra apresentada com a 1ª figura dela (todas gravadas); sem figura, só o nome */
export function letraComFigura(l) {
  const fig = FIGURAS[semAcento(l).toUpperCase()]?.[0];
  return capitalizar(nomeLetra(l)) + (fig ? ` de ${fig.palavra}` : '');
}

/** "Águia" → "Aguia"; "maçã" → "maca" */
export function semAcento(s) {
  return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '');
}
/** letra inicial sem acento, maiúscula */
export const inicial = (palavra) => semAcento(palavra).charAt(0).toUpperCase();

// letras que soam parecido ou que a criança troca (nunca são distratoras umas das outras)
export const CONFUNDE = {
  A: ['H'], E: ['I', 'H'], I: ['E', 'Y', 'H'], O: ['U', 'H'], U: ['O', 'W'],
  C: ['K', 'Q', 'S'], K: ['C', 'Q'], Q: ['C', 'K'], S: ['C', 'Z', 'X'], Z: ['S'], X: ['S', 'C'],
  G: ['J'], J: ['G'], V: ['W'], W: ['U', 'V'], Y: ['I'], H: ['A', 'E', 'I', 'O', 'U'],
};
export const confunde = (a, b) => a === b || (CONFUNDE[a] || []).includes(b) || (CONFUNDE[b] || []).includes(a);

// ---------------- figuras por letra inicial ----------------
// Só palavras que uma criança pequena conhece e chama assim. Ficaram de fora, de propósito:
// galinha (frango), sorvete (picolé), biscoito (bolacha), boi (vaca/touro), guitarra (violão),
// "c" e "g" com som de s/j (cenoura, cereja, girafa, girassol), "ch" (chave, chocolate), lobo (cachorro),
// rosa (flor), mel (pote) e palavras compostas. Também fora: ioiô, waffle e yoga (figuras pouco
// reconhecíveis); W e Y ficam só no reconhecimento da letra (balões).
const f = (arte, ...alt) => ({ arte, palavra: ARTE[arte]?.rotulo || arte, alt });

export const FIGURAS = {
  A: [f('abelha'), f('abacaxi'), f('aviao'), f('aranha'), f('arvore', 'P'), f('arco-iris')],
  B: [f('bola'), f('banana'), f('baleia', 'P'), f('borboleta'), f('bolo'), f('bicicleta'), f('balao'), f('barco', 'N')],
  C: [f('casa'), f('cachorro'), f('cavalo', 'P'), f('coelho'), f('coracao'), f('cobra'), f('carro'), f('caracol'), f('coruja'), f('coroa'), f('cacto')],
  D: [f('dado'), f('dinossauro'), f('dragao')],
  E: [f('elefante'), f('estrela'), f('esquilo')],
  F: [f('foca'), f('foguete'), f('formiga'), f('flor', 'R', 'M'), f('folha'), f('flamingo')],
  G: [f('gato'), f('galo'), f('golfinho', 'P'), f('gorila', 'M')],
  H: [f('hipopotamo', 'I'), f('helicoptero', 'E'), f('hamburguer', 'A')],
  I: [f('igreja'), f('ima'), f('ilha', 'P')],
  J: [f('jacare', 'C'), f('joaninha'), f('janela')],
  K: [f('kiwi', 'Q', 'C')],
  L: [f('leao'), f('lua'), f('lapis'), f('limao'), f('livro'), f('laranja')],
  M: [f('macaco'), f('maca'), f('melancia'), f('milho'), f('minhoca'), f('morango')],
  N: [f('nuvem'), f('navio', 'B')],
  O: [f('ovo'), f('ovelha', 'C'), f('oculos'), f('osso'), f('onibus'), f('onca', 'L', 'T')],
  P: [f('pato'), f('peixe'), f('porco'), f('pera'), f('pipoca'), f('pizza'), f('pinguim'), f('pirulito', 'B'), f('presente', 'C'), f('panda', 'U'), f('pipa')],
  Q: [f('queijo'), f('quebra-cabeca', 'P')],
  R: [f('rato'), f('relogio'), f('raposa'), f('rinoceronte')],
  S: [f('sapo', 'R'), f('sol'), f('sino')],
  T: [f('tartaruga', 'J'), f('tomate'), f('tigre'), f('trem'), f('tambor'), f('tubarao', 'P')],
  U: [f('uva'), f('urso'), f('unicornio', 'C')],
  V: [f('vaca', 'B'), f('vestido'), f('violino')],
  X: [f('xicara', 'C')],
  Z: [f('zebra', 'C')],
};

/** a figura pode aparecer como opção ERRADA quando o alvo é a letra `alvo`? */
export function figuraServeDeDistrator(fig, alvo) {
  const ini = inicial(fig.palavra);
  if (ini === 'H') return false;                // H mudo: só aparece quando o H é o alvo
  if (confunde(ini, alvo)) return false;
  return !fig.alt.includes(alvo);
}

/** a letra `l` pode ser opção ERRADA para a figura? */
export function letraServeDeDistrator(l, fig) {
  const ini = inicial(fig.palavra);
  if (confunde(ini, l)) return false;
  return !fig.alt.includes(l);
}

// ---------------- palavras para montar / completar ----------------
// arte → palavra (rótulo com acento). Uma palavra só, de 3 a 6 letras, que a criança conhece.
const SEM_ACENTO = [
  'sol', 'ovo', 'uva', 'lua', 'mel', 'boi',
  'gato', 'bola', 'sapo', 'pato', 'dado', 'casa', 'vaca', 'foca', 'pera', 'rato', 'urso', 'pipa', 'lobo',
  'bolo', 'sino', 'galo', 'trem', 'flor', 'coco', 'lula', 'pena',
  'zebra', 'peixe', 'cobra', 'tigre', 'porco', 'panda', 'cabra', 'barco', 'carro', 'milho', 'livro',
  'pizza', 'folha', 'polvo', 'nuvem', 'navio', 'chave',
  'macaco', 'banana', 'girafa', 'pipoca', 'cavalo', 'coruja', 'coelho', 'baleia', 'tomate', 'camelo',
  'abelha', 'tambor', 'aranha', 'castor', 'cereja',
];
const COM_ACENTO = [
  'pao', 'ima', 'maca', 'leao', 'onca', 'laco', 'pavao', 'balao', 'limao', 'aviao', 'lapis', 'aguia',
  'jacare', 'onibus', 'oculos', 'dragao', 'xicara', 'arvore', 'trofeu',
];
const palavraDe = (arte) => ({ arte, palavra: ARTE[arte]?.rotulo || arte });
export const PALAVRAS = [
  ...SEM_ACENTO.map((a) => ({ ...palavraDe(a), acento: false })),
  ...COM_ACENTO.map((a) => ({ ...palavraDe(a), acento: true })),
].filter((p) => /^[a-zà-úç]+$/.test(p.palavra) && p.palavra.length >= 3 && p.palavra.length <= 6);

/** palavras com tamanho em [min, max]; acento: false (só sem), true (só com), 'misto' (todas) */
export function palavrasPor({ tamanhos = [3, 6], acento = false } = {}) {
  const [a, b] = tamanhos;
  return PALAVRAS.filter((p) => p.palavra.length >= a && p.palavra.length <= b
    && (acento === 'misto' || p.acento === !!acento));
}

/** posições que podem virar lacuna em "letra que falta" (evita H, dígrafos, letras com acento
 *  e o O/E do fim, que soam como U/I) */
export function posicoesLacuna(palavra) {
  const P = palavra.toUpperCase();
  const r = [];
  const DIGRAFOS = ['CH', 'LH', 'NH', 'RR', 'SS', 'QU', 'GU', 'ZZ'];
  for (let i = 0; i < P.length; i++) {
    const ch = P[i];
    if (!/[A-Z]/.test(ch) || ch === 'H') continue;
    if (DIGRAFOS.includes(P.slice(i, i + 2)) || DIGRAFOS.includes(P.slice(i - 1, i + 1))) continue;
    if (i === P.length - 1 && (ch === 'O' || ch === 'E')) continue;
    // c/g antes de e/i soam como s/j
    if ((ch === 'C' || ch === 'G') && /[EI]/.test(P[i + 1] || '')) continue;
    r.push(i);
  }
  return r;
}

export const CORES_BALAO = [
  { fundo: '#FF7A6B', letra: '#3B2440' },
  { fundo: '#FFC93C', letra: '#3B2440' },
  { fundo: '#3D6FD9', letra: '#fff' },
  { fundo: '#F0508A', letra: '#fff' },
  { fundo: '#A77BCB', letra: '#fff' },
  { fundo: '#9CD66B', letra: '#3B2440' },
  { fundo: '#8FD8E8', letra: '#3B2440' },
];
