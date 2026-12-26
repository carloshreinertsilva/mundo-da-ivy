// Formas do jogo Escrever: cada forma é uma lista de traços (caminhos SVG), na ordem e na direção em que
// a criança deve traçar. Tudo desenhado num quadro 100×100 (y cresce para baixo).
//
// Pauta das letras e números:
//   maiúsculas e números: topo y=12, base y=88 (meio y=50)
//   minúsculas: ascendente y=12, altura de x y=48, base y=88, descendente y=110 (bolinha: centro 50,68 raio 20)
//
// Ordem dos traços: a ensinada nas escolas brasileiras para a letra de forma (bastão) — de cima para baixo,
// da esquerda para a direita; letras redondas começam "como o C" (em cima, à direita, girando para a esquerda).
//
// Identificadores das formas (usados nos níveis): 'pre:<nome>', 'cam:<nome>', 'num:<0-9>', 'mai:<A-Z>',
// 'min:<a-z>', 'pal:<palavra>' (a palavra é escrita como está: 'pal:SOL', 'pal:sol', 'pal:Ivy').

import { porExtenso } from '../../dados/falas.js';

/** caminho em polilinha a partir de uma função t∈[0,1] → [x, y] (para laçadas e espirais) */
function polilinha(fn, n = 160) {
  const p = [];
  for (let i = 0; i <= n; i++) {
    const [x, y] = fn(i / n);
    p.push(`${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`);
  }
  return p.join(' ');
}

// laçadas (como um "l" de mão, duas voltas): ciclóide alongada, começa embaixo à esquerda
const LACADA = polilinha((t) => {
  const u = t * 4 * Math.PI;
  return [8 + 6.7 * u + 20 * Math.sin(u), 50 + 26 * Math.cos(u)];
}, 220);

// espiral de fora para dentro (casinha do caracol), girando para a esquerda a partir da direita
const ESPIRAL = polilinha((t) => {
  const a = -t * 5 * Math.PI;
  const r = 38 - 33 * t;
  return [50 + r * Math.cos(a), 50 + r * Math.sin(a)];
}, 260);

// ---------------- pré-escrita ----------------
export const PRE = {
  'deitada': {
    nome: 'Linha deitada', fala: 'Vamos fazer uma linha deitada!', falaFim: 'Uma linha deitada, como o chão!',
    tracos: ['M14 50 H86'],
  },
  'em-pe': {
    nome: 'Linha em pé', fala: 'Vamos fazer uma linha em pé! De cima para baixo.', falaFim: 'Uma linha em pé, como uma árvore!', figura: 'arvore',
    tracos: ['M50 14 V86'],
  },
  'diagonal': {
    nome: 'Linha inclinada', fala: 'Uma linha inclinada! Desce como no escorregador.', falaFim: 'Escorregou até embaixo!',
    tracos: ['M22 18 L78 82'],
  },
  'diagonal-2': {
    nome: 'Linha inclinada para o outro lado', fala: 'Agora inclinada para o outro lado!', falaFim: 'Muito bem! Outra ladeira!',
    tracos: ['M78 18 L22 82'],
  },
  'zigue': {
    nome: 'Zigue-zague', fala: 'Vamos fazer zigue-zague!', falaFim: 'Zigue-zague, como um raio!',
    tracos: ['M10 34 L26 66 L42 34 L58 66 L74 34 L90 66'],
  },
  'ondas': {
    nome: 'Ondas', fala: 'Vamos fazer ondas, como o mar!', falaFim: 'Ondas do mar! Olha o peixinho!', figura: 'peixe',
    tracos: ['M8 50 C16 28 28 28 36 50 S56 72 64 50 S84 28 92 50'],
  },
  'arco': {
    nome: 'Ponte', fala: 'Vamos fazer uma ponte! Sobe e desce.', falaFim: 'Uma ponte, como o arco-íris!', figura: 'arco-iris',
    tracos: ['M16 80 C16 18 84 18 84 80'],
  },
  'sorriso': {
    nome: 'Curva para baixo', fala: 'Vamos fazer uma curva para baixo, como um sorriso!', falaFim: 'Um sorrisão!', figura: 'sol',
    tracos: ['M16 22 C16 84 84 84 84 22'],
  },
  'lacada': {
    nome: 'Laçadas', fala: 'Vamos fazer laçadas! Dá voltinhas.', falaFim: 'Laçadas, como uma fita!', figura: 'laco',
    tracos: [LACADA], espessura: 0.7,
  },
  'espiral': {
    nome: 'Espiral', fala: 'Vamos fazer a casinha do caracol! Gira, gira para dentro.', falaFim: 'Uma espiral, como a casinha do caracol!', figura: 'caracol',
    tracos: [ESPIRAL], espessura: 0.72,
  },
  'circulo': {
    nome: 'Círculo', fala: 'Vamos fazer um círculo! Começa em cima.', falaFim: 'Um círculo, redondo como a bola!', figura: 'bola',
    tracos: ['M50 14 A36 36 0 0 0 50 86 A36 36 0 0 0 50 14'],
  },
  'quadrado': {
    nome: 'Quadrado', fala: 'Vamos fazer um quadrado!', falaFim: 'Um quadrado, como um presente!', figura: 'presente',
    tracos: ['M18 18 H82 V82 H18 V18'],
  },
  'triangulo': {
    nome: 'Triângulo', fala: 'Vamos fazer um triângulo! Começa lá em cima.', falaFim: 'Um triângulo, como o telhado da casa!', figura: 'casa',
    tracos: ['M50 14 L16 82 H84 L50 14'],
  },
  'estrela': {
    nome: 'Estrela', fala: 'Vamos fazer uma estrela! Sem tirar o dedo.', falaFim: 'Uma estrela brilhante!', figura: 'estrela',
    tracos: ['M50 15 L27.7 83.7 L86.1 41.3 L13.9 41.3 L72.3 83.7 L50 15'],
  },
  'coracao': {
    nome: 'Coração', fala: 'Vamos fazer um coração! Primeiro um lado, depois o outro.', falaFim: 'Um coração cheio de carinho!', figura: 'coracao',
    tracos: [
      'M50 32 C42 14 14 16 16 40 C18 60 40 72 50 86',
      'M50 32 C58 14 86 16 84 40 C82 60 60 72 50 86',
    ],
    numeros: [[26, 8], [74, 8]], // um número em cima de cada lado
  },
};

