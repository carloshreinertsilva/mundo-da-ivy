// Utilitários das três atividades da Cozinha: figuras, personagens com substituto, voo de um item até
// outro lugar e grade de cartões que se ajusta ao espaço.

import { el } from '../../core/ui.js';
import { imagemArte, rotuloArte } from '../../core/recursos.js';
import { PERSONAGENS, SVG_LIQUIDIFICADOR, SVG_ADULTO, CORES } from './dados.js';

/** figura de um alimento/objeto/passo: arte do Fluent, personagem da cozinha ou desenho próprio */
export function figura(nome, classe = '') {
  if (PERSONAGENS[nome]) return personagem(nome, classe);
  if (nome === 'liquidificador') return el('div.coz-svg', { classe, html: SVG_LIQUIDIFICADOR, 'aria-label': 'liquidificador' });
  return imagemArte(nome, { classe });
}

/**
 * Personagem da cozinha (assets/chars/cozinha/*.webp). Enquanto o arquivo não existir, mostra a Ivy/Amora
 * parada de assets/chars/ com uma figurinha de dica no canto (ex.: a Amora com a cesta da feira).
 */
export function personagem(chave, classe = '') {
  const p = PERSONAGENS[chave];
  const img = document.createElement('img');
  img.alt = ''; img.draggable = false; img.decoding = 'async';
  const caixa = el('div.coz-pers', { classe, dados: { pers: chave } }, img);
  img.addEventListener('error', () => {
    if (img.dataset.reserva) return;
    img.dataset.reserva = '1';
    img.src = p.reserva;
    caixa.classList.add('reserva');
    caixa.append(imagemArte(p.dica, { classe: 'coz-pers-dica' }));
  });
  img.src = p.src;
  return caixa;
}

/** selo "com um adulto" (adulto e criança de mãos dadas + texto curto) */
export function seloAdulto() {
  return el('div.coz-adulto', { 'aria-label': 'com um adulto' }, el('span.coz-adulto-svg', { html: SVG_ADULTO }), el('span', 'com um adulto'));
}

/** bolinha de cor (para o balão da Ivy e para as metas do prato) */
export function svgCor(cor) {
  const c = CORES[cor]?.hex || '#ccc';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="${c}" stroke="#3B2440" stroke-width="3"/><circle cx="14" cy="14" r="4" fill="#fff" opacity=".55"/></svg>`;
}

/** cartão tocável com uma figura (alimento, fruta) */
export function cartao(nome, classe = '') {
  return el('button.opcao.coz-cartao', { type: 'button', classe, 'aria-label': rotuloArte(nome), dados: { nome } }, figura(nome));
}

/**
 * Faz uma cópia da figura de `de` voar até `para` (Promise que resolve na chegada).
 * A cópia vive no <body> (registrada em `temporarios` para o destruir()).
 */
export function voar(de, para, temporarios, { dur = 520, figuraNome, escalaFinal } = {}) {
  const a = de.getBoundingClientRect(), b = para.getBoundingClientRect();
  if (!a.width || !b.width) return Promise.resolve();
  const fonte = figuraNome ? figura(figuraNome) : (de.querySelector('img, .coz-svg') || de).cloneNode(true);
  const lado = Math.min(a.width, a.height) * 0.8;
  const voo = el('div.coz-voo', fonte);
  Object.assign(voo.style, { left: `${a.left + a.width / 2 - lado / 2}px`, top: `${a.top + a.height / 2 - lado / 2}px`, width: `${lado}px`, height: `${lado}px` });
  document.body.append(voo);
  temporarios.add(voo);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const s = escalaFinal ?? Math.max(0.2, Math.min(1.4, Math.min(b.width, b.height) / lado));
  const anim = voo.animate([
    { transform: 'translate(0, 0) scale(1) rotate(0)' },
    { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 60}px) scale(${(1 + s) / 2 * 1.1}) rotate(-8deg)`, offset: 0.5 },
    { transform: `translate(${dx}px, ${dy}px) scale(${s}) rotate(0)` },
  ], { duration: dur, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'forwards' });
  return anim.finished.catch(() => {}).then(() => { voo.remove(); temporarios.delete(voo); });
}

/**
 * Ajusta uma grade de `n` cartões quadrados para caber em W×H: escolhe as colunas que dão o maior cartão
 * (mínimo 72 px, máximo `max`). Escreve --s e grid-template-columns no elemento.
 */
export function ajustarGrade(grade, n, W, H, { max = 140, gap = 12, min = 72 } = {}) {
  let melhor = { s: 0, cols: 1 };
  for (let cols = 1; cols <= Math.max(1, n); cols++) {
    const rows = Math.ceil(n / cols);
    const s = Math.min((W - (cols - 1) * gap) / cols, (H - (rows - 1) * gap) / rows, max);
    if (s >= melhor.s - 0.5) melhor = { s, cols }; // empate: mais colunas (menos fileiras)
  }
  const s = Math.floor(Math.max(min, melhor.s));
  grade.style.setProperty('--s', `${s}px`);
  grade.style.setProperty('--gap', `${gap}px`);
  grade.style.gridTemplateColumns = `repeat(${melhor.cols}, ${s}px)`;
  return { s, cols: melhor.cols, rows: Math.ceil(n / melhor.cols) };
}

/** a tela está deitada? (pelo tamanho do palco, não da janela) */
export const deitado = (e) => { const r = e.getBoundingClientRect(); return r.width > r.height * 1.05; };
