// Canções de domínio público para o modo "Toca a canção" (só a melodia; sem letra escrita).
// Tudo em Dó maior (só teclas brancas), para caber no xilofone da Ivy.
//
// Notação: "C4" = dó central (MIDI 60). Duração em tempos depois de ":" (padrão 1). "|" separa frases.
// Ex.: "G3:0.75 G3:0.25 A3" = sol grave pontuado, sol curtinho, lá de um tempo.
//
// Este arquivo não importa nada do navegador: o verificador e2e/jogos/musica-cancoes.mjs
// importa daqui e imprime cada melodia com nomes de notas para revisão.

const SEMITOM = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const NOME_NOTA = { 0: 'dó', 2: 'ré', 4: 'mi', 5: 'fá', 7: 'sol', 9: 'lá', 11: 'si' };

/** "G3" -> 55 */
export function midiDe(nome) {
  const m = /^([A-G])(\d)$/.exec(nome);
  if (!m) throw new Error('nota inválida: ' + nome);
  return 12 * (Number(m[2]) + 1) + SEMITOM[m[1]];
}

/** 60 -> "dó4" (oitava no padrão científico: dó central = dó4) */
export function nomeDaNota(midi) {
  return `${NOME_NOTA[((midi % 12) + 12) % 12] ?? '?'}${Math.floor(midi / 12) - 1}`;
}

/** texto da melodia -> { notas: [{ midi, dur, frase }], frases: n } */
export function lerMelodia(texto) {
  const notas = [];
  let frase = 0;
  for (const parte of texto.split('|')) {
    const toks = parte.trim().split(/\s+/).filter(Boolean);
    if (!toks.length) continue;
    for (const t of toks) {
      const [n, d] = t.split(':');
      notas.push({ midi: midiDe(n), dur: d ? Number(d) : 1, frase });
    }
    frase++;
  }
  return { notas, frases: frase };
}

