// Páginas de colorir: índice (assets/colorir/indice.json), carga dos SVGs com cache e limpeza de segurança,
// preparo para pintar (regiões, detalhes fixos, <defs> próprio) e aplicação de uma pintura salva.
//
// Segurança: só aceitamos arquivos do próprio app (assets/colorir/<nome>.svg, mesma origem). O SVG é lido
// com DOMParser, e só ficam elementos de desenho (sem script, foreignObject, image, use, links, on*=…).

import { valorParaFill } from './estampas.js';

export const SVGNS = 'http://www.w3.org/2000/svg';
const RAIZ_APP = new URL('../../../', import.meta.url);
const PADRAO_ARQUIVO = /^assets\/colorir\/[a-z0-9-]+\.svg$/;
const ELEMENTOS_PERMITIDOS = new Set(['svg', 'g', 'path', 'circle', 'ellipse', 'rect', 'polygon', 'polyline', 'line', 'title', 'desc', 'defs']);

let indicePromessa = null;
const svgCache = new Map(); // id -> Promise<SVGSVGElement (modelo, fora do documento)>

/** lista ordenada: as grátis primeiro (índices 0..3, os mesmos que `liberado('colorir', i)` usa), depois as do Clube */
export function carregarIndice() {
  if (!indicePromessa) {
    indicePromessa = fetch(new URL('assets/colorir/indice.json', RAIZ_APP))
      .then((r) => { if (!r.ok) throw new Error('índice de páginas: HTTP ' + r.status); return r.json(); })
      .then((lista) => {
        const validas = (Array.isArray(lista) ? lista : []).filter((p) => p && typeof p.id === 'string' && PADRAO_ARQUIVO.test(String(p.arquivo)));
        const ordem = [...validas.filter((p) => p.gratis), ...validas.filter((p) => !p.gratis)];
        return ordem.map((p, indice) => ({
          id: p.id, arquivo: p.arquivo, nome: p.nome || p.id,
          dificuldade: Math.max(1, Math.min(3, Number(p.dificuldade) || 1)), gratis: !!p.gratis, indice,
        }));
      });
    indicePromessa.catch(() => { indicePromessa = null; });
  }
  return indicePromessa;
}

function limpar(no) {
  for (const filho of [...no.children]) {
    if (!ELEMENTOS_PERMITIDOS.has(filho.localName) || filho.namespaceURI !== SVGNS) { filho.remove(); continue; }
    limpar(filho);
  }
  for (const a of [...no.attributes]) {
    const nome = a.name.toLowerCase();
    if (nome.startsWith('on') || nome.endsWith('href') || /url\s*\(|javascript:/i.test(a.value) && nome !== 'fill') no.removeAttribute(a.name);
    else if (nome === 'fill' && /url\s*\(/i.test(a.value)) no.setAttribute('fill', '#ffffff');
  }
}

/** devolve uma cópia nova (já dentro do documento atual) do SVG da página, limpa */
export async function carregarSvg(pagina) {
  if (!PADRAO_ARQUIVO.test(pagina.arquivo)) throw new Error('arquivo de página fora de assets/colorir');
  if (!svgCache.has(pagina.id)) {
    const url = new URL(pagina.arquivo, RAIZ_APP);
    if (url.origin !== location.origin) throw new Error('página de outra origem');
    const p = fetch(url)
      .then((r) => { if (!r.ok) throw new Error(`página ${pagina.id}: HTTP ${r.status}`); return r.text(); })
      .then((texto) => {
        const doc = new DOMParser().parseFromString(texto, 'image/svg+xml');
        const raiz = doc.documentElement;
        if (!raiz || raiz.localName !== 'svg' || doc.getElementsByTagName('parsererror').length) throw new Error(`página ${pagina.id}: SVG inválido`);
        limpar(raiz);
        return raiz;
      });
    svgCache.set(pagina.id, p);
    p.catch(() => svgCache.delete(pagina.id));
  }
  const modelo = await svgCache.get(pagina.id);
  return document.importNode(modelo, true);
}

let contadorPrefixo = 0;

/**
 * prepara o SVG para pintar: tira tamanho fixo, cria <defs> próprio (estampas), marca regiões e fixos.
 * Devolve { svg, regioes: Map<string, SVGElement>, prefixo, vb }
 */
export function prepararSvg(svg, { nome = '', classe = 'cl-svg' } = {}) {
  const prefixo = `cl${++contadorPrefixo}-`;
  svg.removeAttribute('width');
  svg.removeAttribute('height');
  svg.setAttribute('class', classe);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', nome);
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  svg.querySelector('title')?.remove();
  const defs = document.createElementNS(SVGNS, 'defs');
  defs.setAttribute('class', 'cl-defs');
  svg.prepend(defs);
  const regioes = new Map();
  for (const r of svg.querySelectorAll('[data-regiao]')) {
    const id = String(r.getAttribute('data-regiao'));
    if (regioes.has(id)) continue;
    regioes.set(id, r);
    r.classList.add('cl-regiao');
    r.removeAttribute('pointer-events');
  }
  for (const f of svg.querySelectorAll('[data-fixo]')) f.setAttribute('pointer-events', 'none');
  const vbBase = svg.viewBox?.baseVal;
  const vb = vbBase && vbBase.width ? { x: vbBase.x, y: vbBase.y, w: vbBase.width, h: vbBase.height } : { x: 0, y: 0, w: 400, h: 400 };
  return { svg, regioes, prefixo, vb };
}

/** aplica uma pintura salva ({ '1': '#ff0000', '2': 'e:bolinhas:#3d6fd9' }) num SVG preparado */
export function aplicarPintura(prep, cores = {}) {
  for (const [id, r] of prep.regioes) {
    const v = cores[id];
    r.setAttribute('fill', v ? valorParaFill(prep, v) : '#ffffff');
  }
}
