// Desenhos em SVG do cantinho da Amora: acessórios (laços, óculos, chapéus, bandanas, coleiras),
// objetos das cenas (tigela, banheira, chuveirinho, toalha, escova, bola, cama...) e ícones dos botões.
// Tudo com contorno ameixa (#3B2440), formas gordinhas e cores da paleta do app.

const A = '#3B2440'; // contorno
let contadorIds = 0;
const novoId = (p) => `amo-${p}-${++contadorIds}`;

export const CORES = {
  vermelho: '#E8414F', rosa: '#F0508A', azul: '#3D6FD9', amarelo: '#FFC93C', verde: '#6FB346',
  lilas: '#A77BCB', laranja: '#FF9F45', ceu: '#8FD8E8', dourado: '#F5B82E', creme: '#FFF8EC',
};

/** preenchimento com estampa: devolve { defs, fill } */
function estampa(estilo, base) {
  const id = novoId('est');
  switch (estilo) {
    case 'bolinhas':
      return { fill: `url(#${id})`, defs: `<pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="${base}"/><circle cx="4" cy="4" r="2.6" fill="#fff"/><circle cx="11" cy="11" r="2.6" fill="#fff"/></pattern>` };
    case 'listras':
      return { fill: `url(#${id})`, defs: `<pattern id="${id}" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="12" height="12" fill="${base}"/><rect width="6" height="12" fill="#fff" opacity=".85"/></pattern>` };
    case 'estrelas':
      return { fill: `url(#${id})`, defs: `<pattern id="${id}" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="${base}"/><path d="M6 2 L7.6 5.4 L11 5.8 L8.4 8.2 L9.2 11.6 L6 9.8 L2.8 11.6 L3.6 8.2 L1 5.8 L4.4 5.4 Z" fill="#FFE27A"/><path d="M17 12 L18.2 14.6 L21 15 L19 16.8 L19.6 19.6 L17 18.2 L14.4 19.6 L15 16.8 L13 15 L15.8 14.6 Z" fill="#fff"/></pattern>` };
    case 'xadrez':
      return { fill: `url(#${id})`, defs: `<pattern id="${id}" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="${base}"/><rect width="8" height="16" fill="#fff" opacity=".35"/><rect width="16" height="8" fill="#fff" opacity=".35"/></pattern>` };
    case 'arcoiris':
      return { fill: `url(#${id})`, defs: `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E8414F"/><stop offset=".2" stop-color="#FF9F45"/><stop offset=".4" stop-color="#FFC93C"/><stop offset=".6" stop-color="#6FB346"/><stop offset=".8" stop-color="#3D6FD9"/><stop offset="1" stop-color="#A77BCB"/></linearGradient>` };
    case 'brilhos':
      return { fill: `url(#${id})`, defs: `<pattern id="${id}" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="${base}"/><path d="M5 1 L6 4 L9 5 L6 6 L5 9 L4 6 L1 5 L4 4 Z" fill="#fff"/><circle cx="14" cy="13" r="1.6" fill="#FFE27A"/></pattern>` };
    default:
      return { fill: base, defs: '' };
  }
}

// ---------------------------------------------------------------- acessórios
function laco({ cor, estilo }) {
  const e = estampa(estilo, CORES[cor] || cor);
  return `<svg viewBox="0 0 120 86" class="amo-svg"><defs>${e.defs}</defs>
    <path d="M55 46 L40 80 L50 76 L56 84 L61 49 Z" fill="${e.fill}" stroke="${A}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M65 46 L80 80 L70 76 L64 84 L59 49 Z" fill="${e.fill}" stroke="${A}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M60 42 C44 18 12 6 6 22 C0 38 6 62 22 64 C38 66 50 54 60 42 Z" fill="${e.fill}" stroke="${A}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M60 42 C76 18 108 6 114 22 C120 38 114 62 98 64 C82 66 70 54 60 42 Z" fill="${e.fill}" stroke="${A}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M20 26 Q32 32 44 42 M100 26 Q88 32 76 42" fill="none" stroke="${A}" stroke-width="3" stroke-linecap="round" opacity=".35"/>
    <path d="M16 24 Q20 16 30 16" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>
    <rect x="49" y="31" width="22" height="24" rx="9" fill="${e.fill}" stroke="${A}" stroke-width="4.5"/>
    <path d="M54 37 Q57 34 61 35" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>
  </svg>`;
}

