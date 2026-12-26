// Recursos de arte: índice de assets/art (src/dados/arte.js, gerado pela preparação de arte)
// com substituto em emoji enquanto a arte não existe.
//
//   await carregarRecursos()   -> chamado uma vez na inicialização
//   arteURL(nome)              -> caminho do SVG (ou um SVG com emoji, se ainda não houver arte)
//   rotuloArte(nome)           -> "maçã", "cachorro"... (do índice, ou um palpite)
//   artigoArte(nome)           -> 'o' | 'a' | 'os' | 'as' (do índice, ou um palpite)
//   temArte(nome)              -> true se existe arquivo de verdade
//   listaArte(categoria?)      -> nomes conhecidos (do índice; vazio se ainda não houver)

let ARTE = {};
let CATEGORIAS = {};

export const EMOJI = {
  // bichos
  cachorro: '🐶', gato: '🐱', vaca: '🐮', porco: '🐷', galinha: '🐔', pintinho: '🐤', pato: '🦆', cavalo: '🐴',
  ovelha: '🐑', cabra: '🐐', coelho: '🐰', burro: '🫏', peru: '🦃', galo: '🐓',
  leao: '🦁', tigre: '🐯', urso: '🐻', macaco: '🐵', elefante: '🐘', girafa: '🦒', zebra: '🦓', raposa: '🦊',
  lobo: '🐺', panda: '🐼', coala: '🐨', esquilo: '🐿️', ourico: '🦔', coruja: '🦉', sapo: '🐸', tartaruga: '🐢',
  cobra: '🐍', jacare: '🐊', hipopotamo: '🦛', rinoceronte: '🦏', camelo: '🐫', canguru: '🦘', preguica: '🦥',
  peixe: '🐟', baleia: '🐳', golfinho: '🐬', polvo: '🐙', caranguejo: '🦀', tubarao: '🦈', foca: '🦭',
  estrela_do_mar: '⭐', agua_viva: '🪼', camarao: '🦐', lula: '🦑', pinguim: '🐧', cavalo_marinho: '🐠',
  abelha: '🐝', borboleta: '🦋', joaninha: '🐞', formiga: '🐜', caracol: '🐌', minhoca: '🪱', passaro: '🐦',
  papagaio: '🦜', pavao: '🦚', flamingo: '🦩', aguia: '🦅', dinossauro: '🦕', unicornio: '🦄', dragao: '🐉',
  rato: '🐭', hamster: '🐹', vaca_leiteira: '🐄',
  // comidas
  maca: '🍎', banana: '🍌', uva: '🍇', laranja: '🍊', morango: '🍓', melancia: '🍉', abacaxi: '🍍', pera: '🍐',
  cereja: '🍒', limao: '🍋', manga: '🥭', pessego: '🍑', kiwi: '🥝', coco: '🥥', abacate: '🥑', cenoura: '🥕',
  milho: '🌽', brocolis: '🥦', tomate: '🍅', batata: '🥔', pao: '🍞', queijo: '🧀', ovo: '🥚', bolo: '🍰',
  sorvete: '🍦', biscoito: '🍪', pirulito: '🍭', bala: '🍬', chocolate: '🍫', pipoca: '🍿', pizza: '🍕',
  leite: '🥛', suco: '🧃', mel: '🍯', melao: '🍈',
  // objetos e natureza
  estrela: '⭐', bola: '⚽', balao: '🎈', carro: '🚗', aviao: '✈️', barco: '⛵', trem: '🚂', bicicleta: '🚲',
  foguete: '🚀', onibus: '🚌', casa: '🏠', sol: '☀️', lua: '🌙', nuvem: '☁️', arco_iris: '🌈', flor: '🌸',
  arvore: '🌳', folha: '🍃', cogumelo: '🍄', coracao: '❤️', presente: '🎁', livro: '📖', lapis: '✏️',
  tesoura: '✂️', chapeu: '🎩', oculos: '👓', sapato: '👟', meia: '🧦', camiseta: '👕', relogio: '⏰',
  guarda_chuva: '☂️', chave: '🔑', sino: '🔔', tambor: '🥁', violao: '🎸', piano: '🎹', urso_de_pelucia: '🧸',
  pipa: '🪁', ioio: '🪀', dado: '🎲', boneca: '🪆', robo: '🤖', coroa: '👑', anel: '💍', escova: '🪥',
  copo: '🥤', xicara: '☕', panela: '🍳', cama: '🛏️', cadeira: '🪑', vela: '🕯️', lampada: '💡', fogo: '🔥',
  gota: '💧', neve: '❄️', raio: '⚡', montanha: '⛰️', vulcao: '🌋', concha: '🐚', pedra: '🪨', ancora: '⚓',
  mochila: '🎒', tenis: '👟', bone: '🧢', luva: '🧤', cachecol: '🧣', trombeta: '🎺', foca_bebe: '🦭',
};

// rótulos de reserva (com acento) quando o índice ainda não existe
const ROTULOS = {
  maca: 'maçã', leao: 'leão', limao: 'limão', jacare: 'jacaré', tubarao: 'tubarão', pao: 'pão', aviao: 'avião',
  onibus: 'ônibus', balao: 'balão', coracao: 'coração', melao: 'melão', pavao: 'pavão', aguia: 'águia',
  hipopotamo: 'hipopótamo', ourico: 'ouriço', camarao: 'camarão', dragao: 'dragão', unicornio: 'unicórnio',
  arco_iris: 'arco-íris', guarda_chuva: 'guarda-chuva', lapis: 'lápis', relogio: 'relógio', oculos: 'óculos',
  chapeu: 'chapéu', xicara: 'xícara', lampada: 'lâmpada', ancora: 'âncora', robo: 'robô', pessego: 'pêssego',
  brocolis: 'brócolis', vulcao: 'vulcão', preguica: 'preguiça', ioio: 'ioiô', bone: 'boné', arvore: 'árvore',
  violao: 'violão', pinguim: 'pinguim', urso_de_pelucia: 'urso de pelúcia', estrela_do_mar: 'estrela-do-mar',
  agua_viva: 'água-viva', cavalo_marinho: 'cavalo-marinho',
};