// ---------------- caminhos (leve o bicho até ...) ----------------
export const CAMINHOS = {
  'abelha-flor': {
    nome: 'Abelha até a flor', inicio: 'abelha', fim: 'flor',
    fala: 'Leva a abelha até a flor!', falaFim: 'A abelha chegou na flor! Hum, que cheirinho!',
    tracos: ['M12 62 C28 30 44 30 54 52 S78 72 88 40'],
  },
  'carro-casa': {
    nome: 'Carro até a casa', inicio: 'carro', fim: 'casa',
    fala: 'Leva o carro até a casa!', falaFim: 'O carro chegou em casa! Bi-bi!',
    tracos: ['M12 80 H40 Q54 80 54 66 V42 Q54 28 68 28 H88'],
  },
  'amora-bola': {
    nome: 'Amora até a bola', inicio: 'amora', fim: 'bola',
    fala: 'Leva a Amora até a bola!', falaFim: 'A Amora pegou a bola! Au au!',
    tracos: ['M12 50 C24 18 38 18 50 50 S76 82 88 50'],
  },
  'foguete-lua': {
    nome: 'Foguete até a lua', inicio: 'foguete', fim: 'lua',
    fala: 'Leva o foguete até a lua!', falaFim: 'O foguete chegou na lua! Uau!',
    tracos: ['M16 88 C14 60 46 66 46 46 C46 26 70 34 84 14'],
  },
  'borboleta-flor': {
    nome: 'Borboleta até a flor', inicio: 'borboleta', fim: 'girassol',
    fala: 'Leva a borboleta até o girassol! Ela voa dando voltinhas.', falaFim: 'A borboleta pousou no girassol!',
    tracos: ['M10 74 C26 74 34 60 30 48 C26 36 12 44 20 54 C30 66 52 62 58 46 C62 34 50 30 48 40 C46 54 72 66 90 34'],
  },
};

