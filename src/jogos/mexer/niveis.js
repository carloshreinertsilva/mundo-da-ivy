// Níveis do Mexe-Mexe por faixa. Cada nível é uma sessão de 1,5 a 4 minutos:
// aviso de segurança → partes (alongar / mandou / estatua / sequencia) → respiração para acalmar.
//
// Partes:
//   { modo: 'alongar', movs: [...] }                     movimentos na ordem
//   { modo: 'mandou', ordens: n, pegadinhas: p }          "A Amora mandou" (pegadinha = ordem sem "A Amora mandou")
//   { modo: 'estatua', rodadas: n, poses: bool }          dança da estátua (poses: "Estátua de girafa!")
//   { modo: 'sequencia', seqs: n, tamanho: t }            mostra t movimentos em sequência e a criança repete

/** parâmetros de cada faixa: batidas (vezes), segundos (segurar), ms por batida, respiros no fim */
export const PARAM = [
  { contagem: 4, segurar: 3, ritmo: 1300, respiros: 2, danca: [3000, 6000], congela: 3, inspira: 2600, mandouBatidas: 2 },
  { contagem: 6, segurar: 5, ritmo: 1100, respiros: 3, danca: [4000, 8000], congela: 4, inspira: 3000, mandouBatidas: 3 },
  { contagem: 8, segurar: 7, ritmo: 1000, respiros: 3, danca: [4000, 9000], congela: 5, inspira: 3200, mandouBatidas: 3 },
];

const alongar = (...movs) => ({ modo: 'alongar', movs });
const mandou = (ordens, pegadinhas = 0) => ({ modo: 'mandou', ordens, pegadinhas });
const estatua = (rodadas, poses = false) => ({ modo: 'estatua', rodadas, poses });
const sequencia = (seqs, tamanho) => ({ modo: 'sequencia', seqs, tamanho });
const N = (id, nome, partes, extra = {}) => ({ id, nome, partes, ...extra });

const FAIXA0 = [
  N('bichinhos', 'Alongamento de bichinho', [alongar('cachorro', 'girafa', 'sapo', 'tatu', 'espreguicar')]),
  N('estatua-1', 'Dança da estátua', [estatua(3)]),
  N('mandou-1', 'A Amora mandou', [mandou(5)]),
  N('voar', 'Voar como o Leleco', [alongar('leleco', 'marchar', 'girafa', 'arvore', 'tatu')]),
  N('estatua-2', 'Dança da estátua 2', [estatua(4)]),
  N('ceu', 'Do céu até os pés', [alongar('espreguicar', 'tocar_pes', 'girar_bracos', 'sapo', 'estatua')]),
  N('mandou-2', 'A Amora mandou 2', [mandou(6)]),
  N('amora', 'Pular com a Amora', [alongar('pular_amora', 'cachorro', 'sapo', 'leleco', 'tatu')]),
  N('misto-1', 'Bichinhos e estátua', [alongar('girafa', 'sapo', 'arvore'), estatua(2)]),
  N('calma', 'Bem calminho', [alongar('espreguicar', 'arvore', 'tatu', 'cachorro')], { respiros: 3 }),
  N('mandou-3', 'A Amora mandou 3', [mandou(6)]),
  N('festa', 'Festa do Mexe-Mexe', [alongar('marchar', 'leleco'), estatua(2), mandou(3)]),
];

const FAIXA1 = [
  N('bichinhos', 'Alongamento de bichinho', [alongar('cachorro', 'girafa', 'sapo', 'tatu', 'leleco')]),
  N('estatua-1', 'Dança da estátua', [estatua(4)]),
  N('mandou-1', 'A Amora mandou', [mandou(6, 1)]),
  N('polichinelo', 'Polichinelo', [alongar('polichinelo', 'marchar', 'girafa', 'arvore', 'tatu')]),
  N('estatua-2', 'Dança da estátua 2', [estatua(4)]),
  N('ceu', 'Do céu até os pés', [alongar('espreguicar', 'tocar_pes', 'girar_bracos', 'polichinelo', 'estatua')]),
  N('mandou-2', 'A Amora mandou 2', [mandou(7, 2)]),
  N('amora', 'Pular com a Amora', [alongar('pular_amora', 'cachorro', 'sapo', 'leleco', 'arvore')]),
  N('misto-1', 'Bichinhos e estátua', [alongar('polichinelo', 'sapo', 'girafa'), estatua(3)]),
  N('sequencia-1', 'Sequência de dois', [sequencia(2, 2)]),
  N('calma', 'Bem calminho', [alongar('espreguicar', 'arvore', 'tatu', 'cachorro')], { respiros: 4 }),
  N('mandou-3', 'A Amora mandou 3', [mandou(8, 2)]),
  N('estatua-3', 'Estátua de bicho', [estatua(5, true)]),
  N('sequencia-2', 'Sequência de dois 2', [sequencia(3, 2)]),
  N('festa', 'Festa do Mexe-Mexe', [alongar('marchar', 'polichinelo'), estatua(2), mandou(4, 1)]),
];

const FAIXA2 = [
  N('bichinhos', 'Alongamento de bichinho', [alongar('cachorro', 'girafa', 'sapo', 'tatu', 'leleco', 'arvore')]),
  N('estatua-1', 'Estátua de bicho', [estatua(5, true)]),
  N('mandou-1', 'A Amora mandou', [mandou(8, 2)]),
  N('sequencia-1', 'Sequência de três', [sequencia(2, 3)]),
  N('polichinelo', 'Polichinelo e moinho', [alongar('polichinelo', 'marchar', 'girar_bracos', 'tocar_pes', 'arvore', 'estatua')]),
  N('mandou-2', 'A Amora mandou 2', [mandou(9, 3)]),
  N('estatua-2', 'Estátua de bicho 2', [estatua(5, true)]),
  N('sequencia-2', 'Sequência de três 2', [sequencia(3, 3)]),
  N('forca', 'Bichos fortes', [alongar('sapo', 'polichinelo', 'pular_amora', 'girafa', 'cachorro', 'tatu')]),
  N('mandou-3', 'A Amora mandou 3', [mandou(10, 3)]),
  N('calma', 'Bem calminho', [alongar('espreguicar', 'arvore', 'cachorro', 'tatu')], { respiros: 5 }),
  N('sequencia-3', 'Sequência de quatro', [sequencia(2, 4)]),
  N('estatua-3', 'Estátua de bicho 3', [estatua(6, true)]),
  N('mandou-4', 'A Amora mandou 4', [mandou(10, 4)]),
  N('festa', 'Festa do Mexe-Mexe', [alongar('polichinelo', 'sapo'), sequencia(1, 3), estatua(2, true), mandou(4, 2)]),
];

export function niveisDaFaixa(faixa) {
  const f = [FAIXA0, FAIXA1, FAIXA2][faixa] || FAIXA0;
  return f.map((n) => ({ ...n, partes: n.partes.map((p) => ({ ...p })) }));
}

/** a pausa ativa: 1 minutinho, 2 ou 3 movimentos sorteados destes (seguros em qualquer lugar) */
export const MOVS_PAUSA = ['espreguicar', 'girafa', 'leleco', 'marchar', 'girar_bracos', 'tocar_pes', 'arvore', 'sapo'];
