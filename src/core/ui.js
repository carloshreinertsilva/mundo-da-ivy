// Utilitários de interface: criar elementos, botões grandes, toque rápido, camadas (janelas).
//
//   el('div.classe1.classe2', { atributos, aoTocar, estilo }, ...filhos)
//   botao({ icone, texto, classe, aoTocar, rotulo })   -> <button class="botao ...">
//   aoTocar(elemento, fn, { som = 'toque', imediato })  (imediato: padrão = sim, menos dentro de área que rola)
//   camada(conteudoEl, { fechavel, aoFechar })          -> { el, fechar() }
//   fecharCamadaDoTopo()                                -> botão voltar do Android
//   aplicarEstilo(el, { prop, '--variavel': valor })
//   esperar(ms)
//   imagemArte(nome, { classe })                         -> <img> com substituto

import { som } from './som.js';
import { icone } from './icones.js';

export const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * estilo: { width: '10px', '--cor-jogo': '#f00' }. Propriedades personalizadas (`--x`) e nomes com hífen
 * precisam de style.setProperty (Object.assign em style ignora essas chaves em silêncio).
 */
export function aplicarEstilo(e, estilo) {
  for (const [k, v] of Object.entries(estilo || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('--') || k.includes('-')) e.style.setProperty(k, String(v));
    else e.style[k] = v;
  }
  return e;
}

/** el('button.botao.rosa', { type: 'button' }, 'Oi') */
export function el(seletor, props = {}, ...filhos) {
  const [tag, ...classes] = seletor.split('.');
  const e = document.createElement(tag || 'div');
  if (classes.length) e.className = classes.join(' ');
  if (props && (typeof props !== 'object' || props instanceof Node || Array.isArray(props))) {
    filhos.unshift(props); props = {};
  }
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'aoTocar') aoTocar(e, v);
    else if (k === 'estilo') aplicarEstilo(e, v);
    else if (k === 'html') e.innerHTML = v;
    else if (k === 'texto') e.textContent = v;
    else if (k === 'dados') Object.assign(e.dataset, v);
    else if (k === 'classe') e.className += ' ' + v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const f of filhos.flat()) {
    if (f === null || f === undefined || f === false) continue;
    e.append(f instanceof Node ? f : document.createTextNode(String(f)));
  }
  return e;
}

/** cria um elemento a partir de uma string HTML (primeiro filho) */
export function deHtml(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

/**
 * Toque rápido: som, retorno visual e ação assim que o dedo encosta (criança pequena segura o dedo e
 * escorrega: esperar ele sair parecia atraso). Dentro de uma área que tem o que rolar, a ação espera o
 * dedo sair, para não disparar no começo de uma rolagem; escorregar um pouco sem sair do botão ainda vale.
 * { imediato: true | false } força um dos jeitos.
 */
function dentroDeRolagem(e) {
  const a = e.closest('.rolavel, .rola-dedo');
  return !!a && (a.scrollHeight > a.clientHeight + 2 || a.scrollWidth > a.clientWidth + 2);
}

/** a tela acabou de trocar: o segundo toque de um toque duplo não pode cair num botão da tela nova */
const TELA_NOVA_MS = 220;
function telaRecemAberta(e) {
  const desde = e.closest('.tela')?._desde;
  return !!desde && performance.now() - desde < TELA_NOVA_MS;
}

export function aoTocar(e, fn, { som: nomeSom = 'toque', imediato, intervalo = 320 } = {}) {
  let inicio = null;
  let ultimo = 0;
  const disparar = (ev) => {
    const agora = performance.now();
    if (agora - ultimo < intervalo) return;
    if (e.disabled || e.classList.contains('desligado') || telaRecemAberta(e)) return;
    ultimo = agora;
    if (nomeSom) som.tocar(nomeSom);
    try { fn(ev); } catch (err) { console.error(err); }
  };
  e.addEventListener('pointerdown', (ev) => {
    if (ev.button > 0) return;
    som.destravar();
    inicio = { x: ev.clientX, y: ev.clientY, id: ev.pointerId };
    e.classList.add('apertado');
    if (imediato ?? !dentroDeRolagem(e)) { inicio = null; disparar(ev); }
  });
  const soltar = (ev) => {
    e.classList.remove('apertado');
    if (!inicio || ev.pointerId !== inicio.id) return;
    const dx = ev.clientX - inicio.x, dy = ev.clientY - inicio.y;
    inicio = null;
    if (ev.type !== 'pointerup') return;
    let vale = dx * dx + dy * dy < 26 * 26;
    if (!vale) { // escorregou, mas soltou em cima do botão (se fosse rolagem, viria pointercancel)
      const r = e.getBoundingClientRect();
      vale = ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom;
    }
    if (vale) disparar(ev);
  };
  e.addEventListener('pointerup', soltar);
  e.addEventListener('pointercancel', soltar);
  e.addEventListener('pointerleave', () => { e.classList.remove('apertado'); });
  // teclado (acessibilidade / adultos)
  e.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); disparar(ev); } });
  return e;
}

