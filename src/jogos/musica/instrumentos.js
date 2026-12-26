// Instrumentos tocáveis do jogo Música: o xilofone (barras) e a bateria dos bichos (pads).
// O som sai no pointerdown; multitoque; no xilofone, deslizar o dedo faz glissando.

import { el as elBase } from '../../core/ui.js';
import { imagemArte } from '../../core/recursos.js';
import { DESENHO } from './desenhos.js';
import { NOME_NOTA } from './cancoes.js';

/** cor de cada nota (pela classe de altura, como nos sinos coloridos de escola) */
export const COR_NOTA = { 0: '#FF5A5F', 2: '#FF9F45', 4: '#FFD23F', 5: '#7ED957', 7: '#3EC6E0', 9: '#3D6FD9', 11: '#A77BCB' };
export const corDaNota = (midi) => COR_NOTA[((midi % 12) + 12) % 12] || '#ccc';
export const nomeCurto = (midi) => NOME_NOTA[((midi % 12) + 12) % 12] || '';
const ESCURAS = new Set([9, 11]);

/** el() do núcleo, mas `estilo` também aceita variáveis CSS ('--cor': ...) */
export function el(sel, props, ...filhos) {
  if (props && typeof props === 'object' && !(props instanceof Node) && !Array.isArray(props) && props.estilo) {
    const { estilo, ...resto } = props;
    const e = elBase(sel, resto, ...filhos);
    for (const [k, v] of Object.entries(estilo)) {
      if (k.startsWith('--')) e.style.setProperty(k, v); else e.style[k] = v;
    }
    return e;
  }
  return elBase(sel, props, ...filhos);
}

/**
 * Xilofone com uma barra por nota (MIDI). Em retrato as barras ficam deitadas, empilhadas
 * (grave embaixo); em paisagem ficam em pé, lado a lado (grave à esquerda).
 *   aoTocar(indice, { gliss })  chamado a cada barra tocada (também no glissando)
 */
export function criarXilofone({ notas, sinte, depois, aoTocar, timbre = 'xilofone', rotulos = true }) {
  let bloqueado = false;
  const raiz = el('div.mus-xilo', { dados: { n: String(notas.length) } });
  const camadaFx = el('div.mus-xilo-fx');
  const barras = notas.map((m, i) => {
    const b = el('div.mus-barra', {
      role: 'button', 'aria-label': nomeCurto(m), tabindex: '0',
      dados: { indice: String(i), alvo: 'barra', midi: String(m) },
      estilo: { '--cor': corDaNota(m), '--i': String(i), '--n': String(notas.length) },
    },
    el('i.mus-prego.p1'), el('i.mus-prego.p2'),
    rotulos ? el('span.mus-barra-nome', nomeCurto(m)) : null);
    if (ESCURAS.has(((m % 12) + 12) % 12)) b.classList.add('escura');
    return b;
  });
  const trilho = el('div.mus-xilo-barras', barras);
  raiz.append(el('div.mus-xilo-trilho.t1'), el('div.mus-xilo-trilho.t2'), trilho, camadaFx);

  const ativos = new Map(); // pointerId -> índice da barra sob o dedo
  const indiceSob = (x, y) => {
    const alvo = document.elementFromPoint(x, y)?.closest?.('.mus-barra');
    return alvo && barras.includes(alvo) ? Number(alvo.dataset.indice) : -1;
  };

  function notinha(i) {
    const b = barras[i];
    const rb = b.getBoundingClientRect(), rr = raiz.getBoundingClientRect();
    if (!rb.width) return;
    if (camadaFx.childElementCount > 18) camadaFx.firstElementChild?.remove();
    const n = el('span.mus-notinha', Math.random() < 0.5 ? '♪' : '♫');
    n.style.left = `${rb.left - rr.left + rb.width * (0.3 + Math.random() * 0.4)}px`;
    n.style.top = `${rb.top - rr.top + rb.height * 0.3}px`;
    n.style.setProperty("--cor", corDaNota(notas[i]));
    n.style.setProperty('--dx', `${Math.round((Math.random() - 0.5) * 50)}px`);
    camadaFx.append(n);
    depois(950, () => n.remove());
  }

  /** acende a barra (visual) por `ms` */
  function acender(i, ms = 260) {
    const b = barras[i]; if (!b) return;
    b.classList.remove('tocada'); void b.offsetWidth; b.classList.add('tocada');
    depois(ms, () => b.classList.remove('tocada'));
    notinha(i);
  }

  /** som + visual de uma barra; `quando` em segundos (o visual acompanha) */
  function tocarNota(i, { quando = 0, dur = 0.45, vol = 1 } = {}) {
    sinte.tocar(timbre, notas[i], { quando, dur, vol });
    if (quando > 0) depois(quando * 1000, () => acender(i, Math.max(200, dur * 700)));
    else acender(i, Math.max(200, dur * 700));
  }

  function bater(i, info) {
    if (i < 0) return;
    tocarNota(i);
    try { aoTocar?.(i, info); } catch (e) { console.error(e); }
  }

  raiz.addEventListener('pointerdown', (ev) => {
    if (ev.button > 0) return;
    sinte.destravar();
    if (bloqueado) return;
    const alvo = ev.target.closest?.('.mus-barra');
    if (!alvo) return;
    ev.preventDefault();
    try { raiz.setPointerCapture(ev.pointerId); } catch { /* ok */ }
    const i = Number(alvo.dataset.indice);
    ativos.set(ev.pointerId, i);
    bater(i, { gliss: false });
  });
  raiz.addEventListener('pointermove', (ev) => {
    if (!ativos.has(ev.pointerId) || bloqueado) return;
    const i = indiceSob(ev.clientX, ev.clientY);
    if (i >= 0 && i !== ativos.get(ev.pointerId)) {
      ativos.set(ev.pointerId, i);
      bater(i, { gliss: true });
    }
  });
  const soltar = (ev) => { ativos.delete(ev.pointerId); };
  raiz.addEventListener('pointerup', soltar);
  raiz.addEventListener('pointercancel', soltar);
  raiz.addEventListener('keydown', (ev) => {
    const b = ev.target.closest?.('.mus-barra');
    if (b && (ev.key === 'Enter' || ev.key === ' ') && !bloqueado) { ev.preventDefault(); bater(Number(b.dataset.indice), { gliss: false }); }
  });

  return {
    el: raiz,
    barras,
    notas,
    acender,
    tocarNota,
    bloquear(sim) { bloqueado = !!sim; raiz.classList.toggle('bloqueado', bloqueado); if (sim) ativos.clear(); },
    /** destaca a próxima barra (brilho piscando); -1 tira */
    proxima(i) {
      barras.forEach((b, k) => b.classList.toggle('proxima', k === i));
    },
    indiceDe(midi) { return notas.indexOf(midi); },
  };
}