function oculos({ tipo, cor }) {
  const c = CORES[cor] || cor;
  const lente = 'rgba(205,239,245,.55)';
  const ponte = `<path d="M64 30 Q85 18 106 30" fill="none" stroke="${A}" stroke-width="9" stroke-linecap="round"/><path d="M64 30 Q85 18 106 30" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`;
  const hastes = `<path d="M14 26 L2 20 M156 26 L168 20" stroke="${A}" stroke-width="6" stroke-linecap="round"/>`;
  const brilho = (x, y) => `<path d="M${x - 10} ${y - 4} Q${x - 6} ${y - 12} ${x + 2} ${y - 12}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".85"/>`;
  let lentes = '';
  if (tipo === 'coracao') {
    const h = (x) => `<path d="M${x} 54 C${x - 30} 36 ${x - 30} 10 ${x - 13} 10 C${x - 5} 10 ${x} 16 ${x} 22 C${x} 16 ${x + 5} 10 ${x + 13} 10 C${x + 30} 10 ${x + 30} 36 ${x} 54 Z" fill="${lente}" stroke="${c}" stroke-width="6" stroke-linejoin="round"/>`;
    lentes = `<g stroke="${A}" stroke-width="11" fill="none">${h(40).replace(/fill="[^"]+" stroke="[^"]+" stroke-width="6"/, '')}${h(130).replace(/fill="[^"]+" stroke="[^"]+" stroke-width="6"/, '')}</g>${h(40)}${h(130)}`;
  } else if (tipo === 'estrela') {
    const s = (x) => `<path d="M${x} 4 L${x + 8} 22 L${x + 27} 24 L${x + 13} 37 L${x + 17} 56 L${x} 46 L${x - 17} 56 L${x - 13} 37 L${x - 27} 24 L${x - 8} 22 Z" fill="${lente}" stroke="${c}" stroke-width="6" stroke-linejoin="round"/>`;
    lentes = `<g stroke="${A}" stroke-width="11" fill="none" stroke-linejoin="round">${s(40).replace(/fill="[^"]+" stroke="[^"]+" stroke-width="6"/, '')}${s(130).replace(/fill="[^"]+" stroke="[^"]+" stroke-width="6"/, '')}</g>${s(40)}${s(130)}`;
  } else if (tipo === 'sol') {
    lentes = `<rect x="12" y="12" width="54" height="40" rx="16" fill="${A}" stroke="${c}" stroke-width="5"/><rect x="104" y="12" width="54" height="40" rx="16" fill="${A}" stroke="${c}" stroke-width="5"/>
      <rect x="10" y="10" width="58" height="44" rx="18" fill="none" stroke="${A}" stroke-width="3"/><rect x="102" y="10" width="58" height="44" rx="18" fill="none" stroke="${A}" stroke-width="3"/>
      <path d="M20 24 Q26 16 36 17 M112 24 Q118 16 128 17" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>`;
    return `<svg viewBox="0 0 170 64" class="amo-svg">${hastes}${ponte}${lentes}</svg>`;
  } else if (tipo === 'mergulho') {
    return `<svg viewBox="0 0 170 64" class="amo-svg"><path d="M2 30 L20 30 M150 30 L168 30" stroke="${A}" stroke-width="10" stroke-linecap="round"/><path d="M2 30 L20 30 M150 30 L168 30" stroke="${c}" stroke-width="5" stroke-linecap="round"/>
      <path d="M18 16 Q85 0 152 16 Q160 34 150 50 Q118 58 96 46 Q85 40 74 46 Q52 58 20 50 Q10 34 18 16 Z" fill="rgba(143,216,232,.6)" stroke="${A}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M22 18 Q85 4 148 18 Q155 34 146 46 Q118 52 96 42 Q85 36 74 42 Q52 52 24 46 Q16 34 22 18 Z" fill="none" stroke="${c}" stroke-width="4"/>
      ${brilho(40, 28)}${brilho(126, 26)}</svg>`;
  } else {
    // redondo (cor sólida ou arco-íris)
    const e = estampa(tipo === 'arcoiris' ? 'arcoiris' : '', c);
    return `<svg viewBox="0 0 170 64" class="amo-svg"><defs>${e.defs}</defs>${hastes}
      <path d="M64 30 Q85 18 106 30" fill="none" stroke="${A}" stroke-width="9" stroke-linecap="round"/>
      <circle cx="40" cy="32" r="26" fill="${A}"/><circle cx="130" cy="32" r="26" fill="${A}"/>
      <circle cx="40" cy="32" r="22" fill="${e.fill}"/><circle cx="130" cy="32" r="22" fill="${e.fill}"/>
      <circle cx="40" cy="32" r="16" fill="#E9F7FA" stroke="${A}" stroke-width="2.5"/><circle cx="130" cy="32" r="16" fill="#E9F7FA" stroke="${A}" stroke-width="2.5"/>
      <path d="M64 30 Q85 18 106 30" fill="none" stroke="${tipo === 'arcoiris' ? '#FFC93C' : c}" stroke-width="4" stroke-linecap="round"/>
      ${brilho(40, 32)}${brilho(130, 32)}</svg>`;
  }
  return `<svg viewBox="0 0 170 64" class="amo-svg">${hastes}${ponte}${lentes}${brilho(40, 30)}${brilho(130, 30)}</svg>`;
}