/** botão gordinho. icone: nome de src/core/icones.js ou SVG/HTML pronto */
export function botao({ icone: ic, texto, classe = '', aoTocar: fn, rotulo, som: nomeSom, imediato } = {}) {
  const b = el('button.botao', { type: 'button', classe, 'aria-label': rotulo || texto || (ic && !ic.trim().startsWith('<') ? ic : undefined) });
  if (ic) b.insertAdjacentHTML('beforeend', ic.trim().startsWith('<') ? ic : icone(ic));
  if (texto) b.append(el('span', texto));
  if (fn) aoTocar(b, fn, { som: nomeSom ?? 'toque', imediato });
  return b;
}

/** janela por cima de tudo (#camadas). Devolve { el, janela, fechar } */
export function camada(conteudo, { fechavel = true, aoFechar, classe = '' } = {}) {
  const raiz = document.getElementById('camadas');
  const janela = el('div.janela', { classe }, conteudo);
  const fundo = el('div.camada', janela);
  let fechada = false;
  const fechar = (valor) => {
    if (fechada) return; fechada = true;
    fundo.classList.add('saindo');
    setTimeout(() => fundo.remove(), 220);
    aoFechar?.(valor);
  };
  if (fechavel) {
    janela.append(botao({ icone: 'fechar', classe: 'redondo pequeno branco fechar', rotulo: 'Fechar', aoTocar: () => fechar(null) }));
  }
  // para o botão voltar do Android (fecharCamadaDoTopo): só fecha o que a pessoa poderia fechar
  fundo._fechar = fechavel ? () => fechar(null) : null;
  raiz.append(fundo);
  return { el: fundo, janela, fechar };
}

/** fecha a janela mais de cima (se ela for fechável). true se havia uma janela aberta (fechável ou não) */
export function fecharCamadaDoTopo() {
  const abertas = [...document.querySelectorAll('#camadas > .camada:not(.saindo)')];
  const topo = abertas[abertas.length - 1];
  if (!topo) return false;
  topo._fechar?.();
  return true;
}

/** pergunta simples com botões (substitui confirm()). Resolve com o valor do botão escolhido ou null */
export function perguntar({ titulo, texto, botoes = [{ texto: 'OK', valor: true, classe: 'grama' }] }) {
  return new Promise((resolve) => {
    const conteudo = el('div',
      titulo ? el('h2', titulo) : null,
      texto ? el('p', texto) : null,
      el('div.linha-botoes', botoes.map((b) => botao({ texto: b.texto, icone: b.icone, classe: b.classe || '', aoTocar: () => c.fechar(b.valor) }))),
    );
    const c = camada(conteudo, { aoFechar: (v) => resolve(v ?? null) });
  });
}

/** injeta uma folha de estilo uma única vez (os jogos usam via campo `estilo` do contrato) */
export function carregarEstilo(href) {
  href = String(href);
  const existente = document.querySelector(`link[data-estilo="${CSS.escape(href)}"]`);
  if (existente) return existente._pronto || Promise.resolve();
  const l = document.createElement('link');
  l.rel = 'stylesheet'; l.href = href; l.dataset.estilo = href;
  l._pronto = new Promise((r) => { l.onload = r; l.onerror = r; });
  document.head.append(l);
  return l._pronto;
}

/** quadrado proporcional que cabe na área: útil para grades */
export function limitar(n, min, max) { return Math.max(min, Math.min(max, n)); }