// ---------------- números ----------------
export const NUMEROS = {
  '0': ['M50 12 A24 38 0 0 0 50 88 A24 38 0 0 0 50 12'],
  '1': ['M34 28 L54 12 V88'],
  '2': ['M28 30 C28 6 74 6 72 32 C70 50 42 66 26 88 H74'],
  '3': ['M30 20 C40 8 72 8 70 30 C68 46 54 50 46 50 C58 50 74 54 72 72 C70 92 36 94 28 80'],
  '4': ['M60 12 L22 64 H80', 'M60 12 V88'],
  '5': ['M32 12 L30 46 C44 38 72 40 72 64 C72 92 34 94 26 78', 'M32 12 H70'],
  '6': ['M68 18 C62 10 56 12 50 12 C34 12 28 34 28 56 C28 76 38 88 50 88 C62 88 72 79 72 67 C72 55 62 46 50 46 C38 46 29 55 28 64'],
  '7': ['M26 12 H74 L42 88'],
  '8': ['M65 22 C61 14 56 12 50 12 C40 12 33 19 33 29 C33 40 42 45 50 50 C60 55 71 59 71 70 C71 81 61 88 50 88 C39 88 29 81 29 70 C29 59 40 55 50 50 C58 45 67 40 67 29 C67 26 66 24 65 22'],
  '9': ['M70 30 C70 19 61 12 50 12 C39 12 30 19 30 31 C30 42 39 50 50 50 C61 50 70 43 70 31 L70 88'],
};

// ---------------- letras maiúsculas (bastão) ----------------
const O_MAI = 'M50 12 A30 38 0 0 0 50 88 A30 38 0 0 0 50 12';
export const MAIUSCULAS = {
  A: ['M50 12 L22 88', 'M50 12 L78 88', 'M32 62 H68'],
  B: ['M28 12 V88', 'M28 12 H50 C75 12 75 50 50 50 H28', 'M28 50 H54 C79 50 79 88 54 88 H28'],
  C: ['M73.2 23.1 A30 38 0 1 0 73.2 76.9'],
  D: ['M28 12 V88', 'M28 12 H40 C86 12 86 88 40 88 H28'],
  E: ['M30 12 V88', 'M30 12 H72', 'M30 50 H66', 'M30 88 H74'],
  F: ['M30 12 V88', 'M30 12 H72', 'M30 50 H66'],
  G: ['M73.2 23.1 A30 38 0 1 0 79.2 66.1 V56 H58'],
  H: ['M26 12 V88', 'M74 12 V88', 'M26 50 H74'],
  I: ['M50 12 V88'],
  J: ['M62 12 V66 A18 22 0 0 1 26 66'],
  K: ['M30 12 V88', 'M72 12 L30 54 L74 88'],
  L: ['M32 12 V88 H72'],
  M: ['M20 12 V88', 'M20 12 L50 64 L80 12', 'M80 12 V88'],
  N: ['M24 12 V88', 'M24 12 L76 88', 'M76 12 V88'],
  O: [O_MAI],
  P: ['M28 12 V88', 'M28 12 H50 C77 12 77 52 50 52 H28'],
  Q: [O_MAI, 'M58 66 L80 90'],
  R: ['M28 12 V88', 'M28 12 H50 C77 12 77 52 50 52 H28', 'M48 52 L74 88'],
  S: ['M74 24 C68 12 30 10 28 30 C26 48 72 48 74 68 C76 90 32 92 26 76'],
  T: ['M22 12 H78', 'M50 12 V88'],
  U: ['M24 12 V60 C24 96 76 96 76 60 V12'],
  V: ['M22 12 L50 88 L78 12'],
  W: ['M14 12 L32 88 L50 28 L68 88 L86 12'],
  X: ['M24 12 L76 88', 'M76 12 L24 88'],
  Y: ['M24 12 L50 50', 'M76 12 L50 50 V88'],
  Z: ['M24 12 H76 L24 88 H76'],
};