function chapeu({ tipo, cor }) {
  const c = CORES[cor] || cor;
  const sombra = '';
  switch (tipo) {
    case 'festa': {
      const e = estampa('listras', c);
      return `<svg viewBox="0 0 140 130" class="amo-svg"><defs>${e.defs}</defs>${sombra}
        <path d="M70 18 L106 114 Q70 128 34 114 Z" fill="${e.fill}" stroke="${A}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M36 112 Q70 124 104 112" fill="none" stroke="#FFC93C" stroke-width="7" stroke-linecap="round"/>
        <circle cx="70" cy="16" r="13" fill="#FFC93C" stroke="${A}" stroke-width="4.5"/>
        <path d="M64 12 Q67 8 72 9" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
    }
    case 'coroa':
      return `<svg viewBox="0 0 140 130" class="amo-svg">
        <path d="M22 108 L16 44 L46 72 L70 30 L94 72 L124 44 L118 108 Q70 122 22 108 Z" fill="#FFC93C" stroke="${A}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M24 96 Q70 108 116 96" fill="none" stroke="#F5A623" stroke-width="6"/>
        <circle cx="70" cy="86" r="9" fill="#F0508A" stroke="${A}" stroke-width="3.5"/><circle cx="40" cy="90" r="6" fill="#3D6FD9" stroke="${A}" stroke-width="3"/><circle cx="100" cy="90" r="6" fill="#6FB346" stroke="${A}" stroke-width="3"/>
        <circle cx="16" cy="42" r="7" fill="#fff" stroke="${A}" stroke-width="3.5"/><circle cx="70" cy="28" r="7" fill="#fff" stroke="${A}" stroke-width="3.5"/><circle cx="124" cy="42" r="7" fill="#fff" stroke="${A}" stroke-width="3.5"/>
        <path d="M30 60 L32 98" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/></svg>`;
    case 'bone':
      return `<svg viewBox="0 0 140 130" class="amo-svg">
        <path d="M86 98 Q120 92 136 104 Q124 116 84 112 Z" fill="${c}" stroke="${A}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M14 108 Q10 50 64 46 Q112 46 110 104 Q62 116 14 108 Z" fill="${c}" stroke="${A}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M62 48 Q58 76 62 106" fill="none" stroke="${A}" stroke-width="3" opacity=".4"/>
        <circle cx="63" cy="46" r="7" fill="#fff" stroke="${A}" stroke-width="3.5"/>
        <path d="M28 70 Q36 56 52 54" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/></svg>`;
    case 'flores': {
      const flor = (x, y, cf, r = 13) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((g) => `<ellipse cx="0" cy="${-r * 0.75}" rx="${r * 0.55}" ry="${r * 0.75}" fill="${cf}" stroke="${A}" stroke-width="3" transform="rotate(${g})"/>`).join('')}<circle r="${r * 0.42}" fill="#FFC93C" stroke="${A}" stroke-width="3"/></g>`;
      return `<svg viewBox="0 0 140 130" class="amo-svg">
        <path d="M8 104 Q70 70 132 104" fill="none" stroke="${A}" stroke-width="11" stroke-linecap="round"/><path d="M8 104 Q70 70 132 104" fill="none" stroke="#6FB346" stroke-width="6" stroke-linecap="round"/>
        <ellipse cx="30" cy="88" rx="10" ry="5" fill="#9CD66B" stroke="${A}" stroke-width="3" transform="rotate(-30 30 88)"/><ellipse cx="110" cy="88" rx="10" ry="5" fill="#9CD66B" stroke="${A}" stroke-width="3" transform="rotate(30 110 88)"/>
        ${flor(18, 98, '#F0508A', 12)}${flor(44, 82, '#FFF', 13)}${flor(70, 76, '#A77BCB', 15)}${flor(96, 82, '#FF9F45', 13)}${flor(122, 98, '#8FD8E8', 12)}</svg>`;
    }
    case 'cartola':
      return `<svg viewBox="0 0 140 130" class="amo-svg">
        <ellipse cx="70" cy="108" rx="62" ry="14" fill="${A}"/><ellipse cx="70" cy="106" rx="58" ry="11" fill="#5A3A63"/>
        <path d="M34 106 L38 22 Q70 12 102 22 L106 106 Q70 116 34 106 Z" fill="#5A3A63" stroke="${A}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M36 82 Q70 92 104 82 L105 98 Q70 108 35 98 Z" fill="${c}" stroke="${A}" stroke-width="4"/>
        <path d="M46 30 L44 76" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".35"/>
        <path d="M86 70 L92 60 L98 70 L92 80 Z" fill="#FFC93C" stroke="${A}" stroke-width="3"/></svg>`;
    case 'mago':
      return `<svg viewBox="0 0 140 130" class="amo-svg">
        <path d="M30 110 L58 30 Q66 6 98 4 Q76 18 80 34 L112 110 Q70 124 30 110 Z" fill="#3D6FD9" stroke="${A}" stroke-width="5" stroke-linejoin="round"/>
        <ellipse cx="70" cy="110" rx="60" ry="13" fill="#3D6FD9" stroke="${A}" stroke-width="5"/>
        <path d="M60 60 L63 67 L70 68 L65 73 L66 80 L60 76 L54 80 L55 73 L50 68 L57 67 Z" fill="#FFC93C" stroke="${A}" stroke-width="2.5"/>
        <path d="M86 86 L88 91 L93 92 L89 95 L90 100 L86 97 L82 100 L83 95 L79 92 L84 91 Z" fill="#FFC93C" stroke="${A}" stroke-width="2"/>
        <circle cx="74" cy="44" r="4" fill="#fff"/><circle cx="48" cy="94" r="3.5" fill="#fff"/><circle cx="98" cy="4" r="7" fill="#FFC93C" stroke="${A}" stroke-width="3.5"/></svg>`;
    default: return '';
  }
}

function bandana({ cor, estilo }) {
  const e = estampa(estilo, CORES[cor] || cor);
  return `<svg viewBox="0 0 200 120" class="amo-svg"><defs>${e.defs}</defs>
    <path d="M10 16 Q100 34 190 16 L108 110 Q100 118 92 110 Z" fill="${e.fill}" stroke="${A}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M18 24 Q100 42 182 24" fill="none" stroke="${A}" stroke-width="3" opacity=".3"/>
    <path d="M10 16 L2 6 L6 22 Z M190 16 L198 6 L194 22 Z" fill="${e.fill}" stroke="${A}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M60 40 Q80 48 96 48" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/></svg>`;
}

function coleira({ cor, estilo, pingente = 'osso' }) {
  const base = CORES[cor] || cor;
  const e = estampa(estilo, base);
  const p = pingente === 'estrela'
    ? `<path d="M110 46 L115 57 L127 58 L118 66 L121 78 L110 72 L99 78 L102 66 L93 58 L105 57 Z" fill="#FFC93C" stroke="${A}" stroke-width="3.5" stroke-linejoin="round"/>`
    : pingente === 'coracao'
      ? `<path d="M110 78 C96 68 94 56 102 52 C106 50 110 53 110 57 C110 53 114 50 118 52 C126 56 124 68 110 78 Z" fill="#F0508A" stroke="${A}" stroke-width="3.5" stroke-linejoin="round"/>`
      : `<circle cx="110" cy="62" r="12" fill="#FFC93C" stroke="${A}" stroke-width="3.5"/><path d="M104 62 H116" stroke="${A}" stroke-width="3" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 220 84" class="amo-svg"><defs>${e.defs}</defs>
    <path d="M6 14 Q110 42 214 14 L214 32 Q110 62 6 32 Z" fill="${e.fill}" stroke="${A}" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="50" cy="31" r="3.5" fill="#fff" stroke="${A}" stroke-width="2"/><circle cx="170" cy="31" r="3.5" fill="#fff" stroke="${A}" stroke-width="2"/>
    <circle cx="110" cy="44" r="6" fill="none" stroke="${A}" stroke-width="4"/>${p}</svg>`;
}

