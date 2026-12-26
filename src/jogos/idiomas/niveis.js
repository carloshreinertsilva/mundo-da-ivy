// Níveis do jogo Idiomas, por faixa de idade (0: 3–4, 1: 5–6, 2: 7–8). Os 3 primeiros são grátis.
// Cada nível: { id, nome, palavras: [ids novos (3–4)], tipos: [mecânicas], opcoes?, desafios?, dialogos? }
//   Repetição espaçada: além das palavras novas, cada rodada traz de volta 1–2 palavras dos níveis
//   anteriores da mesma faixa (as menos ouvidas primeiro) — ver escolherAlvos em index.js.
// Mecânicas: ouvir (ouvir e tocar), pedir (comando "Touch the…"), pedirCor ("Touch the red ball!"),
//   pedirNumero ("Find three cats!"), memoria (pares figura↔som), lerFigura (palavra → figura),
//   lerPalavra (figura → palavra), completar ("I like ___"), contar ("I see ___ cats"), montar (blocos na
//   ordem) e dialogo (pergunta do Leleco → resposta).

const F0 = [
  { id: 'ola', nome: 'Cumprimentos: hello!', palavras: ['ola', 'bomdia', 'boanoite', 'obrigado'], tipos: ['ouvir'], opcoes: 2 },
  { id: 'cores-1', nome: 'Cores: vermelho, azul, amarelo', palavras: ['vermelho', 'azul', 'amarelo'], tipos: ['ouvir'], opcoes: 2 },
  { id: 'bichos-1', nome: 'Bichos: cachorro, gato, vaca, pato', palavras: ['cachorro', 'gato', 'vaca', 'pato'], tipos: ['ouvir'] },
  { id: 'frutas-1', nome: 'Frutas: maçã, banana, uva, morango', palavras: ['maca', 'banana', 'uva', 'morango'], tipos: ['ouvir'] },
  { id: 'numeros-1', nome: 'Números de 1 a 3', palavras: ['n1', 'n2', 'n3'], tipos: ['ouvir'] },
  { id: 'corpo-1', nome: 'Corpo: mão, pé, olhos, nariz', palavras: ['mao', 'pe', 'olhos', 'nariz'], tipos: ['ouvir'] },
  { id: 'cores-2', nome: 'Cores: verde, laranja, roxo, rosa', palavras: ['verde', 'laranja', 'roxo', 'rosa'], tipos: ['ouvir'] },
  { id: 'bichos-2', nome: 'Bichos: porco, cavalo, peixe, passarinho', palavras: ['porco', 'cavalo', 'peixe', 'passarinho'], tipos: ['ouvir'] },
  { id: 'roupas-1', nome: 'Roupas: camiseta, tênis, meias, boné', palavras: ['camiseta', 'tenis', 'meias', 'bone'], tipos: ['ouvir'] },
  { id: 'numeros-2', nome: 'Números 4 e 5', palavras: ['n4', 'n5', 'n3'], tipos: ['ouvir'] },
  { id: 'feira-1', nome: 'Feira: pão, queijo, ovo, leite', palavras: ['pao', 'queijo', 'ovo', 'leite'], tipos: ['ouvir'] },
  { id: 'corpo-2', nome: 'Corpo: orelha, boca, perna', palavras: ['orelha', 'boca', 'perna'], tipos: ['ouvir'] },
  { id: 'frutas-2', nome: 'Frutas: pera, melancia, abacaxi', palavras: ['pera', 'melancia', 'abacaxi'], tipos: ['ouvir'] },
  { id: 'bichos-3', nome: 'Bichos: leão, elefante, macaco, sapo', palavras: ['leao', 'elefante', 'macaco', 'sapo'], tipos: ['ouvir'] },
  { id: 'roupas-2', nome: 'Roupas: vestido, calça, chapéu', palavras: ['vestido', 'calca', 'chapeu'], tipos: ['ouvir'] },
  { id: 'feira-2', nome: 'Feira: cenoura, milho, tomate, batata', palavras: ['cenoura', 'milho', 'tomate', 'batata'], tipos: ['ouvir'] },
  { id: 'revisao', nome: 'Grande viagem (revisão)', palavras: [], revisao: 5, tipos: ['ouvir'] },
];

