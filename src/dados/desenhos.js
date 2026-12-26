// Desenhos animados do Cineminha (src/telas/cineminha.js).
// video e capa ficam em assets/desenhos/ (feitos por desenhos/filme/exportar.sh).
import { icone } from '../core/icones.js';

// Quais vêm dentro do app e quais baixam: ver filmoteca.js. Vídeo novo ou refeito: node tool/catalogo-desenhos.mjs
// brincar: a brincadeira que o próprio desenho convida a fazer no fim (nível avulso, sempre grátis).
// A ordem é a da estante: vogais, consoantes, números e cores. Ao lado de cada capa há uma menor, <id>-mini.webp.
export const DESENHOS = [
  {
    id: 'amora-achou-um-a',
    nome: 'A Amora achou um A',
    video: 'assets/desenhos/amora-achou-um-a.mp4',
    capa: 'assets/desenhos/amora-achou-um-a.webp',
    brincar: { texto: 'Brincar com o A', letra: 'A', jogo: 'letras', nivel: 'desenho-a' },
  },
  {
    id: 'e-de-elefante',
    nome: 'E de Elefante',
    video: 'assets/desenhos/e-de-elefante.mp4',
    capa: 'assets/desenhos/e-de-elefante.webp',
    brincar: { texto: 'Brincar com o E', letra: 'E', jogo: 'letras', nivel: 'desenho-e' },
  },
  {
    id: 'i-de-ivy',
    nome: 'I de Ivy',
    video: 'assets/desenhos/i-de-ivy.mp4',
    capa: 'assets/desenhos/i-de-ivy.webp',
    brincar: { texto: 'Brincar com o I', letra: 'I', jogo: 'letras', nivel: 'desenho-i' },
  },
  {
    id: 'leleco-achou-um-ovo',
    nome: 'O Leleco achou um Ovo',
    video: 'assets/desenhos/leleco-achou-um-ovo.mp4',
    capa: 'assets/desenhos/leleco-achou-um-ovo.webp',
    brincar: { texto: 'Brincar com o O', letra: 'O', jogo: 'letras', nivel: 'desenho-o' },
  },
  {
    id: 'u-de-uva',
    nome: 'U de Uva',
    video: 'assets/desenhos/u-de-uva.mp4',
    capa: 'assets/desenhos/u-de-uva.webp',
    brincar: { texto: 'Brincar com o U', letra: 'U', jogo: 'letras', nivel: 'desenho-u' },
  },
  {
    id: 'bola-da-amora',
    nome: 'Cadê a bola da Amora?',
    video: 'assets/desenhos/bola-da-amora.mp4',
    capa: 'assets/desenhos/bola-da-amora.webp',
    brincar: { texto: 'Brincar com o B', letra: 'B', jogo: 'letras', nivel: 'desenho-b' },
  },
  {
    id: 'c-de-cachorro',
    nome: 'C de Cachorro',
    video: 'assets/desenhos/c-de-cachorro.mp4',
    capa: 'assets/desenhos/c-de-cachorro.webp',
    brincar: { texto: 'Brincar com o C', letra: 'C', jogo: 'letras', nivel: 'desenho-c' },
  },
  {
    id: 'l-de-leleco',
    nome: 'L de Leleco',
    video: 'assets/desenhos/l-de-leleco.mp4',
    capa: 'assets/desenhos/l-de-leleco.webp',
    brincar: { texto: 'Brincar com o L', letra: 'L', jogo: 'letras', nivel: 'desenho-l' },
  },
  {
    id: 'm-de-mamae',
    nome: 'M de Mamãe',
    video: 'assets/desenhos/m-de-mamae.mp4',
    capa: 'assets/desenhos/m-de-mamae.webp',
    brincar: { texto: 'Brincar com o M', letra: 'M', jogo: 'letras', nivel: 'desenho-m' },
  },
  {
    id: 'p-de-pato',
    nome: 'P de Pato',
    video: 'assets/desenhos/p-de-pato.mp4',
    capa: 'assets/desenhos/p-de-pato.webp',
    brincar: { texto: 'Brincar com o P', letra: 'P', jogo: 'letras', nivel: 'desenho-p' },
  },
  {
    id: 's-de-sol',
    nome: 'S de Sol',
    video: 'assets/desenhos/s-de-sol.mp4',
    capa: 'assets/desenhos/s-de-sol.webp',
    brincar: { texto: 'Brincar com o S', letra: 'S', jogo: 'letras', nivel: 'desenho-s' },
  },
  {
    id: 'ossinhos-da-amora',
    nome: 'Os ossinhos da Amora',
    video: 'assets/desenhos/ossinhos-da-amora.mp4',
    capa: 'assets/desenhos/ossinhos-da-amora.webp',
    brincar: { texto: 'Contar até 5', letra: '5', jogo: 'numeros', nivel: 'desenho-contar' },
  },
  {
    id: 'arco-iris-perdeu-as-cores',
    nome: 'O arco-íris perdeu as cores',
    video: 'assets/desenhos/arco-iris-perdeu-as-cores.mp4',
    capa: 'assets/desenhos/arco-iris-perdeu-as-cores.webp',
    brincar: { texto: 'Pintar', icone: icone('colorir'), jogo: 'colorir', nivel: 'pagina-turma-arco-iris' },
  },
];

export const miniatura = (d) => d.mini || d.capa.replace(/\.webp$/, '-mini.webp');

/** o desenho para ver em seguida: o próximo que ainda não foi visto; vistos todos, o seguinte da estante */
export function proximoDesenho(id, vistos = {}, serve = () => true) {
  const i = DESENHOS.findIndex((d) => d.id === id);
  const fila = [...DESENHOS.slice(i + 1), ...DESENHOS.slice(0, Math.max(0, i))].filter(serve);
  return fila.find((d) => !vistos[d.id]) || fila[0] || null;
}