const cacheFallback = new Map();
function svgEmoji(nome) {
  if (cacheFallback.has(nome)) return cacheFallback.get(nome);
  const emoji = EMOJI[nome];
  let corpo;
  if (emoji) {
    corpo = `<text x="50" y="54" text-anchor="middle" dominant-baseline="middle" font-size="76" font-family="Segoe UI Emoji, Apple Color Emoji, Noto Color Emoji, sans-serif">${emoji}</text>`;
  } else {
    const letra = (rotuloArte(nome)[0] || '?').toUpperCase();
    corpo = `<circle cx="50" cy="50" r="44" fill="#FFC93C" stroke="#3B2440" stroke-width="6"/>
      <text x="50" y="52" text-anchor="middle" dominant-baseline="middle" font-size="48" font-weight="900" font-family="Arial Rounded MT Bold, Arial, sans-serif" fill="#3B2440">${letra}</text>`;
  }
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${corpo}</svg>`);
  cacheFallback.set(nome, url);
  return url;
}

export async function carregarRecursos() {
  try {
    const m = await import('../dados/arte.js');
    ARTE = m.ARTE || m.default || {};
    CATEGORIAS = {};
    for (const [k, v] of Object.entries(m)) if (Array.isArray(v)) CATEGORIAS[k] = v;
  } catch {
    ARTE = {};
  }
}

export function temArte(nome) { return !!ARTE[nome]; }

export function arteURL(nome) {
  const a = ARTE[nome];
  if (a) {
    const arq = typeof a === 'string' ? a : a.arquivo;
    if (arq) return arq.includes('/') ? arq : 'assets/art/' + arq;
  }
  return svgEmoji(nome);
}

export function rotuloArte(nome) {
  const a = ARTE[nome];
  if (a && typeof a === 'object' && a.rotulo) return a.rotulo;
  return ROTULOS[nome] || String(nome).replace(/_/g, ' ');
}

/** artigo do rótulo: 'o' | 'a' | 'os' | 'as' (do índice; sem ele, um palpite pela terminação) */
export function artigoArte(nome) {
  const a = ARTE[nome];
  if (a && typeof a === 'object' && ['o', 'a', 'os', 'as'].includes(a.artigo)) return a.artigo;
  const r = rotuloArte(nome).toLowerCase().split(/[\s-]/)[0];
  if (['óculos', 'brócolis'].includes(r)) return 'os';
  const plural = /[aeiouãõ]s$/.test(r) && !['ônibus', 'lápis', 'tênis', 'ás'].includes(r);
  const fem = /(a|ã|ade|agem)s?$/.test(r) || ['flor', 'mão', 'lua', 'nuvem', 'árvore', 'chave', 'ponte', 'neve', 'luz'].includes(r);
  return (fem ? 'a' : 'o') + (plural ? 's' : '');
}

export function categoriaArte(nome) { const a = ARTE[nome]; return (a && a.categoria) || null; }

export function listaArte(categoria) {
  const nomes = Object.keys(ARTE);
  if (!categoria) return nomes;
  if (CATEGORIAS[categoria]) return CATEGORIAS[categoria];
  return nomes.filter((n) => ARTE[n]?.categoria === categoria);
}

/** <img> da arte com tratamento de erro (cai no emoji se o arquivo falhar) */
export function imagemArte(nome, { classe = '', alt } = {}) {
  const i = document.createElement('img');
  i.className = 'arte ' + classe;
  i.alt = alt ?? rotuloArte(nome);
  i.draggable = false;
  i.decoding = 'async';
  i.src = arteURL(nome);
  i.addEventListener('error', () => { const f = svgEmoji(nome); if (i.src !== f) i.src = f; }, { once: true });
  return i;
}

// ---------- personagens ----------
const PERSONAGENS = {
  ivy: { base: 'assets/chars/ivy.webp', piscando: 'assets/chars/ivy_piscando.webp', falando: 'assets/chars/ivy_falando.webp', proporcao: 529 / 900 },
  amora: { base: 'assets/chars/amora.webp', piscando: 'assets/chars/amora_piscando.webp', falando: 'assets/chars/amora_falando.webp', proporcao: 614 / 763 },
  leleco: { base: 'assets/chars/leleco.webp', piscando: 'assets/chars/leleco_asas_baixo.webp', falando: 'assets/chars/leleco_falando.webp', proporcao: 717 / 654 },
};
const disponivel = {};

/** verifica (uma vez) se a arte do personagem existe; senão o guia usa o SVG embutido */
export function verificarPersonagem(quem) {
  if (disponivel[quem]) return disponivel[quem];
  const p = PERSONAGENS[quem];
  disponivel[quem] = new Promise((resolve) => {
    if (!p) return resolve(false);
    const i = new Image();
    i.onload = () => resolve(true);
    i.onerror = () => resolve(false);
    i.src = p.base;
  });
  return disponivel[quem];
}
export function arquivosPersonagem(quem) { return PERSONAGENS[quem]; }

export async function precarregarPersonagens() {
  const r = await Promise.all(Object.keys(PERSONAGENS).map(async (q) => {
    const ok = await verificarPersonagem(q);
    if (ok) { const p = PERSONAGENS[q]; [p.piscando, p.falando].forEach((s) => { const i = new Image(); i.src = s; }); }
    return ok;
  }));
  return r;
}
