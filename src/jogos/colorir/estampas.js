// Estampas: preenchimentos com <pattern> SVG (bolinhas, listras, corações, estrelas) na cor escolhida.
// Valor salvo de uma região com estampa: 'e:<estampa>:<#cor>' (ex.: 'e:bolinhas:#3d6fd9').
// Cada SVG tem o próprio <defs class="cl-defs"> e um prefixo de id, para não colidir com outras miniaturas.

import { luminancia, misturar } from './paleta.js';

const SVGNS = 'http://www.w3.org/2000/svg';

export const ESTAMPAS = [
  { id: 'bolinhas', gratis: true },
  { id: 'listras', gratis: true },
  { id: 'coracoes', gratis: false },
  { id: 'estrelas', gratis: false },
];

const CORACAO = 'M0.5,0.88 C0.14,0.62 0.02,0.4 0.2,0.22 C0.34,0.1 0.48,0.18 0.5,0.3 C0.52,0.18 0.66,0.1 0.8,0.22 C0.98,0.4 0.86,0.62 0.5,0.88Z';
const ESTRELA = (() => {
  const p = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? 0.21 : 0.5;
    p.push(`${(0.5 + Math.cos(a) * r).toFixed(3)},${(0.53 + Math.sin(a) * r).toFixed(3)}`);
  }
  return 'M' + p.join(' L') + 'Z';
})();

export function valorEstampa(estampa, cor) { return `e:${estampa}:${String(cor).toLowerCase()}`; }

export function lerValor(valor) {
  const m = /^e:([a-z]+):(#[0-9a-f]{6})$/i.exec(String(valor || ''));
  return m ? { estampa: m[1], cor: m[2].toLowerCase() } : null;
}

/** cor dos desenhinhos da estampa: branco em cores escuras/médias, um tom mais escuro em cores claras */
export function corDoMotivo(cor) {
  return luminancia(cor) > 0.72 ? misturar(cor, '#3B2440', 0.38) : '#ffffff';
}

function el(nome, atributos) {
  const e = document.createElementNS(SVGNS, nome);
  for (const [k, v] of Object.entries(atributos)) e.setAttribute(k, String(v));
  return e;
}

/** monta o conteúdo de uma estampa numa célula de lado t (coordenadas do usuário) */
function motivos(estampa, t, cor, motivo) {
  const g = [el('rect', { x: 0, y: 0, width: t, height: t, fill: cor })];
  const unit = (d, x, y, s, extra = {}) => {
    const grupo = el('g', { transform: `translate(${x} ${y}) scale(${s})`, ...extra });
    grupo.append(el('path', { d, fill: motivo }));
    return grupo;
  };
  if (estampa === 'bolinhas') {
    g.push(el('circle', { cx: t * 0.25, cy: t * 0.25, r: t * 0.15, fill: motivo }));
    g.push(el('circle', { cx: t * 0.75, cy: t * 0.75, r: t * 0.15, fill: motivo }));
  } else if (estampa === 'listras') {
    g.push(el('rect', { x: 0, y: 0, width: t * 0.36, height: t, fill: motivo }));
  } else if (estampa === 'coracoes') {
    g.push(unit(CORACAO, t * 0.02, t * 0.02, t * 0.44));
    g.push(unit(CORACAO, t * 0.52, t * 0.52, t * 0.44));
  } else if (estampa === 'estrelas') {
    g.push(unit(ESTRELA, t * 0.02, t * 0.0, t * 0.46));
    g.push(unit(ESTRELA, t * 0.52, t * 0.5, t * 0.46));
  }
  return g;
}

/** garante o <pattern> no SVG preparado (prep = { svg, prefixo, vb }) e devolve o id */
const DIVISOR = { bolinhas: 12, listras: 18, coracoes: 8.5, estrelas: 8.5 };

export function garantirEstampa(prep, estampa, cor) {
  const id = `${prep.prefixo}e-${estampa}-${cor.replace('#', '')}`;
  const defs = prep.svg.querySelector('defs.cl-defs');
  if (defs.querySelector(`#${CSS.escape(id)}`)) return id;
  const t = Math.max(prep.vb.w, prep.vb.h) / (DIVISOR[estampa] || 11);
  const p = el('pattern', {
    id, patternUnits: 'userSpaceOnUse', width: t, height: t,
    ...(estampa === 'listras' ? { patternTransform: 'rotate(45)' } : estampa === 'estrelas' || estampa === 'coracoes' ? { patternTransform: 'rotate(-8)' } : {}),
  });
  p.append(...motivos(estampa, t, cor, corDoMotivo(cor)));
  defs.append(p);
  return id;
}

/** valor salvo → atributo fill */
export function valorParaFill(prep, valor) {
  const e = lerValor(valor);
  if (e && ESTAMPAS.some((x) => x.id === e.estampa)) return `url(#${garantirEstampa(prep, e.estampa, e.cor)})`;
  return /^#[0-9a-f]{6}$/i.test(String(valor)) ? String(valor) : '#ffffff';
}

/** miniatura (SVG de 64×64) de uma estampa numa cor, para o botão de escolha */
export function amostraEstampa(estampa, cor) {
  const svg = el('svg', { viewBox: '0 0 64 64', 'aria-hidden': 'true' });
  const prep = { svg, prefixo: `cl-am-${estampa}-${Math.random().toString(36).slice(2, 7)}-`, vb: { w: 150, h: 150 } }; // células grandes: o desenhinho aparece bem no botão
  const defs = el('defs', { class: 'cl-defs' });
  svg.append(defs);
  const id = garantirEstampa(prep, estampa, cor);
  svg.append(el('circle', { cx: 32, cy: 32, r: 29, fill: `url(#${id})`, stroke: '#3B2440', 'stroke-width': 4 }));
  return svg;
}
