// Frases fixas do jogo Letras (para gravar em lote depois — PLANO §7).
// As frases dinâmicas são montadas com estes pedaços + o nome da letra ("bê") ou a palavra ("bola").

export const FALAS_LETRAS = {
  // estoura a letra
  estoura: 'Estoura a letra',                    // + "bê!"
  estouraAmbas: 'Grande e pequena!',
  estouraPequena: 'pequena',                     // "Estoura a letra bê pequena!"
  estouraPrimeira: 'Toca nos balões!',
  estouraDuas: 'Estoura as letras',              // + "á" + "e" + "ó!"
  e: 'e',
  ou: 'ou o',                                    // "Procura o á ou o ó!"
  maisUm: ['Pop!', 'Mais um!', 'Isso!'],
  ouro: ['Um balão dourado!', 'Estrelinhas!'],
  dicaBalao: 'Olha, é esse balão que está brilhando!',
  esseE: 'Esse é o',                             // + "ó."
  procura: 'Procura o',                          // + "á!"
  soletra: 'Estoura as letras de',               // + "gato" + "na ordem!"
  naOrdem: 'na ordem!',

  // com que letra começa / quem começa
  comeca: 'Com que letra começa',                // + "abelha?"
  quemComeca: 'Quem começa com',                 // + "bê?"
  de: 'de',                                      // "Bê de bola!"
  hMudo: 'O agá não tem som!',

  // maiúscula e minúscula
  par: 'Liga a letra grande com a letra pequena!',
  grande: 'grande com',                          // "Bê grande com bê pequeno!"
  pequeno: 'pequeno!',
  parFim: ['Todas ligadas!', 'Pares lindos!'],

  // letra que falta
  falta: 'Que letra está faltando?',
  faltava: 'Faltava o',                          // + "ó!"

  // monta a palavra
  monta: 'Monta a palavra',                      // + "gato!"
  montaPrimeira: 'Toca nas letras na ordem certa!',
  montaAgora: 'Agora o',                         // dica: "Agora o tê!"

  // ordem do alfabeto
  depois: 'Que letra vem depois do',             // + "cê?"
  antes: 'Que letra vem antes do',
  depoisDo: 'depois do',                         // "Dê, depois do cê!"
  antesDo: 'antes do',

  // rimas
  rima: 'O que rima com',                        // + "gato?"
  rimou: 'Essas duas rimam!',
  intruso: 'Uma dessas não rima! Qual é?',
  naoRima: 'Essa não rima!',

  // ouvir de novo
  ouvir: 'Ouvir de novo',
};