export const CANCOES = {
  brilha: {
    titulo: 'Brilha, Brilha, Estrelinha',
    figura: 'estrela',
    bpm: 100,
    melodia: `C4 C4 G4 G4 A4 A4 G4:2 | F4 F4 E4 E4 D4 D4 C4:2 |
              G4 G4 F4 F4 E4 E4 D4:2 | G4 G4 F4 F4 E4 E4 D4:2 |
              C4 C4 G4 G4 A4 A4 G4:2 | F4 F4 E4 E4 D4 D4 C4:2`,
  },
  parabens: {
    titulo: 'Parabéns pra Você',
    figura: 'bolo',
    bpm: 110,
    // em Dó, começando no sol grave: precisa das barras de sol3 a sol4
    melodia: `G3:0.75 G3:0.25 A3 G3 C4 B3:2 | G3:0.75 G3:0.25 A3 G3 D4 C4:2 |
              G3:0.75 G3:0.25 G4 E4 C4 B3 A3:2 | F4:0.75 F4:0.25 E4 C4 D4 C4:3`,
  },
  ciranda: {
    titulo: 'Ciranda, Cirandinha',
    figura: 'flor',
    bpm: 96,
    // transposta de Fá para Dó (sol3 a sol4)
    melodia: `G3:0.5 C4:0.5 C4:0.5 E4:0.5 E4:0.5 G4 G4:1.5 | F4:0.5 E4:0.5 D4:0.5 G4:0.5 E4:0.5 D4:0.5 C4:2 |
              E4:0.5 G4:0.5 F4:0.5 E4:0.5 D4:0.5 C4:0.5 B3:0.5 G3:1.5 | F4:0.5 D4:0.5 E4:0.5 C4:0.5 D4:0.5 B3:0.5 C4:2`,
  },
  balao: {
    titulo: 'Cai, Cai, Balão',
    figura: 'balao',
    bpm: 104,
    melodia: `G4:0.5 G4:0.5 F4:0.5 E4:1.5 | G4:0.5 G4:0.5 F4:0.5 E4:1.5 |
              G4:0.5 A4:0.5 G4:0.5 F4:0.5 E4:0.5 D4:1.5 |
              D4:0.5 E4:0.5 F4 | D4:0.5 E4:0.5 F4 | D4:0.5 E4:0.5 F4 |
              G4:0.5 A4:0.5 G4:0.5 F4:0.5 E4:0.5 D4:0.5 C4:2`,
  },
  atirei: {
    titulo: 'Atirei o Pau no Gato',
    figura: 'gato',
    bpm: 108,
    melodia: `G4:0.5 F4:0.5 E4:0.5 D4:0.5 E4:0.5 F4:0.5 G4:0.5 G4:0.5 G4 |
              A4:0.5 G4:0.5 F4:0.5 F4:0.5 F4 | G4:0.5 F4:0.5 E4:0.5 E4:0.5 E4 |
              C5:0.5 C5:0.5 A4:0.5 A4:0.5 A4 | B4:0.5 A4:0.5 G4:0.5 G4:0.5 G4 |
              E4:0.5 F4:0.5 G4 E4:0.5 F4:0.5 G4 E4:0.5 F4:0.5 G4:0.5 F4:0.5 E4:0.5 D4:0.5 C4:2`,
  },
  sapo: {
    titulo: 'O Sapo Não Lava o Pé',
    figura: 'sapo',
    bpm: 108,
    // Conferida em 24/12/2026 com cinco transcrições de flauta/teclado: cada sílaba tem a sua nota
    // ("O sa-po não la-va_o pé" | "não la-va por-que não quer" | "e-le mo-ra lá na la-go-a" |
    // "não la-va_o pé por-que não quer"). O ritmo é o balanço de três: um acento a cada 1,5 tempo.
    melodia: `G4:0.5 C5:0.5 C5:0.5 G4:0.5 A4 G4:0.5 E4:2.5 | G4:0.5 C5:0.5 C5:0.5 G4:0.5 A4 G4:0.5 F4:2 |
              G4:0.5 G4:0.5 B4:0.5 B4:0.5 G4:0.5 A4 G4:0.5 B4 B4:1.5 |
              G4:0.5 A4 G4:0.5 B4 G4:0.5 A4 B4:0.5 C5:2.5`,
  },
  marcha: {
    titulo: 'Marcha Soldado',
    figura: 'tambor',
    bpm: 112,
    melodia: `G4 G4:0.5 E4:0.5 C4 C4 | E4:0.5 G4:0.5 G4:0.5 G4:0.5 E4 D4 |
              E4:0.5 F4:0.5 F4:0.5 F4:0.5 D4 G4:0.5 G4:0.5 | A4:0.5 G4:0.5 F4:0.5 E4:0.5 D4 C4 |
              C4:0.5 E4:0.5 G4:0.5 G4:0.5 E4 C4:0.5 C4:0.5 | C4:0.5 E4:0.5 G4:0.5 G4:0.5 G4:0.5 E4:0.5 D4 |
              E4:0.5 F4:0.5 F4:0.5 F4:0.5 D4 G4:0.5 G4:0.5 | G4:0.5 A4:0.5 G4:0.5 F4:0.5 E4:0.5 D4:0.5 C4`,
  },
  escravos: {
    titulo: 'Escravos de Jó',
    figura: 'pegadas',
    bpm: 104,
    melodia: `G4:0.5 C5:0.5 B4:0.5 A4:0.5 G4 | A4:0.5 G4:0.5 A4:0.5 G4:0.5 F4:0.5 E4:1.5 |
              G4:0.5 E4:0.5 G4 E4:0.5 G4:0.5 E4:0.5 G4:0.5 C4:0.5 E4:0.5 E4:0.5 D4:0.5 C4:2 |
              G4:0.5 A4:0.5 G4:0.5 E4:0.5 G4:0.5 A4:0.5 G4:0.5 E4:0.5 G4:0.5 A4:0.5 G4:0.5 A4:0.5 B4:0.5 C5:1.5 |
              G4:0.5 A4:0.5 G4:0.5 E4:0.5 G4:0.5 A4:0.5 G4:0.5 E4:0.5 G4:0.5 A4:0.5 G4:0.5 A4:0.5 B4:0.5 C5:1.5`,
  },
  pirulito: {
    titulo: 'Pirulito que Bate Bate',
    figura: 'pirulito',
    bpm: 112,
    melodia: `E4:0.5 F4:0.5 G4:0.5 G4:0.5 G4:0.5 F4:0.5 E4:0.5 A4:0.5 A4 |
              D4:0.5 E4:0.5 F4:0.5 F4:0.5 F4:0.5 E4:0.5 D4:0.5 G4:1.5 |
              E4:0.5 G4:0.5 G4:0.5 G4:0.5 F4:0.5 E4:0.5 A4:0.5 C5 |
              B4:0.5 A4:0.5 G4:0.5 F4:0.5 E4:0.5 D4:0.5 C4:1.5`,
  },
  doremifa: {
    titulo: 'Dó, Ré, Mi, Fá',
    figura: 'nota-musical',
    bpm: 100,
    melodia: `C4:0.5 D4:0.5 E4:0.5 F4:0.5 F4 F4 | C4:0.5 D4:0.5 C4:0.5 D4:0.5 D4 D4 |
              C4:0.5 G4:0.5 F4:0.5 E4:0.5 E4 E4 | C4:0.5 D4:0.5 E4:0.5 F4:0.5 F4 F4`,
  },
  martinho: {
    titulo: 'Frei Martinho',
    figura: 'sino',
    bpm: 104,
    // Frère Jacques (no Brasil também "Meu Lanche"): sol3 a lá4, 9 barras
    melodia: `C4 D4 E4 C4 | C4 D4 E4 C4 | E4 F4 G4:2 | E4 F4 G4:2 |
              G4:0.5 A4:0.5 G4:0.5 F4:0.5 E4 C4 | G4:0.5 A4:0.5 G4:0.5 F4:0.5 E4 C4 |
              C4 G3 C4:2 | C4 G3 C4:2`,
  },
};

