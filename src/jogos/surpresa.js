// Fases surpresa: quando a criança termina a trilha de um jogo, o app monta fases novas, uma de cada vez, sem fim.
// Cada uma combina brincadeiras que ela já conhece (as da trilha) com outra mistura e outros conteúdos; as
// perguntas continuam sorteadas a cada rodada e, em Letras e Números, puxam o que ainda escapa (ctx.fracos).
//
//   fasesSurpresa(jogo, faixa, quantas, trilha) -> [{ id: 'surpresa-k', nome, surpresa: k, ... }]     k = 1, 2, 3...
//
// A receita depende só de (jogo, faixa, k): a mesma fase volta igual na trilha e na revisão. Por isso:
//   - não mude a ordem das receitas de um jogo já publicado (acrescentar no fim também muda as fases seguintes);
//   - use só parâmetros que a trilha daquela faixa já usa, para não criar dificuldade nem tela que ninguém testou.

import { criarRng } from '../core/rng.js';

// ---------------- Letras ----------------
const LETRAS_0 = ['A', 'B', 'E', 'L', 'M', 'O', 'P', 'R', 'S', 'T', 'U', 'V'];
const COMUNS = [...'ABCDEFGIJLMNOPQRSTUVZ'];
const letras = [
  (r) => r.escolher([
    { nome: 'balões e figuras', tipos: ['estourar', 'quem'] },
    { nome: 'balões e primeira letra', tipos: ['estourar', 'comeca'] },
    { nome: 'primeira letra', tipos: ['comeca', 'quem'] },
    { nome: 'festa das letras', tipos: ['estourar', 'comeca', 'quem'] },
    { nome: 'rimas', tipos: ['rima'], faceis: true },
  ].map((x) => ({ ...x, letras: LETRAS_0, pool: LETRAS_0 }))),
  (r) => ({
    caixa: r.escolher(['ambas', 'minuscula']), letras: COMUNS, n: 3, primeira: true, tamanhos: r.escolher([[3, 4], [4, 4]]), posicao: r.escolher(['vogal', 'qualquer']),
    ...r.escolher([
      { nome: 'primeira letra e pares', tipos: ['comeca', 'par'] },
      { nome: 'figuras e balões', tipos: ['quem', 'estourar'] },
      { nome: 'palavras', tipos: ['falta', 'montar'] },
      { nome: 'balões e palavras', tipos: ['estourar', 'falta'] },
      { nome: 'mistura de letras', tipos: ['comeca', 'quem', 'falta'] },
      { nome: 'pares e palavras', tipos: ['par', 'montar'] },
      { nome: 'rimas', tipos: ['rima', 'intruso'] },
    ]),
  }),
  (r) => ({
    modo: 'misto', posicao: 'qualquer', tamanhos: r.escolher([[4, 5], [4, 6], [5, 6]]), acento: r.escolher([false, 'misto']), extras: r.int(0, 2),
    ...r.escolher([
      { nome: 'palavras', tipos: ['montar', 'falta'] },
      { nome: 'alfabeto e balões', tipos: ['ordem', 'soletrar'] },
      { nome: 'montar e estourar', tipos: ['montar', 'soletrar'] },
      { nome: 'alfabeto e palavras', tipos: ['ordem', 'falta'] },
      { nome: 'rimas', tipos: ['rima', 'intruso'] },
      { nome: 'desafio das letras', tipos: ['montar', 'falta', 'ordem', 'soletrar'] },
    ]),
  }),
];

