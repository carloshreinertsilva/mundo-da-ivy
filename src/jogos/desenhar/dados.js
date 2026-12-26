// Dados fixos do Desenhar: cores, pincéis, tamanhos e carimbos.

/** Paleta: as 8 primeiras são as "principais" (aparecem primeiro, inclusive para 3–4 anos). */
export const CORES = [
  { hex: '#E53935', nome: 'Vermelho' },
  { hex: '#FF8C1A', nome: 'Laranja' },
  { hex: '#FFD320', nome: 'Amarelo' },
  { hex: '#34B254', nome: 'Verde' },
  { hex: '#2F6FE4', nome: 'Azul' },
  { hex: '#8E4FD6', nome: 'Roxo' },
  { hex: '#FF5FA2', nome: 'Rosa' },
  { hex: '#3B2440', nome: 'Preto' },
  { hex: '#5CC8F5', nome: 'Azul-claro' },
  { hex: '#A8DC3C', nome: 'Verde-claro' },
  { hex: '#1FBFA8', nome: 'Verde-água' },
  { hex: '#22379A', nome: 'Azul-escuro' },
  { hex: '#C79BF2', nome: 'Lilás' },
  { hex: '#E3197E', nome: 'Rosa-choque' },
  { hex: '#FF7A6B', nome: 'Coral' },
  { hex: '#A0204F', nome: 'Vinho' },
  { hex: '#FFF07A', nome: 'Amarelo-claro' },
  { hex: '#8E5A2E', nome: 'Marrom' },
  { hex: '#9AA1AC', nome: 'Cinza' },
  { hex: '#FFFFFF', nome: 'Branco' },
  // tons de pele (nomes de comida, simpáticos e neutros)
  { hex: '#FAD7BC', nome: 'Pêssego' },
  { hex: '#E3AC7C', nome: 'Caramelo' },
  { hex: '#B97A50', nome: 'Canela' },
  { hex: '#6E4128', nome: 'Cacau' },
];

/** Pincéis. A ordem importa: os 3 primeiros são grátis (clube.js: liberado('pincel', i)). */
export const PINCEIS = [
  { id: 'lapis', nome: 'Lápis de cor', velocidade: true },
  { id: 'arco', nome: 'Arco-íris', velocidade: true },
  { id: 'giz', nome: 'Giz de cera' },
  { id: 'canetinha', nome: 'Canetinha' },
  { id: 'brilho', nome: 'Brilho', velocidade: true },
  { id: 'spray', nome: 'Spray' },
  { id: 'espelho', nome: 'Tinta mágica', velocidade: true },
  { id: 'carimbador', nome: 'Trilha de carimbos' },
];

/** Espessura do traço em pixels de tela (CSS); o motor converte para o buffer. */
export const TAMANHOS = [
  { nome: 'fino', traco: 5, carimbo: 64 },
  { nome: 'médio', traco: 11, carimbo: 100 },
  { nome: 'grosso', traco: 22, carimbo: 150 },
];

/** Carimbos: figuras de assets/art e os personagens. Os 6 primeiros são grátis (liberado('carimbo', i)). */
export const CARIMBOS = [
  { id: 'ivy', src: 'assets/chars/ivy.webp', nome: 'Ivy' },
  { id: 'amora', src: 'assets/chars/amora.webp', nome: 'Amora' },
  { id: 'leleco', src: 'assets/chars/leleco.webp', nome: 'Leleco' },
  { id: 'coracao' }, { id: 'estrela' }, { id: 'flor' },
  { id: 'sol' }, { id: 'nuvem' }, { id: 'arco-iris' }, { id: 'borboleta' }, { id: 'joaninha' }, { id: 'abelha' },
  { id: 'gato' }, { id: 'cachorro' }, { id: 'coelho' }, { id: 'pintinho' }, { id: 'vaca' }, { id: 'porco' },
  { id: 'peixe' }, { id: 'golfinho' }, { id: 'baleia' }, { id: 'tartaruga' }, { id: 'polvo' }, { id: 'caranguejo' },
  { id: 'leao' }, { id: 'elefante' }, { id: 'girafa' }, { id: 'macaco' }, { id: 'panda' }, { id: 'coruja' },
  { id: 'unicornio' }, { id: 'dinossauro' }, { id: 'dragao' }, { id: 'sapo' },
  { id: 'maca' }, { id: 'morango' }, { id: 'banana' }, { id: 'melancia' }, { id: 'sorvete' }, { id: 'bolo' },
  { id: 'girassol' }, { id: 'tulipa' }, { id: 'arvore' }, { id: 'casa' }, { id: 'castelo' },
  { id: 'carro' }, { id: 'aviao' }, { id: 'foguete' }, { id: 'balao' }, { id: 'barco' }, { id: 'trem' },
  { id: 'coroa' }, { id: 'estrela-brilhante' }, { id: 'presente' },
];

/** Guias de "desenho pontilhado": páginas simples de assets/colorir (lidas do índice). */
// As grátis são as que o índice marca com "gratis": true (as mesmas do Colorir).
export const GUIAS_PREFERIDAS = ['sorvete', 'borboleta', 'turma-ivy', 'turma-amora', 'balao', 'girassol', 'tartaruga', 'carro', 'coelho', 'joaninha', 'baleia', 'turma-casinha'];
