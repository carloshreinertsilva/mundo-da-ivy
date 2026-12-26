// Frases fixas do jogo Bichos (para gravar em lote depois — PLANO §7) e ajudantes para montar
// as frases dinâmicas com pedaços curtos ("Cadê" + "a girafa").

import { ARTE } from '../../dados/arte.js';

export const FALAS_BICHOS = {
  sombra: 'Quem é pela sombra?',
  sombraInversa: 'Qual é a sombra',             // + " do cavalo?"
  quemFaz: 'Quem faz',                          // + " muuu?"
  lerBalao: 'Lê o balão! Quem faz esse som?',
  esconderam: 'Os bichos se esconderam!',
  cade: 'Cadê',                                 // + " a girafa?"
  tocaEsconderijo: 'Toca para procurar!',
  achou: 'Achou!',
  aquiEsta: 'Aqui está',                        // + " o porco!"
  procuraDeNovo: 'Procura de novo!',
  ondeMora: 'Onde mora',                        // + " o pinguim?"
  tocaNaCasa: 'Toca na casa!',
  quemFazSom: 'Quem faz esse som?',
  quemDiferente: 'Quem é diferente?',
  quemSouEu: 'Quem sou eu?',
  eSou: 'Eu sou',                               // + " a girafa!"
  quantasPatas: 'Quantas patas tem',            // + " o galo?"
  come: 'come plantas ou carne?',
  ouvirDeNovo: 'Ouvir de novo',
  os: 'Os outros',
};

const rotulo = (n) => ARTE[n]?.rotulo || n;
const artigo = (n) => ARTE[n]?.artigo || 'o';

/** "o cavalo", "a vaca" */
export const oBicho = (n) => `${artigo(n)} ${rotulo(n)}`;
/** "O cavalo", "A vaca" */
export const OBicho = (n) => capitalizar(oBicho(n));
/** "do cavalo", "da vaca" */
export const doBicho = (n) => `d${artigo(n)} ${rotulo(n)}`;
/** "ele" / "ela" */
export const ele = (n) => (artigo(n) === 'a' ? 'ela' : 'ele');
/** "dele" / "dela" (concorda com o gênero do bicho: a baleia → "dela") */
export const dele = (n) => (artigo(n) === 'a' ? 'dela' : 'dele');
export const nomeBicho = rotulo;

export function capitalizar(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

/** "mamífero, ave ou peixe" */
export function listaOu(itens) {
  if (itens.length <= 1) return itens.join('');
  return `${itens.slice(0, -1).join(', ')} ou ${itens[itens.length - 1]}`;
}
