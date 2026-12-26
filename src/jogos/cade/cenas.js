// Cenários do Cadê?: fundo desenhado por código (estica para qualquer tela), quem mora em cada um e os esconderijos.
//   ceu / chao   figuras (nomes de arte.js) que podem aparecer na faixa de cima / de baixo
//   linha        altura do horizonte (fração da tela); 0 = tudo é "chão" (fundo do mar, quarto, cozinha)
import { COBERTURAS } from '../bichos/cenarios.js';

const A = '#3B2440';
const alga = (c) => `<svg viewBox="0 0 160 110" preserveAspectRatio="none" aria-hidden="true"><g fill="${c}" stroke="${A}" stroke-width="5" stroke-linejoin="round"><path d="M14 110 Q2 70 24 34 Q40 72 40 110 Z"/><path d="M36 110 Q30 52 58 10 Q78 60 72 110 Z"/><path d="M70 110 Q72 40 100 22 Q116 66 104 110 Z"/><path d="M100 110 Q106 64 134 36 Q152 72 142 110 Z"/></g></svg>`;
const caixa = (c, d) => `<svg viewBox="0 0 160 110" preserveAspectRatio="none" aria-hidden="true"><g stroke="${A}" stroke-width="5" stroke-linejoin="round"><rect x="12" y="34" width="136" height="74" rx="8" fill="${c}"/><rect x="5" y="22" width="150" height="24" rx="8" fill="${d}"/></g><path d="M80 62 l7 14 l15 2 l-11 10 l3 15 l-14 -7 l-14 7 l3 -15 l-11 -10 l15 -2 z" fill="#fff" opacity=".85"/></svg>`;
const NEVE = COBERTURAS.pedra.replace(/#ADA3BC/g, '#EAF6FD').replace(/#C9C1D6/g, '#fff').replace(/#8F84A2/g, '#C4E1F2');
const DUNA = COBERTURAS.pedra.replace(/#ADA3BC/g, '#EBC374').replace(/#C9C1D6/g, '#F8DD9D').replace(/#8F84A2/g, '#D3A450');
const { moita, pedra, nuvem } = COBERTURAS;

const onda = (y, amp, n, cor, traco = true) => {
  let d = `M0 100 V${y}`; const p = 100 / n;
  for (let i = 0; i < n; i++) d += ` Q${i * p + p / 2} ${y + (i % 2 ? amp : -amp)} ${(i + 1) * p} ${y}`;
  return `<path d="${d} V100 Z" fill="${cor}"${traco ? ` stroke="${A}" stroke-opacity=".35" stroke-width="2.5" vector-effect="non-scaling-stroke"` : ''}/>`;
};
const listras = (cor, n) => Array.from({ length: n }, (_, i) => `<rect x="${(i * 100) / n}" y="0" width="${50 / n}" height="100" fill="${cor}"/>`).join('');

export const CENAS = {
  fazenda: {
    linha: 0.3, cores: ['#8FD8F5', '#D9F3FB'], esconde: [moita, pedra, moita], ceuEsconde: nuvem,
    svg: onda(27, 5, 3, '#A9DD7C') + onda(42, 4, 4, '#8FCF63') + onda(68, 4, 3, '#78BF50'),
    ceu: ['passarinho', 'borboleta', 'abelha', 'balao', 'pipa'],
    chao: ['vaca', 'porco', 'cavalo', 'galinha', 'pintinho', 'galo', 'pato', 'ovelha', 'cabra', 'coelho', 'cachorro', 'gato', 'trator', 'cenoura', 'milho', 'girassol'],
  },
  mar: {
    linha: 0, cores: ['#7FD6EE', '#2F8FC9'], esconde: [alga('#3FB27F'), pedra, alga('#F27B8A')],
    svg: onda(84, 3, 3, '#F3DFA2') + '<g fill="#fff" opacity=".35"><ellipse cx="18" cy="20" rx="1.6" ry="1.2"/><ellipse cx="24" cy="12" rx="1" ry=".8"/><ellipse cx="78" cy="34" rx="1.8" ry="1.3"/><ellipse cx="84" cy="24" rx="1" ry=".8"/><ellipse cx="50" cy="58" rx="1.4" ry="1"/></g>',
    ceu: [], chao: ['peixe', 'polvo', 'tartaruga', 'golfinho', 'baleia', 'caranguejo', 'tubarao', 'lula', 'agua-viva', 'baiacu', 'lagosta', 'camarao', 'foca', 'ancora'],
  },
  floresta: {
    linha: 0.26, cores: ['#BFE9C6', '#E6F7D8'], esconde: [moita, moita, pedra], ceuEsconde: moita,
    svg: `<g fill="#7DBB62" opacity=".55">${[4, 20, 39, 58, 76, 93].map((x, i) => `<rect x="${x - 1.4}" y="0" width="2.8" height="50"/><ellipse cx="${x}" cy="${i % 2 ? 6 : 10}" rx="11" ry="13"/>`).join('')}</g>` + onda(30, 4, 4, '#6DB553') + onda(62, 4, 3, '#579F43'),
    ceu: ['papagaio', 'borboleta', 'passarinho', 'abelha', 'coruja', 'morcego'],
    chao: ['macaco', 'onca', 'cobra', 'sapo', 'jacare', 'preguica', 'lobo', 'raposa', 'esquilo', 'ourico', 'urso', 'caracol', 'formiga', 'cogumelo', 'joaninha'],
  },
  praia: {
    linha: 0.36, cores: ['#7FD0F2', '#CDEFFB'], esconde: [DUNA, pedra, DUNA], ceuEsconde: nuvem,
    svg: onda(24, 1.6, 9, '#4DB6DE') + onda(35, 2, 6, '#F6DE9E') + onda(70, 3, 3, '#EFD084'),
    ceu: ['aviao', 'pipa', 'passarinho', 'balao', 'helicoptero'],
    chao: ['caranguejo', 'bola', 'sorvete', 'coco', 'chapeu', 'tartaruga', 'melancia', 'guarda-chuva', 'abacaxi', 'barco', 'foca', 'pirulito'],
  },
  cidade: {
    linha: 0.42, cores: ['#A8DCF7', '#E9F7FD'], esconde: [moita, caixa('#E9A05B', '#F5BE82'), moita], ceuEsconde: nuvem,
    svg: `<g stroke="${A}" stroke-opacity=".3" stroke-width=".3">${[[2, 18, 15, '#F7B2C4'], [18, 26, 12, '#FFD98A'], [31, 14, 14, '#B9A5E0'], [47, 24, 13, '#9FDCCB'], [61, 17, 15, '#FFC49B'], [77, 27, 10, '#F7B2C4'], [88, 20, 11, '#A9CDF2']].map(([x, y, w, c]) => `<rect x="${x}" y="${y}" width="${w}" height="40" fill="${c}"/>${[0, 1, 2].map((j) => `<rect x="${x + w * 0.2}" y="${y + 3 + j * 6}" width="${w * 0.22}" height="3" fill="#fff"/><rect x="${x + w * 0.58}" y="${y + 3 + j * 6}" width="${w * 0.22}" height="3" fill="#fff"/>`).join('')}`).join('')}</g><rect y="42" width="100" height="58" fill="#A5D67C"/><rect y="54" width="100" height="24" fill="#8C8798"/><path d="M0 66 H100" stroke="#fff" stroke-width="1.2" stroke-dasharray="6 5"/>`,
    ceu: ['aviao', 'helicoptero', 'balao', 'pipa', 'passarinho', 'foguete'],
    chao: ['carro', 'onibus', 'bicicleta', 'patinete', 'ambulancia', 'trem', 'skate', 'cachorro', 'gato', 'trator', 'caminhao-bombeiro', 'sorvete', 'flor'],
  },
  neve: {
    linha: 0.34, cores: ['#A9D5F3', '#EAF6FD'], esconde: [NEVE, NEVE, pedra], ceuEsconde: nuvem,
    svg: `<path d="M6 40 L24 12 L40 40 Z M50 40 L72 8 L94 40 Z" fill="#CFE6F5" stroke="${A}" stroke-opacity=".25" stroke-width=".4"/>` + onda(34, 3, 4, '#F8FDFF') + onda(66, 3, 3, '#E2F1FA'),
    ceu: ['coruja', 'aguia', 'lua', 'estrela'],
    chao: ['pinguim', 'foca', 'urso-polar', 'boneco-de-neve', 'cachecol', 'luvas', 'pinheiro', 'coelho', 'raposa', 'lobo', 'casa', 'casaco'],
  },
  quarto: {
    linha: 0, cores: ['#FBE3EF', '#FBE3EF'], esconde: [caixa('#8FD8E8', '#5CB9D0'), caixa('#FFD27A', '#F5B53C'), caixa('#C7A6E8', '#A77BCB')],
    svg: `<g opacity=".5">${listras('#F8CFE2', 10)}</g><rect y="44" width="100" height="56" fill="#E8B98A"/><path d="M0 44 H100" stroke="${A}" stroke-opacity=".4" stroke-width="1"/><path d="M0 62 H100 M0 80 H100" stroke="#D39F6C" stroke-width=".7"/><ellipse cx="50" cy="76" rx="38" ry="17" fill="#A9DDE8"/><ellipse cx="50" cy="76" rx="29" ry="12" fill="#CFEFF5"/>`,
    ceu: [], chao: ['ursinho', 'bola', 'carro', 'livro', 'dado', 'pipa', 'trem', 'ioio', 'meias', 'tenis', 'relogio', 'lampada', 'chapeu', 'giz-de-cera', 'tambor', 'aviao', 'guitarra'],
  },
  cozinha: {
    linha: 0, cores: ['#FFF2CF', '#FFF2CF'], esconde: [caixa('#F59B9B', '#E87474'), caixa('#A8D98A', '#7CC25A'), caixa('#8FD8E8', '#5CB9D0')],
    svg: `<g stroke="#F2DDA6" stroke-width=".6">${[10, 20, 30, 40].map((y) => `<path d="M0 ${y} H100"/>`).join('')}${Array.from({ length: 9 }, (_, i) => `<path d="M${(i + 1) * 10} 0 V46"/>`).join('')}</g><rect y="46" width="100" height="54" fill="#D9A06B"/><rect y="46" width="100" height="5" fill="#F4E4CF" stroke="${A}" stroke-opacity=".4" stroke-width=".6"/><path d="M33 51 V100 M67 51 V100" stroke="#B97F4E" stroke-width=".9"/>`,
    ceu: [], chao: ['maca', 'banana', 'uva', 'morango', 'laranja', 'pao', 'queijo', 'ovo', 'bolo', 'leite', 'cenoura', 'milho', 'tomate', 'colher', 'xicara', 'pera', 'brocolis', 'biscoito'],
  },
};

/** pistas: categoria -> o que vale em qualquer cena */
export const PISTAS = {
  voa: ['passarinho', 'borboleta', 'abelha', 'papagaio', 'coruja', 'morcego', 'joaninha', 'aguia'],
  fruta: ['maca', 'banana', 'uva', 'morango', 'laranja', 'pera', 'melancia', 'abacaxi', 'coco'],
  vestir: ['cachecol', 'luvas', 'casaco', 'chapeu', 'meias', 'tenis'],
  rodas: ['carro', 'onibus', 'bicicleta', 'patinete', 'ambulancia', 'trem', 'skate', 'trator', 'caminhao-bombeiro'],
  musica: ['tambor', 'guitarra'],
  penas: ['galinha', 'pintinho', 'galo', 'pato', 'passarinho', 'papagaio', 'coruja', 'pinguim', 'aguia'],
  quatro: ['vaca', 'porco', 'cavalo', 'ovelha', 'cabra', 'coelho', 'cachorro', 'gato', 'onca', 'lobo', 'raposa', 'urso', 'urso-polar', 'jacare', 'tartaruga'],
};
// quem poderia dar dúvida fica fora do cenário quando a pista é essa
export const DUVIDA = { voa: ['pato', 'galinha', 'galo', 'pintinho', 'aviao', 'helicoptero', 'balao', 'pipa', 'foguete'], fruta: ['tomate', 'cenoura', 'milho', 'brocolis'], vestir: ['oculos', 'guarda-chuva'], rodas: ['aviao', 'helicoptero', 'foguete'], musica: ['ioio'], penas: [], quatro: ['sapo', 'macaco', 'esquilo', 'ourico', 'preguica', 'foca'] };