const DIATONICOS = [0, 2, 4, 5, 7, 9, 11];
const ehBranca = (m) => DIATONICOS.includes(((m % 12) + 12) % 12);

/** notas (MIDI) das barras de um xilofone que cobre de `grave` até `agudo`, com pelo menos `minimo` barras */
export function barrasEntre(grave, agudo, minimo = 8) {
  const lista = [];
  for (let m = grave; m <= agudo; m++) if (ehBranca(m)) lista.push(m);
  let m = agudo;
  while (lista.length < minimo) { m++; if (ehBranca(m)) lista.push(m); }
  return lista;
}

/**
 * A canção pronta para tocar: notas (opcionalmente só as primeiras `frases` frases) e as barras.
 * Canção inteira: xilofone de pelo menos 8 barras (de dó4, ou do sol grave, até a nota mais aguda).
 * Só o começo (níveis dos pequenos): só as barras que o trecho usa, para os alvos ficarem bem grandes
 * e não haver barras "de enfeite" para errar.
 */
export function prepararCancao(id, { frases = null } = {}) {
  const c = CANCOES[id];
  if (!c) throw new Error('canção desconhecida: ' + id);
  const lida = lerMelodia(c.melodia);
  const parcial = !!frases && frases < lida.frases;
  const notas = parcial ? lida.notas.filter((n) => n.frase < frases) : lida.notas;
  const midis = (parcial ? notas : lida.notas).map((n) => n.midi);
  const grave = parcial ? Math.min(...midis) : Math.min(60, ...midis);
  const agudo = Math.max(...midis);
  return {
    id, ...c, notas,
    frases: parcial ? frases : lida.frases,
    barras: parcial ? barrasEntre(grave, agudo, 3) : barrasEntre(grave, agudo),
  };
}
