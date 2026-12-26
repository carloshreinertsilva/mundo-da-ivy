// Figuras desenhadas pelo jogo Idiomas (SVG em texto): manchas de cor, objetos coloridos, grupos para
// contar e a malinha do Leleco com o selo do idioma. Contorno ameixa, como o resto do app.

import { CORES, PALAVRAS } from './vocabulario.js';
import { el } from '../../core/ui.js';
import { imagemArte } from '../../core/recursos.js';

const AMEIXA = '#3B2440';
const svg = (corpo, vb = '0 0 100 100') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${corpo}</svg>`;
export const dataURL = (s) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);

function clarear(hex, f = 0.45) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (255 - v) * f));
  return `rgb(${c.join(',')})`;
}

/** mancha de tinta (cor sozinha) */
export function svgMancha(hex) {
  return svg(`<path d="M50 9c10 0 13 9 21 10s16-2 18 8-6 13-3 21 11 13 6 22-14 5-20 10-8 13-19 12-11-10-19-12-17 2-21-8 5-14 2-22-11-12-6-20 14-5 20-11S39 9 50 9z"
      fill="${hex}" stroke="${AMEIXA}" stroke-width="4" stroke-linejoin="round"/>
    <ellipse cx="36" cy="34" rx="10" ry="6" fill="#fff" opacity=".45" transform="rotate(-30 36 34)"/>`);
}

/** objeto colorido: bola, balão, estrela ou coração */
export function svgObjeto(tipo, hex) {
  const claro = clarear(hex);
  const c = `stroke="${AMEIXA}" stroke-width="4" stroke-linejoin="round"`;
  if (tipo === 'bola') {
    return svg(`<circle cx="50" cy="52" r="38" fill="${hex}" ${c}/>
      <path d="M14 46 Q50 62 86 46" fill="none" stroke="${claro}" stroke-width="9"/>
      <path d="M14 46 Q50 62 86 46" fill="none" stroke="${AMEIXA}" stroke-width="2" opacity=".35"/>
      <circle cx="50" cy="52" r="38" fill="none" ${c}/>
      <ellipse cx="36" cy="32" rx="9" ry="5" fill="#fff" opacity=".55" transform="rotate(-30 36 32)"/>`);
  }
  if (tipo === 'balao') {
    return svg(`<path d="M50 74 Q47 84 52 90 Q56 96 50 99" fill="none" stroke="${AMEIXA}" stroke-width="2.5"/>
      <ellipse cx="50" cy="40" rx="28" ry="33" fill="${hex}" ${c}/>
      <path d="M44 72 L50 79 L56 72 Z" fill="${hex}" ${c}/>
      <ellipse cx="39" cy="26" rx="7" ry="10" fill="#fff" opacity=".5" transform="rotate(20 39 26)"/>`);
  }
  if (tipo === 'estrela') {
    return svg(`<path d="M50 8 L61 36 L91 38 L68 57 L76 87 L50 70 L24 87 L32 57 L9 38 L39 36 Z" fill="${hex}" ${c}/>
      <path d="M42 34 L50 18 L54 30" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>`);
  }
  // coração
  return svg(`<path d="M50 88 C20 66 8 50 10 33 C12 18 26 10 38 14 C45 16 48 21 50 25 C52 21 55 16 62 14 C74 10 88 18 90 33 C92 50 80 66 50 88 Z" fill="${hex}" ${c}/>
    <ellipse cx="30" cy="30" rx="8" ry="5" fill="#fff" opacity=".5" transform="rotate(-35 30 30)"/>`);
}

const ESTRELA_MINI = (x, y, r) => {
  const p = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    p.push(`${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`);
  }
  return `<polygon points="${p.join(' ')}" fill="#FFC93C" stroke="${AMEIXA}" stroke-width="2.4" stroke-linejoin="round"/>`;
};
const FILEIRAS = { 1: [1], 2: [2], 3: [2, 1], 4: [2, 2], 5: [3, 2], 6: [3, 3], 7: [4, 3], 8: [4, 4], 9: [3, 3, 3], 10: [5, 5] };

/** n estrelinhas arrumadas em fileiras (para contar) */
export function svgNumero(n) {
  const fil = FILEIRAS[n] || [n];
  const maxL = Math.max(...fil);
  const r = Math.min(20, 44 / Math.max(maxL, fil.length * 0.95));
  const passo = r * 2.15;
  const alturaTotal = fil.length * passo;
  let s = '';
  fil.forEach((q, i) => {
    const y = 50 - alturaTotal / 2 + passo * (i + 0.5);
    for (let k = 0; k < q; k++) s += ESTRELA_MINI(50 - (q * passo) / 2 + passo * (k + 0.5), y, r);
  });
  return svg(s);
}

/** URL de imagem para uma palavra do vocabulário (arte do app ou figura desenhada) */
export function urlDaPalavra(p, arteURL) {
  if (p.arte.startsWith('cor:')) return dataURL(svgMancha(CORES[p.arte.slice(4)]));
  if (p.arte.startsWith('num:')) return dataURL(svgNumero(Number(p.arte.slice(4))));
  return arteURL(p.arte);
}

/** <img> de uma palavra */
export function imagemPalavra(p, arteURL) {
  if (p.arte.startsWith('cor:') || p.arte.startsWith('num:')) {
    const i = document.createElement('img');
    i.className = 'arte'; i.alt = ''; i.draggable = false; i.src = urlDaPalavra(p, arteURL);
    return i;
  }
  return imagemArte(p.arte, { alt: '' });
}

/** <img> de um objeto colorido */
export function imagemObjeto(tipo, corId) {
  const i = document.createElement('img');
  i.className = 'arte'; i.alt = ''; i.draggable = false;
  i.src = dataURL(svgObjeto(tipo, CORES[corId]));
  return i;
}

/** grupo de n figuras iguais (contar): grade de <img> dentro de um bloco */
export function grupoContar(n, nome) {
  const fil = FILEIRAS[n] || [n];
  const g = el('div.idi-grupo', { dados: { n: String(n) } });
  g.style.setProperty('--colunas', String(Math.max(...fil)));
  g.style.setProperty('--linhas', String(fil.length));
  fil.forEach((q) => {
    const linha = el('div.idi-grupo-linha');
    for (let k = 0; k < q; k++) linha.append(imagemArte(nome, { alt: '' }));
    g.append(linha);
  });
  return g;
}

/** figura de cena a partir de uma descrição: 'cachorro', 'cor:vermelho:bola', 'conta:3:gato' */
export function figuraCena(desc) {
  if (desc.startsWith('cor:')) {
    const [, cor, tipo] = desc.split(':');
    return tipo ? imagemObjeto(tipo, cor) : imagemPalavra(PALAVRAS[cor], () => '');
  }
  if (desc.startsWith('conta:')) {
    const [, n, nome] = desc.split(':');
    return grupoContar(Number(n), nome);
  }
  return imagemArte(desc, { alt: '' });
}

// ---------------- malinha do Leleco com o selo do idioma ----------------
const SELO = {
  en: { fundo: '#3D6FD9', adesivo: '#F0508A', faixa: '#FFFFFF' },
  es: { fundo: '#E8473B', adesivo: '#FFC93C', faixa: '#FFC93C' },
};

/** malinha (SVG) na cor do idioma, com adesivos; o rótulo "EN"/"ES" fica num selo à parte */
export function svgMala(lang) {
  const s = SELO[lang] || SELO.en;
  return svg(`
    <path d="M38 22 Q38 12 50 12 Q62 12 62 22" fill="none" stroke="${AMEIXA}" stroke-width="6" stroke-linecap="round"/>
    <rect x="12" y="22" width="76" height="62" rx="12" fill="${s.fundo}" stroke="${AMEIXA}" stroke-width="4"/>
    <rect x="12" y="44" width="76" height="9" fill="${s.faixa}" opacity=".85"/>
    <rect x="12" y="22" width="76" height="62" rx="12" fill="none" stroke="${AMEIXA}" stroke-width="4"/>
    <circle cx="30" cy="70" r="8" fill="${s.adesivo}" stroke="${AMEIXA}" stroke-width="2.5"/>
    <path d="M64 62 l3 6 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1 z" fill="#fff" stroke="${AMEIXA}" stroke-width="2" stroke-linejoin="round"/>
    <rect x="20" y="84" width="10" height="6" rx="3" fill="${AMEIXA}"/><rect x="70" y="84" width="10" height="6" rx="3" fill="${AMEIXA}"/>`);
}

/** bloco visual do idioma: malinha + selo "EN"/"ES" */
export function seloIdioma(lang) {
  const sigla = lang === 'es' ? 'ES' : 'EN';
  return el('div.idi-selo', { dados: { lang }, 'aria-label': lang === 'es' ? 'espanhol' : 'inglês' },
    el('span.idi-mala', { html: svgMala(lang) }),
    el('span.idi-sigla', sigla));
}