// ---------------- Números ----------------
const numeros = [
  (r) => r.escolher([
    { nome: 'contar e achar', tipos: ['contar', 'achar'], min: 1, max: 5 },
    { nome: 'contar até 8', tipos: ['contar'], min: 4, max: 8 },
    { nome: 'contar até 10', tipos: ['contar'], min: 5, max: 10 },
    { nome: 'contar e comparar', tipos: ['contar', 'comparar'], modo: 'misto', min: 1, max: 5, difMin: 2 },
    { nome: 'contar e juntar', tipos: ['contar', 'somar'], min: 2, max: 5 },
    { nome: 'achar e vem depois', tipos: ['achar', 'sequencia'], modo: 'depois', min: 2, max: 5 },
    { nome: 'juntar e tirar', tipos: ['somar', 'subtrair'], min: 2, max: 4 },
    { nome: 'filas', tipos: ['padrao'], padroes: ['AB', 'AAB', 'ABC'] },
  ]),
  (r) => r.escolher([
    { nome: 'contar até 15', tipos: ['contar'], min: 8, max: 15, opcoes: 4 },
    { nome: 'contar até 20', tipos: ['contar'], min: 10, max: 20, opcoes: 4 },
    { nome: 'contar e comparar', tipos: ['contar', 'comparar'], modo: 'misto', min: 3, max: 10, difMin: 1 },
    { nome: 'juntar e tirar', tipos: ['somar', 'subtrair'], min: 3, max: 10, opcoes: 4 },
    { nome: 'antes, depois e contar', tipos: ['sequencia', 'contar'], modo: 'misto', min: 5, max: 15, opcoes: 4 },
    { nome: 'juntar e comparar', tipos: ['somar', 'comparar'], modo: 'misto', min: 3, max: 10, difMin: 1 },
    { nome: 'juntar até 20', tipos: ['somar'], min: 8, max: 20, opcoes: 4, caixinhas: true },
    { nome: 'filas', tipos: ['padrao'], padroes: ['AAB', 'ABB', 'ABC', 'AABB'], meio: true },
    { nome: 'mistura de números', tipos: ['contar', 'comparar', 'somar', 'subtrair', 'sequencia'], modo: 'misto', min: 3, max: 12, difMin: 1, opcoes: 4 },
  ]),
  (r) => r.escolher([
    { nome: 'somar e subtrair até 10', tipos: ['soma', 'sub'], min: 3, max: 10 },
    { nome: 'somar e subtrair até 20', tipos: ['soma', 'sub'], min: 6, max: 20 },
    { nome: 'dezenas até 50', tipos: ['dezenas'], min: 11, max: 50 },
    { nome: 'dezenas até 99', tipos: ['dezenas'], min: 20, max: 99 },
    { nome: 'de 2 em 2, 5 em 5 e 10 em 10', tipos: ['pular'], passo: [2, 5, 10], max: 100 },
    { nome: 'somas e grupos', tipos: ['soma', 'grupos'], min: 8, max: 20, maxGrupos: 5, maxPorGrupo: 4, notacao: r.escolher(['soma', 'vezes']) },
    { nome: 'grupos iguais', tipos: ['grupos'], maxGrupos: 5, maxPorGrupo: 5, notacao: 'vezes' },
    { nome: 'somar dezenas', tipos: ['somadez'], max: 99 },
    { nome: 'filas espertas', tipos: ['padrao'], padroes: ['ABAC', 'AABB', 'ABCB', 'ABBC'], meio: true },
    { nome: 'desafio dos números', tipos: ['soma', 'sub', 'dezenas', 'grupos', 'pular'], min: 10, max: 20, passo: [2, 5, 10], maxGrupos: 5, maxPorGrupo: 4, notacao: 'vezes' },
  ]),
];

// ---------------- Bichos ----------------
const bichos = [
  (r) => ({
    bichos: 'todos', n: 3, cobertura: r.escolher(['moita', 'pedra']), ambientes: r.escolher([['fazenda', 'mar'], ['mar', 'floresta'], ['fazenda', 'gelo']]),
    ...r.escolher([
      { nome: 'sombras e sons', tipos: ['sombra', 'som'] },
      { nome: 'sombras e esconde-esconde', tipos: ['sombra', 'esconde'] },
      { nome: 'sons e esconde-esconde', tipos: ['som', 'esconde'] },
      { nome: 'sombras e casas', tipos: ['sombra', 'mora'] },
      { nome: 'sons e casas', tipos: ['som', 'mora'] },
    ]),
  }),
  (r) => ({
    bichos: 'todos', n: 4, cobertura: r.escolher(['moita', 'pedra']), espiar: 1, dicas: 3, ambientes: r.escolher([['fazenda', 'mar', 'floresta'], ['mar', 'floresta', 'gelo']]),
    conjuntos: r.amostra(['mar', 'fazenda', 'gelo', 'voam', 'nadam'], 3),
    ...r.escolher([
      { nome: 'pistas e sombras', tipos: ['quemsou', 'sombra'] },
      { nome: 'diferente e casas', tipos: ['diferente', 'mora'] },
      { nome: 'sons e esconde-esconde', tipos: ['som', 'esconde'] },
      { nome: 'sombras e diferente', tipos: ['sombra', 'diferente'] },
      { nome: 'pistas e sons', tipos: ['quemsou', 'som'] },
      { nome: 'mistura de bichos', tipos: ['sombra', 'som', 'quemsou', 'diferente'] },
    ]),
  }),
  (r) => ({
    bichos: 'todos', n: 6, cobertura: 'moita', espiar: 2, dicas: r.int(2, 3), ambientes: ['savana', 'floresta', 'mar', 'gelo'],
    conjuntos: r.amostra(['aves', 'mamiferos', 'peixes', 'insetos', 'repteis'], 3),
    ...r.escolher([{ criterio: 'move', caixas: ['anda', 'voa', 'nada'] }, { criterio: 'patas', caixas: [2, 4, 6] }, { criterio: 'come', caixas: ['plantas', 'carne'] }]),
    ...r.escolher([
      { nome: 'pistas e diferente', tipos: ['quemsou', 'diferente'] },
      { nome: 'separar e pistas', tipos: ['classificar', 'quemsou'] },
      { nome: 'casas e sombras', tipos: ['mora', 'sombra'] },
      { nome: 'separar e diferente', tipos: ['classificar', 'diferente'] },
      { nome: 'sons e esconde-esconde', tipos: ['som', 'esconde'] },
      { nome: 'desafio dos bichos', tipos: ['quemsou', 'diferente', 'sombra', 'som'] },
    ]),
  }),
];