const F1 = [
  { id: 'ola', nome: 'Cumprimentos', palavras: ['ola', 'bomdia', 'boanoite', 'obrigado'], tipos: ['ouvir'] },
  { id: 'bola-cor', nome: 'A bola de que cor? (Touch the red ball!)', palavras: ['vermelho', 'azul', 'amarelo', 'verde'], tipos: ['pedirCor'], objetos: ['bola'] },
  { id: 'contar-1', nome: 'Contar até 5 (Find three cats!)', palavras: ['n1', 'n2', 'n3', 'n4', 'n5'], tipos: ['pedirNumero'] },
  { id: 'memoria-bichos', nome: 'Memória: bicho e som', palavras: ['cachorro', 'gato', 'vaca', 'pato', 'porco', 'cavalo'], tipos: ['memoria'], pares: 3 },
  { id: 'corpo', nome: 'Corpo: Touch the nose!', palavras: ['mao', 'pe', 'olhos', 'nariz', 'orelha', 'boca'], tipos: ['pedir'] },
  { id: 'cores-objetos', nome: 'Cores e objetos', palavras: ['laranja', 'roxo', 'rosa', 'vermelho', 'azul'], tipos: ['pedirCor'], objetos: ['bola', 'balao', 'estrela', 'coracao'] },
  { id: 'frutas', nome: 'Frutas: Touch the apple!', palavras: ['maca', 'banana', 'uva', 'morango', 'pera'], tipos: ['pedir', 'ouvir'] },
  { id: 'contar-2', nome: 'Contar de 6 a 10', palavras: ['n6', 'n7', 'n8', 'n9', 'n10'], tipos: ['pedirNumero'] },
  { id: 'roupas', nome: 'Roupas: Touch the hat!', palavras: ['camiseta', 'calca', 'tenis', 'chapeu', 'vestido', 'meias'], tipos: ['pedir'] },
  { id: 'memoria-frutas', nome: 'Memória: frutas', palavras: ['maca', 'banana', 'uva', 'morango', 'melancia', 'abacaxi'], tipos: ['memoria'], pares: 3 },
  { id: 'bichos-selva', nome: 'Bichos da selva', palavras: ['leao', 'elefante', 'macaco', 'sapo', 'urso'], tipos: ['pedir', 'ouvir'] },
  { id: 'feira', nome: 'Feira: Touch the bread!', palavras: ['pao', 'queijo', 'ovo', 'leite', 'cenoura', 'tomate'], tipos: ['pedir'] },
  { id: 'memoria-corpo', nome: 'Memória: corpo e roupas', palavras: ['mao', 'pe', 'nariz', 'chapeu', 'meias', 'bone'], tipos: ['memoria'], pares: 4 },
  { id: 'contar-mistura', nome: 'Contar de 1 a 10', palavras: ['n3', 'n5', 'n7', 'n8', 'n10'], tipos: ['pedirNumero'] },
  { id: 'cumprimentos-memoria', nome: 'Memória: cumprimentos', palavras: ['ola', 'bomdia', 'boanoite', 'obrigado'], tipos: ['memoria'], pares: 4 },
  { id: 'mistura', nome: 'Grande mistura', palavras: ['roxo', 'n6', 'cavalo', 'banana', 'boca', 'casaco'], revisao: 2, tipos: ['pedir', 'pedirCor', 'pedirNumero'], objetos: ['bola', 'balao', 'estrela', 'coracao'] },
];