// ---------------- bateria dos bichos ----------------
export const PADS = {
  tambor: { bicho: 'leao', cor: '#FF7A6B' },
  caixa: { bicho: 'sapo', cor: '#7FA2F0' },
  chocalho: { bicho: 'pintinho', cor: '#FFC93C' },
  sino: { bicho: 'gato', cor: '#B7E36B' },
  palmas: { bicho: 'macaco', cor: '#C9A3E6' },
};

/** pads grandes; aoTocar(nome) a cada batida */
export function criarPads({ pads, sinte, depois, aoTocar }) {
  let bloqueado = false;
  const raiz = el('div.mus-pads', { dados: { n: String(pads.length) } });
  const botoes = pads.map((nome) => {
    const p = PADS[nome];
    const b = el('button.mus-pad', { type: 'button', 'aria-label': nome, dados: { pad: nome, alvo: 'pad' }, estilo: { '--cor': p.cor } },
      el('span.mus-pad-icone', { html: DESENHO[nome] }),
      el('span.mus-pad-bicho', imagemArte(p.bicho)));
    b.addEventListener('pointerdown', (ev) => {
      if (ev.button > 0) return;
      ev.preventDefault();
      sinte.destravar();
      if (bloqueado) return;
      bater(nome);
    });
    b.addEventListener('keydown', (ev) => { if ((ev.key === 'Enter' || ev.key === ' ') && !bloqueado) { ev.preventDefault(); bater(nome); } });
    raiz.append(b);
    return b;
  });
  const botaoDe = (nome) => botoes[pads.indexOf(nome)];

  function acender(nome, ms = 220) {
    const b = botaoDe(nome); if (!b) return;
    b.classList.remove('batida'); void b.offsetWidth; b.classList.add('batida');
    depois(ms, () => b.classList.remove('batida'));
  }
  function tocarPad(nome, { quando = 0, vol = 1 } = {}) {
    sinte.tocar(nome, 60, { quando, vol });
    if (quando > 0) depois(quando * 1000, () => acender(nome)); else acender(nome);
  }
  function bater(nome) {
    tocarPad(nome);
    try { aoTocar?.(nome); } catch (e) { console.error(e); }
  }

  return {
    el: raiz, botoes, botaoDe, acender, tocarPad,
    bloquear(sim) { bloqueado = !!sim; raiz.classList.toggle('bloqueado', bloqueado); },
  };
}