/** gavetas de enfeites. Os 4 primeiros de cada gaveta são grátis; os outros são do Clube. */
export const GAVETAS = {
  laco: [
    { id: 'lilas', cor: 'lilas', fala: 'Laço lilás!' },
    { id: 'vermelho', cor: 'vermelho', fala: 'Laço vermelho!' },
    { id: 'azul', cor: 'azul', fala: 'Laço azul!' },
    { id: 'amarelo', cor: 'amarelo', fala: 'Laço amarelo!' },
    { id: 'verde', cor: 'verde', fala: 'Laço verde!' },
    { id: 'bolinhas', cor: 'rosa', estilo: 'bolinhas', fala: 'Laço rosa com bolinhas!' },
    { id: 'listras', cor: 'azul', estilo: 'listras', fala: 'Laço listrado!' },
    { id: 'arcoiris', cor: 'rosa', estilo: 'arcoiris', fala: 'Laço arco-íris!' },
  ],
  oculos: [
    { id: 'redondo', tipo: 'redondo', cor: 'rosa', fala: 'Óculos redondos!' },
    { id: 'coracao', tipo: 'coracao', cor: 'vermelho', fala: 'Óculos de coração!' },
    { id: 'estrela', tipo: 'estrela', cor: 'amarelo', fala: 'Óculos de estrela!' },
    { id: 'sol', tipo: 'sol', cor: 'azul', fala: 'Óculos de sol!' },
    { id: 'arcoiris', tipo: 'arcoiris', cor: 'rosa', fala: 'Óculos arco-íris!' },
    { id: 'mergulho', tipo: 'mergulho', cor: 'laranja', fala: 'Óculos de mergulho!' },
  ],
  chapeu: [
    // cada chapéu tem sua âncora: a base cobre o laço pintado na arte (x 270–425, y 85–190)
    { id: 'festa', tipo: 'festa', cor: 'rosa', fala: 'Chapéu de festa!', ancora: { x: 350, y: 62, l: 330, g: -10 } },
    { id: 'coroa', tipo: 'coroa', fala: 'Uma coroa! Princesa Amora!', ancora: { x: 350, y: 112, l: 262, g: -10 } },
    { id: 'bone', tipo: 'bone', cor: 'azul', fala: 'Boné azul!', ancora: { x: 366, y: 112, l: 272, g: -12 } },
    { id: 'flores', tipo: 'flores', fala: 'Coroa de flores!', ancora: { x: 356, y: 118, l: 300, g: -12 } },
    { id: 'cartola', tipo: 'cartola', cor: 'vermelho', fala: 'Cartola de mágico!', ancora: { x: 350, y: 96, l: 300, g: -10 } },
    { id: 'mago', tipo: 'mago', fala: 'Chapéu de mago!', ancora: { x: 352, y: 92, l: 310, g: -10 } },
  ],
  bandana: [
    { id: 'vermelha', cor: 'vermelho', estilo: 'bolinhas', fala: 'Bandana vermelha!' },
    { id: 'azul', cor: 'azul', fala: 'Bandana azul!' },
    { id: 'xadrez', cor: 'verde', estilo: 'xadrez', fala: 'Bandana xadrez!' },
    { id: 'amarela', cor: 'amarelo', estilo: 'bolinhas', fala: 'Bandana amarela!' },
    { id: 'estrelas', cor: 'azul', estilo: 'estrelas', fala: 'Bandana com estrelinhas!' },
    { id: 'arcoiris', cor: 'rosa', estilo: 'arcoiris', fala: 'Bandana arco-íris!' },
  ],
  coleira: [
    { id: 'rosa', cor: 'rosa', fala: 'Coleira rosa!' },
    { id: 'azul', cor: 'azul', fala: 'Coleira azul!' },
    { id: 'verde', cor: 'verde', pingente: 'coracao', fala: 'Coleira verde!' },
    { id: 'amarela', cor: 'amarelo', fala: 'Coleira amarela!' },
    { id: 'dourada', cor: 'dourado', pingente: 'estrela', fala: 'Coleira dourada!' },
    { id: 'brilhos', cor: 'lilas', estilo: 'brilhos', pingente: 'coracao', fala: 'Coleira com brilhos!' },
  ],
};
export const ORDEM_GAVETAS = ['laco', 'oculos', 'chapeu', 'bandana', 'coleira'];
export const GRATIS_POR_GAVETA = 4;

/** SVG de um enfeite */
export function desenharEnfeite(gaveta, item) {
  if (!item) return '';
  if (gaveta === 'laco') return laco(item);
  if (gaveta === 'oculos') return oculos(item);
  if (gaveta === 'chapeu') return chapeu(item);
  if (gaveta === 'bandana') return bandana(item);
  if (gaveta === 'coleira') return coleira(item);
  return '';
}

/**
 * Onde cada enfeite fica no corpo da Amora, em pixels da arte (614×763):
 * centro (x, y), largura (l) e inclinação (g, graus). A cabeça dela é levemente inclinada (≈ -14°).
 * A ordem de desenho é a ordem deste objeto (coleira por baixo, chapéu por cima).
 */
export const ANCORAS = {
  coleira: { x: 382, y: 452, l: 268, g: -8 },
  bandana: { x: 384, y: 478, l: 262, g: -8 },
  oculos: { x: 402, y: 284, l: 262, g: -14 },
  laco: { x: 347, y: 136, l: 196, g: -6 },
  chapeu: { x: 372, y: 112, l: 236, g: -12 },
};