// ---------------- letras minúsculas (imprensa) ----------------
const BOLA_A = 'M62.9 52.7 A20 20 0 1 0 70 68'; // "começa como o c" e fecha a bolinha
const BOLA_B = 'M30 68 A20 20 0 1 1 70 68 A20 20 0 1 1 30 68'; // bolinha que sai da haste para a direita
export const MINUSCULAS = {
  a: [BOLA_A, 'M70 48 V88'],
  b: ['M30 12 V88', BOLA_B],
  c: ['M64.1 53.9 A20 20 0 1 0 64.1 82.1'],
  d: [BOLA_A, 'M70 12 V88'],
  e: ['M30 68 H70 A20 20 0 1 0 64.1 82.1'],
  f: ['M64 17 C60 11 47 9 46 26 V88', 'M34 48 H60'],
  g: [BOLA_A, 'M70 48 V102 C70 114 40 116 34 104'],
  h: ['M30 12 V88', 'M30 64 C30 54 39 48 50 48 C62 48 70 55 70 64 V88'],
  i: ['M50 48 V88', 'M50 30 V31'],
  j: ['M56 48 V102 C56 113 42 116 34 106', 'M56 30 V31'],
  k: ['M32 12 V88', 'M68 48 L32 70 L70 88'],
  l: ['M50 12 V88'],
  m: ['M20 48 V88', 'M20 62 C20 53 27 48 35 48 C44 48 50 53 50 62 V88', 'M50 62 C50 53 56 48 65 48 C74 48 80 53 80 62 V88'],
  n: ['M30 48 V88', 'M30 64 C30 54 39 48 50 48 C62 48 70 55 70 64 V88'],
  o: ['M50 48 A20 20 0 0 0 50 88 A20 20 0 0 0 50 48'],
  p: ['M30 48 V110', BOLA_B],
  q: [BOLA_A, 'M70 48 V110'],
  r: ['M34 48 V88', 'M34 64 C34 54 43 48 52 48 C60 48 65 50 68 54'],
  s: ['M66 54 C62 46 36 45 34 57 C32 68 68 66 68 78 C68 91 38 93 32 82'],
  t: ['M46 22 V78 C46 86 52 89 62 86', 'M32 48 H62'],
  u: ['M30 48 V70 C30 81 39 88 50 88 C61 88 70 81 70 70 V48', 'M70 48 V88'],
  v: ['M30 48 L50 88 L70 48'],
  w: ['M18 48 L33 88 L50 56 L67 88 L82 48'],
  x: ['M32 48 L68 88', 'M68 48 L32 88'],
  y: ['M30 48 L50 88', 'M70 48 L40 110'],
  z: ['M32 48 H68 L32 88 H68'],
};

/** palavra (chave de arte) de cada letra: "A de abelha" */
export const PALAVRA_DA_LETRA = {
  A: 'abelha', B: 'bola', C: 'casa', D: 'dado', E: 'elefante', F: 'flor', G: 'gato', H: 'hipopotamo', I: 'ilha',
  J: 'jacare', K: 'kiwi', L: 'leao', M: 'macaco', N: 'navio', O: 'ovo', P: 'pato', Q: 'queijo', R: 'rato', S: 'sol',
  T: 'tartaruga', U: 'uva', V: 'vaca', W: 'waffle', X: 'xicara', Y: 'yoga', Z: 'zebra',
};

/** palavras curtas da faixa 2: figura e como a Ivy fala */
export const PALAVRAS = {
  sol: { figura: 'sol', dito: 'sol' },
  lua: { figura: 'lua', dito: 'lua' },
  ovo: { figura: 'ovo', dito: 'ovo' },
  uva: { figura: 'uva', dito: 'uva' },
  mel: { figura: 'mel', dito: 'mel' },
  gato: { figura: 'gato', dito: 'gato' },
  bola: { figura: 'bola', dito: 'bola' },
  pato: { figura: 'pato', dito: 'pato' },
  sapo: { figura: 'sapo', dito: 'sapo' },
  vaca: { figura: 'vaca', dito: 'vaca' },
  casa: { figura: 'casa', dito: 'casa' },
  dado: { figura: 'dado', dito: 'dado' },
  pipa: { figura: 'pipa', dito: 'pipa' },
  bolo: { figura: 'bolo', dito: 'bolo' },
  rato: { figura: 'rato', dito: 'rato' },
  pera: { figura: 'pera', dito: 'pera' },
  foca: { figura: 'foca', dito: 'foca' },
  flor: { figura: 'flor', dito: 'flor' },
  peixe: { figura: 'peixe', dito: 'peixe' },
  zebra: { figura: 'zebra', dito: 'zebra' },
  ivy: { figura: 'personagem:ivy', dito: 'Ivy' },
  amora: { figura: 'personagem:amora', dito: 'Amora' },
  leleco: { figura: 'personagem:leleco', dito: 'Leleco' },
};

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Resolve um identificador ('mai:A', 'pre:circulo'...) na forma completa:
 * { id, tipo, rotulo, celulas: [{ tracos, letra? }], inicio?, fim?, figura?, quantidade?, fala, falaFim, pauta }
 * tipo: 'pre' | 'caminho' | 'numero' | 'maiuscula' | 'minuscula' | 'palavra'
 */