// ---------------- Idiomas e Escrever: conteúdo da trilha em novas combinações ----------------
/** junta as palavras de todos os níveis que usam a mesma brincadeira e sorteia um grupo novo */
function idiomas(r, trilha) {
  const base = r.escolher(trilha.filter((n) => n.palavras?.length >= 3));
  const chave = (n) => n.tipos.join();
  const juntas = [...new Set(trilha.filter((n) => chave(n) === chave(base)).flatMap((n) => n.palavras))];
  const palavras = r.amostra(juntas, Math.min(base.palavras.length, 6));
  return { ...base, palavras, nome: 'mais palavras' };
}

function tracar(r, trilha) {
  const base = r.escolher(trilha);
  // as mesmas formas difíceis ou fáceis ficam juntas: só mistura níveis do mesmo tipo (com ou sem tracejado)
  const iguais = trilha.filter((n) => !!n.semTracejado === !!base.semTracejado);
  const formas = r.amostra([...new Set(iguais.flatMap((n) => n.formas))], 5);
  return { nome: base.semTracejado ? 'sem tracejado' : 'novos traços', formas, semTracejado: base.semTracejado };
}

// ---------------- Mexe-Mexe ----------------
const alongar = (r, trilha, n) => ({ modo: 'alongar', movs: r.amostra([...new Set(trilha.flatMap((x) => x.partes.flatMap((p) => p.movs || [])))], n) });
function mexer(r, trilha, faixa) {
  const outras = trilha.flatMap((n) => n.partes).filter((p) => p.modo !== 'alongar');
  return { nome: 'sessão nova', partes: [alongar(r, trilha, 3 + (faixa > 0 ? 1 : 0)), r.escolher(outras)] };
}

/** brincadeiras em que repetir já traz conteúdo novo (cartas, figuras, receitas, músicas): volta uma da trilha */
function daTrilha(r, trilha) {
  // os primeiros níveis ficam fáceis demais para quem terminou tudo
  return { ...r.escolher(trilha.slice(Math.floor(trilha.length / 3))) };
}

const RECEITAS = {
  letras: (r, _, f) => letras[f](r),
  numeros: (r, _, f) => numeros[f](r),
  bichos: (r, _, f) => bichos[f](r),
  idiomas, tracar, mexer,
  memoria: daTrilha, quebracabeca: daTrilha, cozinha: daTrilha, musica: daTrilha,
  cade: daTrilha, sentir: daTrilha, rotina: daTrilha, junto: daTrilha, karaoke: daTrilha,
};

// os mesmos padrões de niveis.js de cada jogo
const PADRAO = {
  letras: (f) => ({ desafios: [5, 5, 6][f], opcoes: [3, 3, 4][f], estouros: [3, 3, 4][f], caixa: 'maiuscula', acento: false }),
  numeros: (f) => ({ desafios: [5, 6, 6][f], opcoes: [3, 3, 4][f], faixa: f }),
  bichos: (f) => ({ desafios: [5, 6, 6][f], opcoes: [3, 3, 4][f], espiar: 0 }),
};

/** nestes o conteúdo já é sorteado fase a fase; nos outros, o que varia é a receita */
const SORTEIAM_CONTEUDO = new Set(['idiomas', 'tracar', 'mexer']);
const conteudo = ({ id, nome, indice, surpresa, modelo, ...resto }) => JSON.stringify(resto);

/** as primeiras `quantas` fases surpresa do jogo nesta faixa; `trilha` = os níveis feitos à mão */
export function fasesSurpresa(jogoId, faixa, quantas, trilha) {
  const receita = RECEITAS[jogoId];
  if (!receita || !trilha.length) return [];
  const fases = [];
  for (let k = 1; k <= quantas; k++) {
    const recentes = [trilha.at(-1), ...fases].slice(-3);
    const repetida = (n) => recentes.some((x) => x.modelo === n.modelo || conteudo(x) === conteudo(n));
    let nova;
    // três fases seguidas nunca usam a mesma receita
    for (let t = 0; t < 20; t++) {
      const n = receita(criarRng(`surpresa:${jogoId}:${faixa}:${k}:${t}`), trilha, faixa);
      nova = { ...PADRAO[jogoId]?.(faixa), ...n, id: `surpresa-${k}`, nome: `Surpresa ${k}: ${n.nome}`, surpresa: k, modelo: SORTEIAM_CONTEUDO.has(jogoId) ? `${k}` : n.nome };
      if (!repetida(nova)) break;
    }
    fases.push(nova);
  }
  return fases;
}
