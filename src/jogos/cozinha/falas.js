// Falas do jogo Cozinha. Toda frase dita sai daqui (para gravar em lote: src/jogos/cozinha/falas-voz.json,
// gerado por listarFalas() — `node src/jogos/cozinha/gerar-falas-voz.mjs`). Frases dinâmicas são frases
// INTEIRAS de um conjunto fechado (ex.: "Põe três bananas na cestinha!"); quando a combinação seria grande,
// a fala vem em pedaços curtos ditos em sequência ("A receita pede cinco morangos." + "Na cestinha já tem dois.").
//
// Tom: sem "proibido", "ruim", culpa, calorias, peso ou corpo. Doce é "de vez em quando, para dia de festa".

import { ARTE } from '../../dados/arte.js';
import { porExtenso, FALAS } from '../../dados/falas.js';
import { CORES, POR_COR, COR_DE, FESTA, FEIRA, RECEITAS, ARCO_IRIS } from './dados.js';

const rot = (n) => ARTE[n]?.rotulo || n;
const art = (n) => ARTE[n]?.artigo || 'o';
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export const FALAS_COZINHA = {
  // prato
  pratoLivre: 'Vamos montar um prato colorido! Toca nas comidas.',
  pratoPronto: ['Que prato colorido!', 'Olha quantas cores!', 'Prato arco-íris!', 'Que prato lindo!'],
  arcoIris: 'Vamos comer o arco-íris! Uma coisa de cada cor.',
  almoco: 'Prato de almoço: arroz, feijão, uma coisa verde e uma laranja!',
  festaIntro: 'Fruta, verdura e legume são de todo dia. Doce é de vez em quando!',
  festaDepois: 'Agora é o prato de todo dia.',
  outraCor: 'Procura outra cor.',
  // feira
  feiraIntro: 'Vamos à feira! A Amora ajuda a carregar a cestinha.',
  amoraComidinha: 'A Amora tem a comidinha dela: ração de cachorro!',
  amoraPetisco: 'E um petisco de cachorro para a Amora!',
  cestinhaCheia: ['Cestinha cheia!', 'Contou certinho!', 'Isso! Tudo na cestinha!'],
  listaIntro: 'Olha a lista da receita. Põe na cestinha o que falta!',
  quantosFaltamM: 'Quantos faltam?',
  quantosFaltamF: 'Quantas faltam?',
  quantosTodoM: 'Quantos são ao todo?',
  quantosTodoF: 'Quantas são ao todo?',
  contaDeNovo: 'Hum, conta de novo!',
  // receita
  qualPrimeiro: 'O que vem primeiro?',
  qualAgora: 'O que vem agora?',
  tocaParaFazer: 'Toca para fazer!',
  ordem: 'Toca nos passos na ordem certa!',
  aindaNao: 'Ainda não! Isso vem depois.',
  maosPrimeiro: 'Antes de tudo, lavar as mãos!',
  comAdulto: 'Essa parte é com um adulto!',
  fazDeVerdade: 'Agora faz de verdade com alguém da família!',
};

// ---------------- prato ----------------
/** "Põe uma comida vermelha no prato!" */
export const pedeCor = (cor) => `Põe uma comida ${CORES[cor].fem} no prato!`;
/** "Vermelho! O morango." */
export const comentaCor = (comida) => `${cap(CORES[COR_DE[comida]].nome)}! ${cap(art(comida))} ${rot(comida)}.`;
/** a cor pode ser de fruta, verdura ou legume, então a meta fala de "coisa" (feminino): "uma coisa verde" */
const ehComidaCerta = (m) => m === 'branco' || m === 'marrom';
/** nome de um lugar da meta: cor ('uma coisa verde'; 'uma verde' depois da primeira) ou comida certa ('o arroz') */
const nomeMeta = (m, curto = false) => (ehComidaCerta(m) ? (m === 'branco' ? 'o arroz' : 'o feijão') : `uma ${curto ? '' : 'coisa '}${CORES[m].fem}`);
/** "Põe no prato uma coisa vermelha, uma amarela e uma verde!" (metas em ordem do arco-íris) */
export function pedeMeta(metas) {
  let jaDisse = false;
  const nomes = metas.map((m) => { const n = nomeMeta(m, jaDisse); if (!ehComidaCerta(m)) jaDisse = true; return n; });
  const lista = nomes.length === 1 ? nomes[0] : `${nomes.slice(0, -1).join(', ')} e ${nomes[nomes.length - 1]}`;
  return `Põe no prato ${lista}!`;
}
/** erro: "A maçã é vermelha!" (+ "Falta uma coisa verde." | "Procura outra cor.") */
export const esseE = (comida) => {
  const c = CORES[COR_DE[comida]], fem = art(comida) === 'a', cor = fem ? c.fem : c.nome;
  // "maçã verde" já diz a cor no nome: "Essa é verde!"
  return rot(comida).includes(cor) ? `${fem ? 'Essa' : 'Esse'} é ${cor}!` : `${cap(art(comida))} ${rot(comida)} é ${cor}!`;
};
export const falta = (m) => `Falta ${nomeMeta(m)}.`;
export const jaTemCor = (cor) => (ehComidaCerta(cor) ? `Já tem ${cor === 'branco' ? 'arroz' : 'feijão'} no prato!` : `Já tem uma coisa ${CORES[cor].fem} no prato!`);
/** "Bolo é de vez em quando, para dia de festa!" */
export const festa = (n) => `${cap(rot(n))} é de vez em quando, para dia de festa!`;