export function forma(id) {
  const [tipo, chave] = id.split(':');
  if (tipo === 'pre') {
    const f = PRE[chave];
    if (!f) throw new Error('forma desconhecida: ' + id);
    return {
      id, tipo: 'pre', rotulo: f.nome, celulas: [{ tracos: f.tracos, numeros: f.numeros }], figura: f.figura,
      fala: f.fala, falaFim: f.falaFim, pauta: false, espessura: f.espessura,
    };
  }
  if (tipo === 'cam') {
    const f = CAMINHOS[chave];
    if (!f) throw new Error('forma desconhecida: ' + id);
    return { id, tipo: 'caminho', rotulo: f.nome, celulas: [{ tracos: f.tracos }], inicio: f.inicio, fim: f.fim, fala: f.fala, falaFim: f.falaFim, pauta: false };
  }
  if (tipo === 'num') {
    const n = Number(chave);
    if (!NUMEROS[chave]) throw new Error('forma desconhecida: ' + id);
    const ext = porExtenso(n);
    return {
      id, tipo: 'numero', rotulo: chave, celulas: [{ tracos: NUMEROS[chave], letra: chave }],
      figura: n > 0 ? 'estrela' : null, quantidade: n,
      fala: `Vamos escrever o número ${ext}!`,
      falaFim: n === 0 ? 'Número zero! Nenhuma estrela.' : `Número ${ext}! ${cap(porExtenso(n, { feminino: true }))} ${n === 1 ? 'estrela' : 'estrelas'}!`,
      pauta: 'maiuscula',
    };
  }
  if (tipo === 'mai' || tipo === 'min') {
    const mapa = tipo === 'mai' ? MAIUSCULAS : MINUSCULAS;
    if (!mapa[chave]) throw new Error('forma desconhecida: ' + id);
    const L = chave.toUpperCase();
    const fig = PALAVRA_DA_LETRA[L];
    return {
      id, tipo: tipo === 'mai' ? 'maiuscula' : 'minuscula', rotulo: chave, celulas: [{ tracos: mapa[chave], letra: chave }],
      figura: fig, palavraFigura: fig,
      fala: tipo === 'mai' ? `Vamos escrever a letra ${L}!` : `Vamos escrever o ${chave} pequeno!`,
      falaFim: null, // montada no jogo com o rótulo da figura ("Letra A! A de abelha!")
      pauta: tipo === 'mai' ? 'maiuscula' : 'minuscula',
    };
  }
  if (tipo === 'pal') {
    const info = PALAVRAS[chave.toLowerCase()];
    if (!info) throw new Error('forma desconhecida: ' + id);
    const celulas = [...chave].map((ch) => {
      const t = /[A-Z]/.test(ch) ? MAIUSCULAS[ch] : MINUSCULAS[ch];
      if (!t) throw new Error(`letra sem traços em ${id}: ${ch}`);
      return { tracos: t, letra: ch };
    });
    return {
      id, tipo: 'palavra', rotulo: chave, celulas, figura: info.figura,
      fala: `Vamos escrever ${info.dito}! Uma letra de cada vez.`,
      falaFim: `${cap(info.dito)}! Você escreveu ${info.dito}!`,
      pauta: /[a-z]/.test(chave) ? 'minuscula' : 'maiuscula',
    };
  }
  throw new Error('forma desconhecida: ' + id);
}

/** todos os identificadores (para a folha de conferência e para os testes) */
export function todasAsFormas() {
  return {
    pre: Object.keys(PRE).map((k) => 'pre:' + k),
    caminhos: Object.keys(CAMINHOS).map((k) => 'cam:' + k),
    numeros: Object.keys(NUMEROS).map((k) => 'num:' + k),
    maiusculas: Object.keys(MAIUSCULAS).map((k) => 'mai:' + k),
    minusculas: Object.keys(MINUSCULAS).map((k) => 'min:' + k),
    palavras: [
      ...Object.keys(PALAVRAS).map((k) => 'pal:' + k.toUpperCase()),
      ...Object.keys(PALAVRAS).map((k) => 'pal:' + (PALAVRAS[k].figura.startsWith('personagem:') ? cap(k) : k)),
    ],
  };
}
