// Peças reutilizadas pelas cenas: objeto "fantasma" que segue o dedo ou voa em arco,
// cursor de ferramenta (sabonete, chuveirinho, toalha, escova) e botões de ferramenta.

import { el, aoTocar } from '../../core/ui.js';
import { arrastavel, fim } from './utilitarios.js';

/** objeto solto por cima de tudo (position: fixed), centrado em (x, y) */
export function fantasma(escopo, conteudo, x, y, tam = 90, classe = '') {
  const f = el(`div.amo-fantasma${classe ? '.' + classe : ''}`);
  if (conteudo instanceof Node) f.append(conteudo); else f.innerHTML = conteudo;
  f.style.width = `${tam}px`; f.style.height = `${tam}px`;
  document.body.append(f);
  escopo.aoLimpar(() => f.remove());
  mover(f, x, y);
  return f;
}
export function mover(f, x, y, extra = '') {
  f.style.transform = `translate(${x - f.offsetWidth / 2}px, ${y - f.offsetHeight / 2}px) ${extra}`;
  f._x = x; f._y = y;
}
/** voa em arco até (x, y); devolve promessa */
export function voar(f, x, y, { dur = 520, arco = 80, giro = 0, escala = 1 } = {}) {
  const x0 = f._x, y0 = f._y;
  const w = f.offsetWidth / 2, h = f.offsetHeight / 2;
  const meioX = (x0 + x) / 2, meioY = Math.min(y0, y) - arco;
  f._x = x; f._y = y;
  return fim(f.animate([
    { transform: `translate(${x0 - w}px, ${y0 - h}px) rotate(0deg) scale(1)` },
    { transform: `translate(${meioX - w}px, ${meioY - h}px) rotate(${giro / 2}deg) scale(${(1 + escala) / 2 * 1.08})`, offset: 0.5 },
    { transform: `translate(${x - w}px, ${y - h}px) rotate(${giro}deg) scale(${escala})` },
  ], { duration: dur, easing: 'cubic-bezier(.3,.1,.4,1)', fill: 'forwards' }));
}

export function centro(elemento) {
  const r = elemento.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, r };
}
export function dentro(x, y, elemento, folga = 0) {
  const r = elemento.getBoundingClientRect();
  return x >= r.left - folga && x <= r.right + folga && y >= r.top - folga && y <= r.bottom + folga;
}

/**
 * Botão de ferramenta da barra. Tocar = modo automático (para os pequenos); arrastar a partir dele
 * também funciona (a ferramenta vai junto com o dedo).
 */
export function botaoFerramenta(escopo, { svg, rotulo, acao, aoTocar: tocar, aoArrastar, marcar }) {
  const b = el('button.amo-botao.amo-ferramenta', { type: 'button', 'aria-label': rotulo, html: svg });
  marcar?.(b, acao);
  let arrastando = false;
  arrastavel(escopo, b, {
    aoComecar: ({ x, y }) => { arrastando = false; b.classList.add('apertado'); return aoArrastar ? undefined : undefined; },
    aoMover: (p) => {
      if (!aoArrastar) return;
      if (p.moveu && !arrastando) { arrastando = true; aoArrastar.comecar?.(p); }
      if (arrastando) aoArrastar.mover?.(p);
    },
    aoSoltar: (p) => {
      b.classList.remove('apertado');
      if (arrastando) { arrastando = false; aoArrastar.soltar?.(p); return; }
      if (!p.cancelado) tocar?.(p);
    },
  });
  return b;
}

/** botão redondo simples da barra (com rótulo acessível e marca de teste) */
export function botaoGrande(escopo, { svg, rotulo, acao, aoTocar: fn, marcar, classe = '' }) {
  const b = el('button.amo-botao.amo-ferramenta', { type: 'button', 'aria-label': rotulo, html: svg, classe });
  marcar?.(b, acao);
  aoTocar(b, fn, { som: 'toque' });
  return b;
}
