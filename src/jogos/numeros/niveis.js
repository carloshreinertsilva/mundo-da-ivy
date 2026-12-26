// Níveis do jogo Números, por faixa de idade (0: 3–4, 1: 5–6, 2: 7–8).
// Cada nível: { id, nome, desafios, tipos: [...], ...parâmetros }
//   min, max        faixa de números (ou total máximo nas contas)
//   difMin          diferença mínima entre os grupos (comparar)
//   modo            'mais' | 'menos' | 'misto' (comparar) · 'depois' | 'antes' | 'misto' (sequência)
//   passo           contar pulando (pular)
//   maxGrupos, maxPorGrupo, notacao ('soma' | 'vezes')  (grupos)
//   opcoes          quantos botões de resposta (padrão: 3, 3, 4 por faixa)
//   padroes, meio   padrao: modelos da fila ('AB', 'AAB'...); meio: a lacuna pode cair no meio da fila
//   caixinhas       juntar: cada parcela numa caixinha de dez (quadro de dez), para não contar 20 soltos
// niveisDaFaixa acrescenta `faixa` (na faixa 0 nenhum número mostrado ou oferecido é zero).
// Os 3 primeiros de cada faixa são grátis (a trilha cuida do cadeado).

export const NIVEIS = [
  // ---------------- 3 e 4 anos ----------------
  // Contar, achar e comparar primeiro; "qual vem depois", juntar e tirar só nos níveis finais.
  // (A ordem mudou, mas os ids são os mesmos: o progresso salvo usa o id.)
  [
    { id: 'contar-3', nome: 'Contar até 3', tipos: ['contar'], min: 1, max: 3 },
    { id: 'achar-3', nome: 'Achar o número', tipos: ['achar'], min: 1, max: 3 },
    { id: 'contar-4', nome: 'Contar até 4', tipos: ['contar'], min: 2, max: 4 },
    { id: 'mais-4', nome: 'Onde tem mais?', tipos: ['comparar'], modo: 'mais', min: 1, max: 4, difMin: 2 },
    { id: 'contar-5', nome: 'Contar até 5', tipos: ['contar'], min: 2, max: 5 },
    { id: 'padrao-1', nome: 'O que vem agora?', tipos: ['padrao'], padroes: ['AB'], opcoes: 2 },
    { id: 'achar-5', nome: 'Achar o número até 5', tipos: ['achar'], min: 1, max: 5 },
    { id: 'menos-5', nome: 'Onde tem menos?', tipos: ['comparar'], modo: 'menos', min: 1, max: 5, difMin: 2 },
    { id: 'contar-6', nome: 'Contar até 6', tipos: ['contar'], min: 3, max: 6 },
    { id: 'maismenos-5', nome: 'Mais ou menos?', tipos: ['comparar'], modo: 'misto', min: 1, max: 5, difMin: 2 },
    { id: 'contar-8', nome: 'Contar até 8', tipos: ['contar'], min: 4, max: 8 },
    { id: 'contar-10', nome: 'Contar até 10', tipos: ['contar'], min: 5, max: 10 },
    { id: 'padrao-2', nome: 'Olha a fila!', tipos: ['padrao'], padroes: ['AB', 'AAB', 'ABC'], opcoes: 3 },
    { id: 'juntar-3', nome: 'Juntar até 4', tipos: ['somar'], min: 2, max: 4 },
    { id: 'depois-5', nome: 'Qual vem depois?', tipos: ['sequencia'], modo: 'depois', min: 2, max: 5 },
    { id: 'juntar-5', nome: 'Juntar até 5', tipos: ['somar'], min: 2, max: 5 },
    { id: 'tirar-4', nome: 'Foram embora!', tipos: ['subtrair'], min: 2, max: 4 },
    { id: 'mistura-5', nome: 'Grande mistura', tipos: ['contar', 'achar', 'comparar', 'somar'], modo: 'misto', min: 1, max: 5, difMin: 2, desafios: 6 },
  ],
  // ---------------- 5 e 6 anos ----------------
  [
    { id: 'contar-5', nome: 'Contar até 5', tipos: ['contar'], min: 1, max: 5 },
    { id: 'contar-10', nome: 'Contar até 10', tipos: ['contar'], min: 4, max: 10 },
    { id: 'mais-10', nome: 'Onde tem mais?', tipos: ['comparar'], modo: 'mais', min: 2, max: 10, difMin: 2 },
    { id: 'depois-10', nome: 'Qual vem depois?', tipos: ['sequencia'], modo: 'depois', min: 1, max: 9 },
    { id: 'antes-10', nome: 'Qual vem antes?', tipos: ['sequencia'], modo: 'antes', min: 2, max: 10 },
    { id: 'padrao-3', nome: 'O que vem agora?', tipos: ['padrao'], padroes: ['AB', 'ABC', 'AAB'] },
    { id: 'juntar-5', nome: 'Juntar até 5', tipos: ['somar'], min: 2, max: 5 },
    { id: 'menos-10', nome: 'Onde tem menos?', tipos: ['comparar'], modo: 'menos', min: 2, max: 10, difMin: 1 },
    { id: 'juntar-10', nome: 'Juntar até 10', tipos: ['somar'], min: 4, max: 10, opcoes: 4 },
    { id: 'tirar-5', nome: 'Tirar até 5', tipos: ['subtrair'], min: 2, max: 5 },
    { id: 'contar-15', nome: 'Contar até 15', tipos: ['contar'], min: 8, max: 15, opcoes: 4 },
    { id: 'tirar-10', nome: 'Tirar até 10', tipos: ['subtrair'], min: 4, max: 10, opcoes: 4 },
    { id: 'padrao-4', nome: 'O que falta na fila?', tipos: ['padrao'], padroes: ['AAB', 'ABB', 'ABC', 'AABB'], meio: true },
    { id: 'antesdepois-20', nome: 'Antes e depois até 20', tipos: ['sequencia'], modo: 'misto', min: 5, max: 19, opcoes: 4 },
    { id: 'contar-20', nome: 'Contar até 20', tipos: ['contar'], min: 10, max: 20, opcoes: 4 },
    { id: 'juntartirar-10', nome: 'Juntar e tirar', tipos: ['somar', 'subtrair'], min: 3, max: 10, opcoes: 4 },
    { id: 'juntar-20', nome: 'Juntar até 20', tipos: ['somar'], min: 8, max: 20, opcoes: 4, caixinhas: true },
    { id: 'mistura-20', nome: 'Grande mistura', tipos: ['contar', 'comparar', 'somar', 'subtrair', 'sequencia'], modo: 'misto', min: 3, max: 12, difMin: 1, opcoes: 4 },
  ],
  // ---------------- 7 e 8 anos ----------------
  [
    { id: 'juntar-10', nome: 'Juntar até 10', tipos: ['somar'], min: 4, max: 10 },
    { id: 'tirar-10', nome: 'Tirar até 10', tipos: ['subtrair'], min: 4, max: 10 },
    { id: 'contar-20', nome: 'Contar até 20', tipos: ['contar'], min: 10, max: 20 },
    { id: 'padrao-5', nome: 'O que falta na fila?', tipos: ['padrao'], padroes: ['ABC', 'ABB', 'AABB'], meio: true },
    { id: 'soma-10', nome: 'Somar até 10', tipos: ['soma'], min: 3, max: 10 },
    { id: 'sub-10', nome: 'Subtrair até 10', tipos: ['sub'], min: 3, max: 10 },
    { id: 'dezenas-30', nome: 'Dezenas até 30', tipos: ['dezenas'], min: 11, max: 30 },
    { id: 'juntar-20', nome: 'Juntar até 20', tipos: ['somar'], min: 10, max: 20, caixinhas: true },
    { id: 'soma-20', nome: 'Somar até 20', tipos: ['soma'], min: 8, max: 20 },
    { id: 'sub-20', nome: 'Subtrair até 20', tipos: ['sub'], min: 8, max: 20 },
    { id: 'dezenas-50', nome: 'Dezenas até 50', tipos: ['dezenas'], min: 11, max: 50 },
    { id: 'padrao-6', nome: 'Filas espertas', tipos: ['padrao'], padroes: ['ABAC', 'AABB', 'ABCB', 'ABBC'], meio: true },
    { id: 'pular-2', nome: 'Contar de 2 em 2', tipos: ['pular'], passo: 2, max: 30 },
    { id: 'dezenas-99', nome: 'Dezenas até 99', tipos: ['dezenas'], min: 20, max: 99 },
    { id: 'grupos-3', nome: 'Grupos iguais', tipos: ['grupos'], maxGrupos: 4, maxPorGrupo: 4, notacao: 'soma' },
    { id: 'soma-dezenas', nome: 'Somar dezenas', tipos: ['somadez'], max: 99 },
    { id: 'pular-5-10', nome: 'De 5 em 5 e de 10 em 10', tipos: ['pular'], passo: [5, 10], max: 100 },
    { id: 'grupos-5', nome: 'Vezes: grupos iguais', tipos: ['grupos'], maxGrupos: 5, maxPorGrupo: 5, notacao: 'vezes' },
    { id: 'somasub-20', nome: 'Somar e subtrair', tipos: ['soma', 'sub'], min: 6, max: 20 },
    { id: 'desafio', nome: 'Grande desafio', tipos: ['soma', 'sub', 'dezenas', 'grupos', 'pular'], min: 10, max: 20, passo: [2, 5, 10], maxGrupos: 5, maxPorGrupo: 4, notacao: 'vezes' },
  ],
];

const OPCOES_PADRAO = [3, 3, 4];
const DESAFIOS_PADRAO = [5, 6, 6];

export function niveisDaFaixa(faixa) {
  const f = Math.max(0, Math.min(2, faixa | 0));
  return NIVEIS[f].map((n) => ({
    desafios: DESAFIOS_PADRAO[f],
    opcoes: OPCOES_PADRAO[f],
    ...n,
    faixa: f,
  }));
}

/** fora da trilha: a brincadeira que o desenho "Os ossinhos da Amora" convida a fazer no fim (sempre grátis) */
const AVULSOS = [
  { id: 'desenho-contar', nome: 'Contar até 5', tipos: ['contar'], min: 1, max: 5, desafios: 4 },
];
export function nivelAvulso(id, faixa) {
  const n = AVULSOS.find((x) => x.id === id);
  const f = Math.max(0, Math.min(2, faixa | 0));
  return n ? { opcoes: OPCOES_PADRAO[f], ...n, faixa: f, avulso: true, indice: -1 } : null;
}