// ---------------------------------------------------------------- objetos das cenas
export const SVG = {
  tigela: `<svg viewBox="0 0 160 84" class="amo-svg"><ellipse cx="80" cy="74" rx="66" ry="9" fill="${A}" opacity=".14"/>
    <path d="M14 30 Q18 72 80 74 Q142 72 146 30 Z" fill="#F0508A" stroke="${A}" stroke-width="5" stroke-linejoin="round"/>
    <ellipse cx="80" cy="30" rx="66" ry="14" fill="#F7A8C8" stroke="${A}" stroke-width="5"/>
    <ellipse cx="80" cy="31" rx="52" ry="8" fill="#C93C72"/>
    <path d="M30 46 Q40 62 64 66" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/>
    <path d="M70 52 a6 4 0 1 1 6 4 h8 a6 4 0 1 1 6 -4 a6 4 0 1 1 -6 -4 h-8 a6 4 0 1 1 -6 4 Z" fill="#fff" stroke="${A}" stroke-width="2.5"/></svg>`,
  racaoNaTigela: `<svg viewBox="0 0 160 84" class="amo-svg">${[[44, 26], [58, 20], [72, 24], [86, 19], [100, 25], [114, 22], [52, 30], [66, 30], [80, 28], [94, 31], [108, 30], [78, 16], [62, 14], [96, 14]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${6 + (i % 3)}" fill="${i % 2 ? '#B9783F' : '#9A5F2E'}" stroke="${A}" stroke-width="2.5"/>`).join('')}</svg>`,
  ossoNaTigela: `<svg viewBox="0 0 160 84" class="amo-svg"><g transform="translate(80 18) rotate(-10)"><path d="M-30 -4 a9 9 0 1 1 8 -8 h44 a9 9 0 1 1 8 8 a9 9 0 1 1 -8 8 h-44 a9 9 0 1 1 -8 -8 Z" fill="#FFF8EC" stroke="${A}" stroke-width="4" stroke-linejoin="round"/></g></svg>`,
  pote: `<svg viewBox="0 0 160 84" class="amo-svg"><ellipse cx="80" cy="74" rx="66" ry="9" fill="${A}" opacity=".14"/>
    <path d="M14 30 Q18 72 80 74 Q142 72 146 30 Z" fill="#3D6FD9" stroke="${A}" stroke-width="5" stroke-linejoin="round"/>
    <ellipse cx="80" cy="30" rx="66" ry="14" fill="#8FD8E8" stroke="${A}" stroke-width="5"/>
    <ellipse cx="80" cy="31" rx="52" ry="8" fill="#2A4FA8"/>
    <path d="M30 46 Q40 62 64 66" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/>
    <path d="M74 50 Q80 40 86 50 Q86 58 80 58 Q74 58 74 50 Z" fill="#fff" stroke="${A}" stroke-width="2.5"/></svg>`,
  jarra: `<svg viewBox="0 0 100 110" class="amo-svg">
    <path d="M70 36 Q96 36 92 60 Q88 80 70 80" fill="none" stroke="${A}" stroke-width="12" stroke-linecap="round"/><path d="M70 36 Q96 36 92 60 Q88 80 70 80" fill="none" stroke="#CDEFF5" stroke-width="5" stroke-linecap="round"/>
    <path d="M18 16 L12 6 L44 10 L74 10 Q78 60 70 100 Q44 108 22 100 Q12 60 18 16 Z" fill="#CDEFF5" stroke="${A}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M17 46 Q44 52 73 46 Q76 72 70 98 Q44 106 23 98 Q16 72 17 46 Z" fill="#8FD8E8"/>
    <path d="M26 24 L24 88" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/></svg>`,
  racao: `<svg viewBox="0 0 100 100" class="amo-svg">
    <path d="M22 30 L78 30 L84 88 Q50 98 16 88 Z" fill="#FF9F45" stroke="${A}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M22 30 L30 12 L70 12 L78 30" fill="#FFC93C" stroke="${A}" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="50" cy="58" r="17" fill="#fff" stroke="${A}" stroke-width="3.5"/>
    <path d="M42 58 a4 3 0 1 1 4 3 h8 a4 3 0 1 1 4 -3 a4 3 0 1 1 -4 -3 h-8 a4 3 0 1 1 -4 3 Z" fill="#FFF8EC" stroke="${A}" stroke-width="2"/>
    ${[[34, 22], [46, 18], [58, 21], [66, 17]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#9A5F2E" stroke="${A}" stroke-width="2"/>`).join('')}</svg>`,
  sapato: `<svg viewBox="0 0 100 100" class="amo-svg">
    <path d="M10 70 Q8 54 20 50 L40 46 Q48 30 58 34 L64 52 Q90 56 92 72 Q92 82 80 82 L18 82 Q10 82 10 70 Z" fill="#E8414F" stroke="${A}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M10 74 L92 74" stroke="${A}" stroke-width="4"/><path d="M12 78 L90 78" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
    <path d="M44 46 L52 54 M50 42 L58 50" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>`,
  ossinho: `<svg viewBox="0 0 100 60" class="amo-svg"><path d="M18 30 a12 12 0 1 1 10 -12 h44 a12 12 0 1 1 10 12 a12 12 0 1 1 -10 12 h-44 a12 12 0 1 1 -10 -12 Z" fill="#FFF8EC" stroke="${A}" stroke-width="5" stroke-linejoin="round"/><path d="M30 24 H70" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>`,
  potePetisco: `<svg viewBox="0 0 100 110" class="amo-svg">
    <rect x="14" y="30" width="72" height="74" rx="18" fill="rgba(205,239,245,.8)" stroke="${A}" stroke-width="5"/>
    <rect x="10" y="14" width="80" height="22" rx="10" fill="#F0508A" stroke="${A}" stroke-width="5"/>
    ${[[34, 60, -20], [62, 56, 25], [46, 82, 10], [68, 86, -15], [32, 92, 30]].map(([x, y, g]) => `<g transform="translate(${x} ${y}) rotate(${g}) scale(.32)"><path d="M18 30 a12 12 0 1 1 10 -12 h44 a12 12 0 1 1 10 12 a12 12 0 1 1 -10 12 h-44 a12 12 0 1 1 -10 -12 Z" transform="translate(-50 -30)" fill="#FFF8EC" stroke="${A}" stroke-width="10"/></g>`).join('')}
    <path d="M22 40 L22 92" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/></svg>`,

  // banho
  banheira: `<svg viewBox="0 0 420 170" preserveAspectRatio="none" class="amo-svg">
    <path d="M60 150 L48 168 M360 150 L372 168" stroke="${A}" stroke-width="12" stroke-linecap="round"/>
    <path d="M12 30 Q20 154 120 156 L300 156 Q400 154 408 30 Z" fill="#fff" stroke="${A}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M26 56 Q40 142 122 144 L298 144 Q380 142 394 56" fill="none" stroke="#CDEFF5" stroke-width="10" stroke-linecap="round"/>
    <rect x="4" y="18" width="412" height="26" rx="13" fill="#F7A8C8" stroke="${A}" stroke-width="6"/>
    <path d="M40 92 Q48 122 78 132" fill="none" stroke="#8FD8E8" stroke-width="8" stroke-linecap="round" opacity=".6"/></svg>`,
  sabonete: `<svg viewBox="0 0 100 100" class="amo-svg">
    <circle cx="74" cy="22" r="11" fill="rgba(255,255,255,.7)" stroke="#8FD8E8" stroke-width="3"/><circle cx="88" cy="42" r="7" fill="rgba(255,255,255,.7)" stroke="#8FD8E8" stroke-width="3"/>
    <rect x="12" y="38" width="70" height="46" rx="20" fill="#F7A8C8" stroke="${A}" stroke-width="5" transform="rotate(-12 47 61)"/>
    <path d="M28 54 Q40 46 56 46" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" transform="rotate(-12 47 61)"/>
    <circle cx="26" cy="30" r="9" fill="rgba(255,255,255,.75)" stroke="#8FD8E8" stroke-width="3"/></svg>`,
  chuveirinho: `<svg viewBox="0 0 100 100" class="amo-svg">
    <path d="M70 92 Q88 70 76 50" fill="none" stroke="${A}" stroke-width="12" stroke-linecap="round"/><path d="M70 92 Q88 70 76 50" fill="none" stroke="#CFC6D3" stroke-width="6" stroke-linecap="round"/>
    <path d="M66 58 L56 34" stroke="${A}" stroke-width="16" stroke-linecap="round"/><path d="M66 58 L56 34" stroke="#8FD8E8" stroke-width="9" stroke-linecap="round"/>
    <path d="M18 34 Q30 6 62 18 L52 42 Q30 40 18 34 Z" fill="#8FD8E8" stroke="${A}" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="28" cy="34" r="2.6" fill="${A}"/><circle cx="38" cy="38" r="2.6" fill="${A}"/><circle cx="48" cy="40" r="2.6" fill="${A}"/></svg>`,
  toalha: `<svg viewBox="0 0 100 100" class="amo-svg">
    <path d="M14 22 Q50 10 86 22 L82 84 Q50 94 18 84 Z" fill="#FFC93C" stroke="${A}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M16 68 Q50 78 84 68 M17 76 Q50 86 83 76" fill="none" stroke="#F0508A" stroke-width="5"/>
    <path d="M30 28 Q32 50 30 60" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/></svg>`,

  // arrumar
  escova: `<svg viewBox="0 0 100 100" class="amo-svg">
    <path d="M62 56 L90 86" stroke="${A}" stroke-width="18" stroke-linecap="round"/><path d="M62 56 L90 86" stroke="#A77BCB" stroke-width="10" stroke-linecap="round"/>
    <rect x="8" y="22" width="64" height="40" rx="18" fill="#F0508A" stroke="${A}" stroke-width="5" transform="rotate(32 40 42)"/>
    <g stroke="${A}" stroke-width="3.5" stroke-linecap="round" transform="rotate(32 40 42)">${[18, 28, 38, 48, 58].map((x) => `<path d="M${x} 62 V72"/>`).join('')}</g></svg>`,

  // brincar
  bola: `<svg viewBox="0 0 100 100" class="amo-svg"><circle cx="50" cy="50" r="42" fill="#C6E34A" stroke="${A}" stroke-width="5"/>
    <path d="M14 34 Q50 52 40 90 M86 66 Q50 48 60 10" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
    <path d="M26 28 Q34 18 46 16" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/></svg>`,
  corda: `<svg viewBox="0 0 100 100" class="amo-svg"><path d="M16 70 Q50 30 84 70" fill="none" stroke="${A}" stroke-width="16" stroke-linecap="round"/><path d="M16 70 Q50 30 84 70" fill="none" stroke="#FF7A6B" stroke-width="9" stroke-linecap="round" stroke-dasharray="8 6"/>
    <circle cx="16" cy="72" r="13" fill="#3D6FD9" stroke="${A}" stroke-width="5"/><circle cx="84" cy="72" r="13" fill="#3D6FD9" stroke="${A}" stroke-width="5"/></svg>`,
  medalha: `<svg viewBox="0 0 100 100" class="amo-svg"><path d="M34 6 L50 40 L66 6" fill="#F0508A" stroke="${A}" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="62" r="30" fill="#FFC93C" stroke="${A}" stroke-width="5"/><circle cx="50" cy="62" r="21" fill="none" stroke="#F5A623" stroke-width="4"/></svg>`,
  truqueSentar: `<svg viewBox="0 0 100 100" class="amo-svg"><ellipse cx="50" cy="80" rx="38" ry="12" fill="#A77BCB" stroke="${A}" stroke-width="5"/><path d="M50 10 V56 M34 40 L50 58 L66 40" fill="none" stroke="${A}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  truqueRolar: `<svg viewBox="0 0 100 100" class="amo-svg"><path d="M78 50 A28 28 0 1 1 64 26" fill="none" stroke="${A}" stroke-width="9" stroke-linecap="round"/><path d="M56 12 L70 26 L52 36" fill="none" stroke="${A}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  pata: `<svg viewBox="0 0 100 100" class="amo-svg"><ellipse cx="50" cy="64" rx="22" ry="19" fill="#FFF8EC" stroke="${A}" stroke-width="5"/>
    <ellipse cx="24" cy="40" rx="9" ry="11" fill="#FFF8EC" stroke="${A}" stroke-width="4.5"/><ellipse cx="40" cy="26" rx="9" ry="11" fill="#FFF8EC" stroke="${A}" stroke-width="4.5"/>
    <ellipse cx="60" cy="26" rx="9" ry="11" fill="#FFF8EC" stroke="${A}" stroke-width="4.5"/><ellipse cx="76" cy="40" rx="9" ry="11" fill="#FFF8EC" stroke="${A}" stroke-width="4.5"/>
    <ellipse cx="50" cy="66" rx="11" ry="9" fill="#F7A8C8"/></svg>`,
  mao: `<svg viewBox="0 0 100 100" class="amo-svg"><path d="M30 92 L28 54 Q20 44 18 30 Q18 22 24 24 Q30 28 32 40 L32 14 Q32 6 39 6 Q45 6 45 14 L46 36 L47 10 Q47 2 54 3 Q60 4 60 12 L60 36 L62 16 Q63 9 69 10 Q75 11 74 19 L72 44 L74 30 Q76 24 81 26 Q86 28 84 36 L78 64 Q74 82 70 92 Z" fill="#F2C7A5" stroke="${A}" stroke-width="5" stroke-linejoin="round"/></svg>`,

  // dormir
  cama: `<svg viewBox="0 0 440 170" preserveAspectRatio="none" class="amo-svg">
    <path d="M14 56 Q18 30 50 34 Q130 96 220 98 Q310 96 390 34 Q422 30 426 56 Q432 150 220 160 Q8 150 14 56 Z" fill="#A77BCB" stroke="${A}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M40 70 Q70 132 160 142 M400 70 Q370 132 280 142" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".35"/></svg>`,
  coberta: `<svg viewBox="0 0 400 220" preserveAspectRatio="none" class="amo-svg"><defs><pattern id="amo-coberta-p" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#8FD8E8"/><path d="M12 8 L14 13 L19 14 L15 17 L16 22 L12 19 L8 22 L9 17 L5 14 L10 13 Z" fill="#FFF3B0"/><circle cx="30" cy="30" r="3.5" fill="#fff"/></pattern></defs>
    <path d="M34 36 Q200 6 366 36 Q392 120 398 218 L2 218 Q8 120 34 36 Z" fill="url(#amo-coberta-p)" stroke="${A}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M60 120 Q70 170 60 214 M340 120 Q330 170 340 214" fill="none" stroke="${A}" stroke-width="3" opacity=".25"/>
    <path d="M30 40 Q200 2 370 40 Q378 62 368 76 Q200 40 32 76 Q22 62 30 40 Z" fill="#fff" stroke="${A}" stroke-width="5" stroke-linejoin="round"/></svg>`,
  lampada: `<svg viewBox="0 0 100 100" class="amo-svg"><path d="M50 60 V88 M30 92 H70" stroke="${A}" stroke-width="8" stroke-linecap="round"/><path d="M24 56 L34 14 L66 14 L76 56 Z" fill="#FFC93C" stroke="${A}" stroke-width="5" stroke-linejoin="round"/><path d="M38 22 L32 48" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/></svg>`,
  caixinha: `<svg viewBox="0 0 100 100" class="amo-svg"><rect x="12" y="44" width="76" height="46" rx="10" fill="#F0508A" stroke="${A}" stroke-width="5"/><path d="M10 44 L18 26 L82 26 L90 44 Z" fill="#F7A8C8" stroke="${A}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M50 26 V12" stroke="${A}" stroke-width="5"/><circle cx="50" cy="10" r="6" fill="#FFC93C" stroke="${A}" stroke-width="4"/>
    <path d="M40 58 V76 M40 58 L58 54 V72" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="36" cy="77" r="5" fill="#fff"/><circle cx="54" cy="73" r="5" fill="#fff"/></svg>`,
  sol: `<svg viewBox="0 0 100 100" class="amo-svg"><g stroke="${A}" stroke-width="6" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map((g) => `<path d="M50 8 V20" transform="rotate(${g} 50 50)"/>`).join('')}</g><circle cx="50" cy="50" r="24" fill="#FFC93C" stroke="${A}" stroke-width="5"/><path d="M40 52 Q50 62 60 52" fill="none" stroke="${A}" stroke-width="4" stroke-linecap="round"/></svg>`,

  // passear
  monte: `<svg viewBox="0 0 140 80" class="amo-svg"><path d="M6 74 Q20 30 70 28 Q120 30 134 74 Z" fill="#B9783F" stroke="${A}" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="44" cy="54" r="4" fill="#8A5528"/><circle cx="92" cy="48" r="5" fill="#8A5528"/><circle cx="70" cy="62" r="3.5" fill="#8A5528"/>
    <g transform="translate(96 30) rotate(-35)"><path d="M-4 0 a7 7 0 1 1 6 -6 h0 a7 7 0 1 1 6 6 Z" fill="#FFF8EC" stroke="${A}" stroke-width="3.5"/></g></svg>`,
};

/** ícones dos botões da casinha */
export const ICONES = {
  comer: `<svg viewBox="0 0 100 100" class="amo-svg"><g transform="translate(50 28) rotate(-15)"><path d="M-26 0 a8 8 0 1 1 7 -7 h38 a8 8 0 1 1 7 7 a8 8 0 1 1 -7 7 h-38 a8 8 0 1 1 -7 -7 Z" fill="#FFF8EC" stroke="${A}" stroke-width="4.5"/></g>
    <path d="M10 50 Q14 88 50 88 Q86 88 90 50 Z" fill="#F0508A" stroke="${A}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="50" cy="50" rx="40" ry="10" fill="#F7A8C8" stroke="${A}" stroke-width="5"/></svg>`,
  banho: `<svg viewBox="0 0 100 100" class="amo-svg"><circle cx="34" cy="26" r="12" fill="#fff" stroke="#3D6FD9" stroke-width="4"/><circle cx="58" cy="18" r="8" fill="#fff" stroke="#3D6FD9" stroke-width="4"/><circle cx="70" cy="36" r="10" fill="#fff" stroke="#3D6FD9" stroke-width="4"/>
    <path d="M6 50 Q8 90 50 90 Q92 90 94 50 Z" fill="#fff" stroke="${A}" stroke-width="5" stroke-linejoin="round"/><rect x="2" y="44" width="96" height="12" rx="6" fill="#8FD8E8" stroke="${A}" stroke-width="5"/></svg>`,
  arrumar: '',
  brincar: '',
  passear: `<svg viewBox="0 0 100 100" class="amo-svg">${[[28, 72, -20], [58, 46, 15], [34, 22, -10]].map(([x, y, g]) => `<g transform="translate(${x} ${y}) rotate(${g}) scale(.42)"><ellipse cx="0" cy="14" rx="22" ry="19" fill="#A77BCB" stroke="${A}" stroke-width="9"/><ellipse cx="-26" cy="-10" rx="9" ry="11" fill="#A77BCB" stroke="${A}" stroke-width="8"/><ellipse cx="-10" cy="-24" rx="9" ry="11" fill="#A77BCB" stroke="${A}" stroke-width="8"/><ellipse cx="10" cy="-24" rx="9" ry="11" fill="#A77BCB" stroke="${A}" stroke-width="8"/><ellipse cx="26" cy="-10" rx="9" ry="11" fill="#A77BCB" stroke="${A}" stroke-width="8"/></g>`).join('')}</svg>`,
  dormir: `<svg viewBox="0 0 100 100" class="amo-svg"><path d="M60 14 A36 36 0 1 0 88 66 A28 28 0 0 1 60 14 Z" fill="#FFE27A" stroke="${A}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M62 30 H78 L62 48 H78" fill="none" stroke="#3D6FD9" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  casinha: `<svg viewBox="0 0 100 100" class="amo-svg"><path d="M12 48 L50 14 L88 48" fill="none" stroke="${A}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M22 44 V86 H78 V44 L50 20 Z" fill="#A77BCB" stroke="${A}" stroke-width="5" stroke-linejoin="round"/><path d="M38 86 V64 Q50 50 62 64 V86" fill="#3B2440"/>
    <path d="M44 38 C38 32 38 26 43 25 C46 24 48 27 48 29 C48 27 50 24 53 25 C58 26 58 32 52 38 L48 41 Z" fill="#F0508A" stroke="${A}" stroke-width="2.5"/></svg>`,
};
ICONES.arrumar = `<svg viewBox="0 0 100 100" class="amo-svg"><g transform="translate(46 38) scale(.62) translate(-60 -43)">${laco({ cor: 'rosa' }).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>
  <g transform="translate(40 50) scale(.5)">${SVG.escova.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g></svg>`;
ICONES.brincar = SVG.bola;

/** coração do medidor, enchendo de baixo para cima (0 a 1) */
export function svgCoracao(cor) {
  const id = novoId('cor');
  return `<svg viewBox="0 0 100 92" class="amo-svg amo-coracao-svg"><defs><clipPath id="${id}"><path d="M50 86 C14 62 4 42 8 26 C12 10 30 4 42 12 C46 15 49 19 50 22 C51 19 54 15 58 12 C70 4 88 10 92 26 C96 42 86 62 50 86 Z"/></clipPath></defs>
    <path d="M50 86 C14 62 4 42 8 26 C12 10 30 4 42 12 C46 15 49 19 50 22 C51 19 54 15 58 12 C70 4 88 10 92 26 C96 42 86 62 50 86 Z" fill="#fff"/>
    <g clip-path="url(#${id})"><rect class="amo-coracao-nivel" x="0" y="0" width="100" height="92" fill="${cor}"/>
      <path class="amo-coracao-onda" d="M0 0 Q12 -6 25 0 T50 0 T75 0 T100 0 V8 H0 Z" fill="${cor}"/></g>
    <path d="M50 86 C14 62 4 42 8 26 C12 10 30 4 42 12 C46 15 49 19 50 22 C51 19 54 15 58 12 C70 4 88 10 92 26 C96 42 86 62 50 86 Z" fill="none" stroke="${A}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M22 26 Q26 18 34 18" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/></svg>`;
}

export const CADEADO = `<svg viewBox="0 0 64 64" class="amo-svg"><path d="M20 30 V22 A12 12 0 0 1 44 22 V30" fill="none" stroke="${A}" stroke-width="7"/><rect x="13" y="28" width="38" height="28" rx="9" fill="#FFC93C" stroke="${A}" stroke-width="5"/><circle cx="32" cy="40" r="4.5" fill="${A}"/><rect x="30" y="41" width="4" height="8" rx="2" fill="${A}"/></svg>`;
export const NENHUM = `<svg viewBox="0 0 64 64" class="amo-svg"><circle cx="32" cy="32" r="22" fill="#fff" stroke="${A}" stroke-width="5"/><path d="M17 47 L47 17" stroke="#E8414F" stroke-width="6" stroke-linecap="round"/></svg>`;