// ---------------- feira ----------------
const qtd = (n, fruta) => (n === 1 ? `${FEIRA[fruta].fem ? 'uma' : 'um'} ${rot(fruta)}` : `${porExtenso(n, { feminino: FEIRA[fruta].fem })} ${FEIRA[fruta].plural}`);
/** "Põe três bananas na cestinha!" */
export const pedeFeira = (n, fruta) => `Põe ${qtd(n, fruta)} na cestinha!`;
/** "E duas maçãs!" (segundo pedido junto) */
export const eMais = (n, fruta) => `E ${qtd(n, fruta)}!`;
/** contagem em voz alta: "Uma!", "Dois!" */
export const conta = (n, fem) => `${cap(porExtenso(n, { feminino: fem }))}!`;
/** "Esse é o tomate!" + "Procura a banana." */
export const esseFruta = (n) => (art(n) === 'a' ? `Essa é a ${rot(n)}!` : `Esse é o ${rot(n)}!`);
export const procura = (fruta) => `Procura ${art(fruta)} ${rot(fruta)}.`;
/** "Já tem todas as bananas!" */
export const jaTodas = (fruta) => `Já tem ${FEIRA[fruta].fem ? 'todas as' : 'todos os'} ${FEIRA[fruta].plural}!`;
/** faixa 2: "A receita pede cinco morangos." + "Na cestinha já tem dois." + "Quantos faltam?" */
export const receitaPede = (n, fruta) => `A receita pede ${qtd(n, fruta)}.`;
export const jaTem = (k, fem) => `Na cestinha já tem ${porExtenso(k, { feminino: fem })}.`;
/** faixa 2: "A Ivy pegou três laranjas." + "A Amora trouxe mais duas na cestinha." + "Quantas são ao todo?" */
export const ivyPegou = (n, fruta) => `A Ivy pegou ${qtd(n, fruta)}.`;
export const amoraTrouxe = (k, fem) => `A Amora trouxe mais ${porExtenso(k, { feminino: fem })} na cestinha.`;

// ---------------- receita ----------------
export const passoFala = (p) => p.texto;

/** todas as frases que o jogo pode dizer (com quem fala), para a gravação em lote */
export function listarFalas() {
  const s = new Set();
  const add = (x) => (Array.isArray(x) ? x.forEach(add) : s.add(x));
  Object.values(FALAS_COZINHA).forEach(add);
  add(FALAS.acertos); add(FALAS.quase); add(FALAS.dica);
  // prato
  for (const cor of Object.keys(CORES)) { add(pedeCor(cor)); add(jaTemCor(cor)); }
  for (const comida of Object.keys(COR_DE)) { add(comentaCor(comida)); add(esseE(comida)); }
  for (const m of Object.keys(CORES)) add(falta(m));
  FESTA.forEach((n) => add(festa(n)));
  // metas possíveis: combinações em ordem do arco-íris (2 a 5 cores) e o almoço
  const combos = (lista, k, ini = 0, atual = []) => (atual.length === k ? [atual] :
    lista.slice(ini).flatMap((_, i) => combos(lista, k, ini + i + 1, [...atual, lista[ini + i]])));
  for (let k = 1; k <= 5; k++) combos(ARCO_IRIS, k).forEach((c) => add(pedeMeta(c)));
  // feira
  for (const fruta of Object.keys(FEIRA)) {
    for (let n = 1; n <= 10; n++) { add(pedeFeira(n, fruta)); add(eMais(n, fruta)); add(receitaPede(n, fruta)); add(ivyPegou(n, fruta)); }
    add(esseFruta(fruta)); add(procura(fruta)); add(jaTodas(fruta));
  }
  for (let n = 1; n <= 10; n++) {
    for (const fem of [false, true]) { add(conta(n, fem)); add(jaTem(n, fem)); add(amoraTrouxe(n, fem)); }
  }
  // receitas
  for (const r of Object.values(RECEITAS)) {
    add(r.intro); add(r.fim); r.passos.forEach((p) => add(p.texto));
    if (r.extra) add(r.extra.texto);
  }
  return [...s].map((texto) => ({ texto, lang: 'pt-BR', quem: 'ivy' }));
}

export { POR_COR };