const F2 = [
  { id: 'ler-frutas', nome: 'Ler: frutas', palavras: ['maca', 'banana', 'uva', 'morango', 'pera'], tipos: ['lerFigura'] },
  { id: 'ler-bichos', nome: 'Ler: bichos', palavras: ['cachorro', 'gato', 'pato', 'peixe', 'cavalo', 'passarinho'], tipos: ['lerPalavra'] },
  { id: 'dialogo-1', nome: 'Conversa: Hello! How are you?', tipos: ['dialogo'], dialogos: 1, palavras: [] },
  { id: 'gostar-frutas', nome: 'I like… (frutas)', palavras: ['maca', 'banana', 'uva', 'morango', 'melancia', 'abacaxi'], tipos: ['completar'] },
  { id: 'ler-cores', nome: 'Ler: cores', palavras: ['vermelho', 'azul', 'amarelo', 'verde', 'laranja', 'roxo', 'rosa'], tipos: ['lerFigura', 'lerPalavra'] },
  { id: 'ler-numeros', nome: 'Ler: números de 1 a 10', palavras: ['n2', 'n4', 'n6', 'n7', 'n8', 'n9', 'n10'], tipos: ['lerFigura', 'lerPalavra'] },
  { id: 'contar-frase', nome: 'I see ___ cats', palavras: ['n2', 'n3', 'n4', 'n5', 'n6'], tipos: ['contar'] },
  { id: 'dialogo-2', nome: 'Conversa: What is this?', tipos: ['dialogo'], dialogos: 2, palavras: [] },
  { id: 'ler-corpo', nome: 'Ler: corpo', palavras: ['mao', 'pe', 'olhos', 'nariz', 'orelha', 'boca', 'perna', 'dente'], tipos: ['lerFigura', 'lerPalavra'] },
  { id: 'montar-gostar', nome: 'Montar: I like apples', palavras: ['maca', 'cachorro', 'gato', 'banana', 'pao', 'queijo'], tipos: ['montar'] },
  { id: 'ler-roupas', nome: 'Ler: roupas', palavras: ['camiseta', 'calca', 'tenis', 'meias', 'vestido', 'bone', 'chapeu', 'luvas', 'cachecol', 'casaco'], tipos: ['lerFigura', 'lerPalavra'] },
  { id: 'gostar-feira', nome: 'I like… (feira)', palavras: ['pao', 'queijo', 'leite', 'mel', 'ovo', 'cenoura', 'tomate', 'batata'], tipos: ['completar'] },
  { id: 'dialogo-tudo', nome: 'Conversa: tudo junto', tipos: ['dialogo'], dialogos: 0, palavras: [] },
  { id: 'montar-ver', nome: 'Montar: I see three cats', palavras: ['n2', 'n3', 'n4', 'n5'], tipos: ['montar'], ver: true },
  { id: 'ler-feira', nome: 'Ler: comida da feira', palavras: ['pao', 'queijo', 'ovo', 'leite', 'milho', 'brocolis', 'abacate', 'batata'], tipos: ['lerFigura', 'lerPalavra'] },
  { id: 'desafio', nome: 'Grande desafio', palavras: ['leao', 'elefante', 'macaco', 'sapo', 'urso', 'coelho'], revisao: 2, tipos: ['lerFigura', 'completar', 'dialogo', 'montar'], dialogos: 0 },
];

const NIVEIS = [F0, F1, F2];
const DESAFIOS = [5, 6, 6];
const OPCOES = [3, 3, 3];

export function niveisDaFaixa(faixa) {
  const f = Math.max(0, Math.min(2, faixa | 0));
  return NIVEIS[f].map((n) => ({ desafios: DESAFIOS[f], opcoes: OPCOES[f], revisao: f === 0 ? 1 : 2, ...n }));
}

/** palavras já ensinadas antes do nível de índice i (mesma faixa), sem repetir */
export function palavrasAnteriores(faixa, i) {
  const lista = niveisDaFaixa(faixa).slice(0, i);
  return [...new Set(lista.flatMap((n) => n.palavras || []))];
}
