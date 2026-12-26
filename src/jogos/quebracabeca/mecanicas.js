// As mecânicas do Quebra-cabeça. Cada uma monta UM tabuleiro numa mesa (mesa.js) e devolve
// { mesa, pronto } — `pronto` resolve depois da comemoração do tabuleiro completo.
//
//   encaixe   figuras nos buracos em silhueta (porta de entrada dos 3–4 anos)
//   imagem    quebra-cabeça de imagem: grade, peças retas ou com encaixe, imagem-guia clarinha ao fundo;
//             sem guia, um botão de olho deixa espiar a figura inteira (não tira estrela)
//   metades   juntar a metade direita do bicho à esquerda
//   falta     "Qual peça falta?": a imagem com um buraco e 3–5 peças da mesma imagem para escolher
//   tangram   montar uma figura com formas geométricas; na faixa 2 também com silhueta inteira e giro
//
// Todo temporizador passa pelo agendador `ag` (criado no index.js e limpo no destruir): nada de confete,
// fala ou pulo depois que o jogo fecha.
//
// Comemoração curta: a figura montada festeja (pula, balança, brilha) enquanto a Ivy fala; dura ~1,2 s
// no mínimo e um toque na tela pula para o próximo tabuleiro.

import { el } from '../../core/ui.js';
import { imagemArte, rotuloArte } from '../../core/recursos.js';
import { ARTE } from '../../dados/arte.js';
import { FALAS, umaDe } from '../../dados/falas.js';
import { FALAS_QUEBRACABECA as F } from './falas.js';
import { criarMesa, dividir, dividirLargo, grade } from './mesa.js';
import { recortar, svgPeca, svgContornos, LARGURA, ALTURA } from './pecas.js';
import { FIGURAS, formasDaFigura } from './figuras.js';

const NS = 'http://www.w3.org/2000/svg';

export const COMEMORACAO = { min: 800, max: 1500, pularDepois: 180 };

/** agendador: setTimeout com cancelamento central (limpar() cancela tudo e roda as limpezas) */
export function criarAgendador() {
  let vivo = true;
  const timers = new Set();
  const limpezas = new Set();
  function depois(ms, fn) {
    if (!vivo) return 0;
    const t = setTimeout(() => { timers.delete(t); if (vivo) fn(); }, ms);
    timers.add(t);
    return t;
  }
  return {
    get vivo() { return vivo; },
    depois,
    cancelar(t) { clearTimeout(t); timers.delete(t); },
    /** promessa que resolve depois de `ms` — e NUNCA resolve se o jogo fechar antes */
    esperar: (ms) => new Promise((r) => depois(ms, r)),
    aoLimpar(fn) { limpezas.add(fn); return () => limpezas.delete(fn); },
    limpar() {
      vivo = false;
      timers.forEach(clearTimeout); timers.clear();
      limpezas.forEach((f) => { try { f(); } catch (e) { console.error('[quebracabeca] limpeza', e); } });
      limpezas.clear();
    },
  };
}

/** "A vaca!" — pedacinhos curtos para a voz */
export function nomeComArtigo(nome) {
  const art = ARTE[nome]?.artigo || 'o';
  return `${art.charAt(0).toUpperCase()}${art.slice(1)} ${rotuloArte(nome)}!`;
}

/**
 * A Ivy fala e o tabuleiro festeja. Resolve quando a fala acaba (no mínimo `min` ms, no máximo `max` ms)
 * ou quando a criança toca na tela (depois de `pularDepois` ms, para o último toque não pular sem querer).
 */
function comemorar(ctx, ag, fala, { min = COMEMORACAO.min, max = COMEMORACAO.max, pularDepois = COMEMORACAO.pularDepois } = {}) {
  return new Promise((resolve) => {
    const t0 = performance.now();
    let fim = false, falou = false, minimo = false;
    const alvo = ctx.palco;
    const comVoz = ctx.voz.ligada; // a frase vai até o fim: nem o teto nem um toque cortam
    if (comVoz) max = Math.max(max, 9000);
    const aoToque = () => {
      if (comVoz) return;
      if (performance.now() - t0 < pularDepois) return;
      ctx.voz.parar();
      acabar();
    };
    const desligar = () => alvo.removeEventListener('pointerdown', aoToque, true);
    const tirarLimpeza = ag.aoLimpar(desligar);
    function acabar() {
      if (fim || !ag.vivo) return;
      fim = true;
      desligar(); tirarLimpeza();
      resolve();
    }
    alvo.addEventListener('pointerdown', aoToque, true);
    ag.depois(min, () => { minimo = true; if (falou) acabar(); });
    ag.depois(max, acabar);
    Promise.resolve(ctx.guia.dizer(fala)).catch(() => {}).then(() => { falou = true; if (minimo) acabar(); });
  });
}

function confeteNo(ctx, elemento) {
  const r = elemento.getBoundingClientRect();
  ctx.fx.confete(r.left + r.width / 2, r.top + r.height / 2.5, { quantidade: 110 });
}

/** as peças encaixadas festejam em onda (CSS: .qc-festa), sem timers */
function festejar(mesa) {
  mesa.pecas.forEach((p, i) => p.el.style.setProperty('--qc-i', String(i)));
  mesa.el.classList.add('qc-festa');
}

/** a cena "ganha vida": o fundo + os atores pulando por cima, confete e a Ivy comenta */
async function ganharVida(ctx, ag, tab, cena, fala) {
  const vida = el('div.qc-vida', el('img.qc-vida-fundo', { src: cena.urlFundo, alt: '' }));
  cena.atores.forEach((at, i) => {
    const ator = el('div.qc-ator', { dados: { anim: at.anim } }, el('img', { src: at.src, alt: '', draggable: 'false', classe: at.espelhar ? 'espelhado' : '' }));
    Object.assign(ator.style, {
      left: `${(at.x / LARGURA) * 100}%`, top: `${(at.y / ALTURA) * 100}%`,
      width: `${(at.w / LARGURA) * 100}%`, height: `${(at.h / ALTURA) * 100}%`,
      animationDelay: `${120 + i * 90}ms`,
    });
    vida.append(ator);
  });
  tab.append(vida);
  tab.classList.add('qc-vivo');
  ctx.som.tocar('vitoria');
  ctx.guia.comemorar();
  confeteNo(ctx, tab);
  await comemorar(ctx, ag, fala);
}

// ======================================================================
// Encaixe de formas
// ======================================================================
export function tabEncaixe(ctx, ag, raiz, { itens, ima = 0.42 }, aoPeca) {
  const tab = el('div.qc-tab-madeira');
  const pecas = itens.map((nome) => ({ id: nome, chave: nome, rotulo: rotuloArte(nome), el: imagemArte(nome, { classe: 'qc-figura' }) }));
  const alvos = itens.map((nome) => ({ id: nome, chave: nome, el: imagemArte(nome, { classe: 'qc-sombra', alt: '' }) }));
  let resolver;
  const pronto = new Promise((r) => { resolver = r; });
  const mesa = criarMesa(ctx, raiz, {
    tabuleiro: tab, pecas, alvos, ima,
    layout(W, H) {
      const paisagem = W > H * 1.12;
      const gap = 12;
      const t = paisagem ? { x: 0, y: 0, w: W * 0.58, h: H } : { x: 0, y: 0, w: W, h: H * 0.54 };
      const b = paisagem ? { x: t.w + gap, y: 0, w: W - t.w - gap, h: H } : { x: 0, y: t.h + gap, w: W, h: H - t.h - gap };
      const pad = 14;
      const area = { w: t.w - pad * 2, h: t.h - pad * 2 };
      const g = grade(itens.length, area, 1, 1.22);
      const s = Math.min(g.s, 210);
      const cw = area.w / g.cols, ch = area.h / g.lins;
      const L = { tab: t, bandeja: b, alvos: {}, pecas: {} };
      itens.forEach((nome, i) => {
        const c = i % g.cols, l = Math.floor(i / g.cols);
        const naLinha = l === g.lins - 1 ? itens.length - l * g.cols : g.cols;
        const desloc = (g.cols - naLinha) * cw / 2;
        const cx = t.x + pad + desloc + cw * (c + 0.5), cy = t.y + pad + ch * (l + 0.5);
        L.alvos[nome] = { caixa: { x: cx - s / 2, y: cy - s / 2, w: s, h: s } };
        L.pecas[nome] = { w: s, h: s };
      });
      return L;
    },
    aoEncaixar(p) { aoPeca(); ctx.voz.parar(); ctx.guia.dizer(nomeComArtigo(p.id)); },
    aoErrar: falarErroUmaVez(ctx),
    async aoTerminar() {
      ctx.guia.comemorar();
      festejar(mesa);
      ctx.som.tocar('vitoria');
      confeteNo(ctx, tab);
      // sem calar: o nome da última peça termina e o elogio vem em seguida
      await comemorar(ctx, ag, umaDe(F.tabuleiroPronto, ctx.rng));
      resolver({ ajudas: mesa.ajudas, erros: 0 });
    },
  });
  return { mesa, pronto };
}

function falarErroUmaVez(ctx) {
  let falou = false;
  return (p) => {
    ctx.som.tocar('pop');
    if (!falou && p.erros === 1) { falou = true; ctx.voz.parar(); ctx.guia.dizer(umaDe(F.soltouErrado, ctx.rng)); }
  };
}

// ======================================================================
// Quebra-cabeça de imagem
// ======================================================================
const SVG_OLHO = `<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M5 32 C15 15 49 15 59 32 C49 49 15 49 5 32 Z" fill="#fff" stroke="#3B2440" stroke-width="5" stroke-linejoin="round"/>
  <circle cx="32" cy="32" r="11" fill="#3D6FD9" stroke="#3B2440" stroke-width="4"/>
  <circle cx="32" cy="32" r="4.5" fill="#3B2440"/><circle cx="36" cy="28" r="2.6" fill="#fff"/>
</svg>`;
const TAM_OLHO = 76;

/** botão "espiar a figura": enquanto apertado (ou por ~2 s depois de um toque) mostra a imagem inteira */
function criarEspiar(ctx, ag, url) {
  const botao = el('button.qc-espiar', { type: 'button', 'aria-label': 'Espiar a figura', dados: { qcBotao: 'sim' } });
  botao.innerHTML = SVG_OLHO;
  const espiada = el('div.qc-espiada', { 'aria-hidden': 'true' }, el('img', { src: url, alt: '', draggable: 'false' }));
  let inicio = 0, timer = 0, ponteiro = null;
  const mostrar = () => { ag.cancelar(timer); espiada.classList.add('ver'); botao.classList.add('aberto'); };
  const esconder = () => { ag.cancelar(timer); espiada.classList.remove('ver'); botao.classList.remove('aberto'); };
  botao.addEventListener('pointerdown', (ev) => {
    if (ev.button > 0) return;
    ev.preventDefault();
    ponteiro = ev.pointerId;
    try { botao.setPointerCapture(ev.pointerId); } catch { /* segue */ }
    inicio = performance.now();
    ctx.som.tocar('abrir');
    mostrar();
  });
  const soltar = (ev) => {
    if (ponteiro === null || ev.pointerId !== ponteiro) return;
    ponteiro = null;
    // segurou: some ao soltar; toque rápido: fica 2 s
    if (performance.now() - inicio > 450) esconder();
    else { ag.cancelar(timer); timer = ag.depois(2000, esconder); }
  };
  botao.addEventListener('pointerup', soltar);
  botao.addEventListener('pointercancel', soltar);
  botao.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); mostrar(); timer = ag.depois(2000, esconder); } });
  return { botao, espiada, esconder };
}

export function tabImagem(ctx, ag, raiz, { cena, cols, lins, recorte, guia }, aoPeca) {
  const cortes = recortar(cols, lins, recorte, ctx.rng);
  const tab = el('div.qc-tab-imagem', { dados: { guia, recorte } });
  if (guia !== 'nenhuma') tab.append(el('img.qc-guia', { src: cena.url, alt: '', draggable: 'false' }));
  tab.append(svgContornos(cortes));
  const pecas = cortes.map((c) => ({ id: c.id, chave: c.id, el: svgPeca(cena.url, c) }));
  const alvos = cortes.map((c) => ({ id: c.id, chave: c.id }));
  const espiar = guia === 'nenhuma' ? criarEspiar(ctx, ag, cena.url) : null;
  const extras = espiar ? [{ chave: 'espiar', el: espiar.botao }, { chave: 'espiada', el: espiar.espiada }] : [];
  let resolver;
  const pronto = new Promise((r) => { resolver = r; });
  const mesa = criarMesa(ctx, raiz, {
    tabuleiro: tab, pecas, alvos, ima: 0.35, extras,
    layout(W, H, sangria) {
      const d = dividirLargo(W, H, LARGURA / ALTURA, undefined, sangria, 1 / lins);
      tab.classList.toggle('qc-sangria', d.sangrou);
      const k = d.tab.w / LARGURA;
      const conv = (r) => ({ x: d.tab.x + r.x * k, y: d.tab.y + r.y * k, w: r.w * k, h: r.h * k });
      const L = { tab: d.tab, bandeja: { ...d.bandeja }, alvos: {}, pecas: {}, extras: {} };
      if (espiar) {
        // o botão de espiar ganha uma faixa só dele (nunca cobre peça nem lugar)
        const t = TAM_OLHO, folga = 6;
        if (d.paisagem) {
          L.extras.espiar = { x: L.bandeja.x + L.bandeja.w - t - folga, y: folga, w: t, h: t };
          L.bandeja.y += t + folga * 2; L.bandeja.h -= t + folga * 2;
        } else {
          L.extras.espiar = { x: W - t - folga, y: L.bandeja.y, w: t, h: t };
          L.bandeja.y += t + folga; L.bandeja.h -= t + folga;
        }
        L.extras.espiada = { ...d.tab };
      }
      for (const c of cortes) {
        L.alvos[c.id] = { caixa: conv(c.caixa), toque: conv(c.celula) };
        L.pecas[c.id] = { w: c.caixa.w * k, h: c.caixa.h * k };
      }
      return L;
    },
    aoEncaixar() { aoPeca(); },
    aoErrar: falarErroUmaVez(ctx),
    async aoTerminar() {
      espiar?.esconder();
      if (espiar) espiar.botao.hidden = true;
      await ganharVida(ctx, ag, tab, cena, F.cenas[cena.id] || umaDe(F.tabuleiroPronto, ctx.rng));
      resolver({ ajudas: mesa.ajudas, erros: 0 });
    },
  });
  return { mesa, pronto };
}

// ======================================================================
// Metades
// ======================================================================
export function tabMetades(ctx, ag, raiz, { bichos }, aoPeca) {
  const tab = el('div.qc-tab-metades');
  const cartoes = bichos.map((nome) => {
    const esq = el('div.qc-metade.esq', imagemArte(nome, { alt: '' }));
    const c = el('div.qc-cartao-metade', esq);
    tab.append(c);
    return { nome, c, esq };
  });
  const pecas = bichos.map((nome) => ({ id: nome, chave: nome, rotulo: rotuloArte(nome), el: el('div.qc-metade.dir', imagemArte(nome, { alt: '' })) }));
  const alvos = bichos.map((nome) => ({ id: nome, chave: nome, el: el('div.qc-vaga-metade') }));
  let resolver;
  const pronto = new Promise((r) => { resolver = r; });
  const mesa = criarMesa(ctx, raiz, {
    tabuleiro: tab, pecas, alvos, ima: 0.5,
    layout(W, H) {
      const paisagem = W > H * 1.12;
      const gap = 12;
      const t = paisagem ? { x: 0, y: 0, w: W * 0.6, h: H } : { x: 0, y: 0, w: W, h: H * 0.6 };
      const b = paisagem ? { x: t.w + gap, y: 0, w: W - t.w - gap, h: H } : { x: 0, y: t.h + gap, w: W, h: H - t.h - gap };
      const pad = 10;
      const area = { w: t.w - pad * 2, h: t.h - pad * 2 };
      const g = grade(bichos.length, area, 1.12, 1.12);
      const s = Math.min(g.s, 220);
      const cw = area.w / g.cols, ch = area.h / g.lins;
      const L = { tab: t, bandeja: b, alvos: {}, pecas: {} };
      cartoes.forEach(({ nome, c, esq }, i) => {
        const col = i % g.cols, l = Math.floor(i / g.cols);
        const naLinha = l === g.lins - 1 ? bichos.length - l * g.cols : g.cols;
        const desloc = (g.cols - naLinha) * cw / 2;
        const cx = pad + desloc + cw * (col + 0.5), cy = pad + ch * (l + 0.5); // relativo ao tabuleiro
        const cartao = { x: cx - s * 0.56, y: cy - s * 0.53, w: s * 1.12, h: s * 1.06 };
        Object.assign(c.style, { left: `${cartao.x}px`, top: `${cartao.y}px`, width: `${cartao.w}px`, height: `${cartao.h}px` });
        Object.assign(esq.style, { left: `${cx - s / 2 - cartao.x - c.clientLeft}px`, top: `${cy - s / 2 - cartao.y - c.clientTop}px`, width: `${s / 2}px`, height: `${s}px` });
        L.alvos[nome] = { caixa: { x: t.x + cx, y: t.y + cy - s / 2, w: s / 2, h: s } };
        L.pecas[nome] = { w: s / 2, h: s };
      });
      return L;
    },
    aoEncaixar(p) {
      aoPeca();
      const c = cartoes.find((x) => x.nome === p.id);
      c.c.classList.add('junto');
      ctx.voz.parar();
      ctx.guia.dizer(nomeComArtigo(p.id));
      ag.depois(300, () => { ctx.fx.pular(c.esq); ctx.fx.pular(p.el.firstChild); });
    },
    aoErrar: falarErroUmaVez(ctx),
    async aoTerminar() {
      ctx.guia.comemorar();
      ctx.som.tocar('vitoria');
      cartoes.forEach((c, i) => c.c.style.setProperty('--qc-i', String(i)));
      tab.classList.add('qc-festa');
      festejar(mesa);
      // cada metade pula junto com o seu cartão (a ordem das peças na mesa pode ser outra)
      mesa.pecas.forEach((p) => p.el.style.setProperty('--qc-i', String(bichos.indexOf(p.id))));
      confeteNo(ctx, tab);
      // sem calar: o nome da última peça termina e o elogio vem em seguida
      await comemorar(ctx, ag, umaDe(F.tabuleiroPronto, ctx.rng));
      resolver({ ajudas: mesa.ajudas, erros: 0 });
    },
  });
  return { mesa, pronto };
}

// ======================================================================
// Qual peça falta?
// ======================================================================
function sobreposicao(a, b) {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
}

export function tabFalta(ctx, ag, raiz, { cena, cols, lins, recorte, opcoes }, aoPeca) {
  const { rng } = ctx;
  const cortes = recortar(cols, lins, recorte, rng);
  // células com "coisa para ver" (um ator ocupa boa parte delas): a falta e as erradas saem daí
  const interesse = (c) => cena.atores.reduce((s, at) => s + sobreposicao(c.celula, at), 0) / (c.celula.w * c.celula.h);
  const ricas = cortes.filter((c) => interesse(c) > 0.18);
  const falta = rng.escolher(ricas.length ? ricas : cortes);
  const outras = cortes.filter((c) => c !== falta);
  const outrasRicas = rng.embaralhar(outras.filter((c) => interesse(c) > 0.12));
  const resto = rng.embaralhar(outras.filter((c) => !outrasRicas.includes(c)));
  const erradas = [...outrasRicas, ...resto].slice(0, opcoes - 1);

  const tab = el('div.qc-tab-imagem.qc-tab-falta');
  tab.append(el('img.qc-inteira', { src: cena.url, alt: '', draggable: 'false' }));
  const buraco = document.createElementNS(NS, 'svg');
  buraco.setAttribute('viewBox', `0 0 ${LARGURA} ${ALTURA}`);
  buraco.setAttribute('preserveAspectRatio', 'none');
  buraco.setAttribute('class', 'qc-buraco');
  buraco.innerHTML = `<path d="${falta.caminho}"/>`;
  tab.append(buraco);

  const pecas = [
    { id: falta.id, chave: falta.id, el: svgPeca(cena.url, falta) },
    ...erradas.map((c) => ({
      id: c.id, chave: c.id,
      el: svgPeca(cena.url, {
        caixa: { ...falta.caixa, x: falta.caixa.x + c.celula.x - falta.celula.x, y: falta.caixa.y + c.celula.y - falta.celula.y },
        caminho: falta.caminho, dx: c.celula.x - falta.celula.x, dy: c.celula.y - falta.celula.y,
      }),
    })),
  ];
  const alvos = [{ id: 'buraco', chave: falta.id }];
  let errosAqui = 0;
  let resolver;
  const pronto = new Promise((r) => { resolver = r; });
  const mesa = criarMesa(ctx, raiz, {
    tabuleiro: tab, pecas, alvos, ima: 0.4, tocarDireto: true, dicaPorTotal: true, escalaMaxBandeja: 1.7,
    layout(W, H, sangria) {
      const d = dividirLargo(W, H, LARGURA / ALTURA, { fracRetrato: 0.6, fracPaisagem: 0.62 }, sangria, 1 / lins);
      tab.classList.toggle('qc-sangria', d.sangrou);
      const k = d.tab.w / LARGURA;
      const conv = (r) => ({ x: d.tab.x + r.x * k, y: d.tab.y + r.y * k, w: r.w * k, h: r.h * k });
      const L = { tab: d.tab, bandeja: d.bandeja, alvos: { buraco: { caixa: conv(falta.caixa), toque: conv(falta.celula) } }, pecas: {} };
      for (const p of pecas) L.pecas[p.id] = { w: falta.caixa.w * k, h: falta.caixa.h * k };
      return L;
    },
    aoErrar() {
      errosAqui++;
      ctx.som.tocar('erro');
      ctx.voz.parar();
      if (errosAqui === 1) ctx.guia.dizer(umaDe(FALAS.quase, rng));
    },
    aoEncaixar() { aoPeca(); buraco.classList.add('cheio'); },
    async aoTerminar() {
      await ganharVida(ctx, ag, tab, cena, umaDe(FALAS.acertos, rng));
      resolver({ ajudas: mesa.ajudas, erros: errosAqui });
    },
  });
  return { mesa, pronto };
}

// ======================================================================
// Tangram (sem giro nas faixas de baixo; com silhueta inteira e giro na faixa 2)
// ======================================================================
function desenho(f, attrs) {
  if (f.tipo === 'circulo') return `<circle cx="${f.cx}" cy="${f.cy}" r="${f.r}" ${attrs}/>`;
  return `<polygon points="${f.pts.map((p) => p.map((n) => +n.toFixed(4)).join(',')).join(' ')}" ${attrs}/>`;
}

/** svg da peça: o desenho local (centrado em 0,0) numa caixa w × h */
function svgForma(forma) {
  const svg = document.createElementNS(NS, 'svg');
  const { w, h } = forma.caixa;
  svg.setAttribute('viewBox', `${-w / 2} ${-h / 2} ${w} ${h}`);
  svg.setAttribute('class', 'qc-forma');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = desenho(forma.local, `fill="${forma.cor}"`);
  return svg;
}

export function tabTangram(ctx, ag, raiz, { figura, linhas, giro = 0 }, aoPeca) {
  const { rng } = ctx;
  const fig = FIGURAS[figura];
  const formas = formasDaFigura(fig, { giro: !!giro }).map((f, i) => ({ ...f, id: `f${i}` }));
  const margem = 0.3;
  const vb = { x: -margem, y: -margem, w: fig.w + margem * 2, h: fig.h + margem * 2 };
  const tab = el('div.qc-tab-tangram', { dados: { inteira: fig.inteira ? 'sim' : 'nao' } });
  const sil = document.createElementNS(NS, 'svg');
  sil.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
  sil.setAttribute('class', 'qc-silhueta');
  sil.innerHTML = formas.map((f) => desenho(f.abs, 'class="qc-sil-forma"')).join('')
    + (linhas ? formas.map((f) => desenho(f.abs, 'class="qc-sil-linha"')).join('') : '');
  tab.append(sil);
  // no giro, cada peça começa virada de um jeito que NÃO serve (precisa de pelo menos um toque)
  const angInicial = (f) => {
    if (!giro || f.sim <= 1) return f.ang;
    const opcoes = [];
    for (let k = 1; k * giro < 360; k++) if ((k * giro) % f.sim) opcoes.push(f.ang + k * giro);
    return opcoes.length ? rng.escolher(opcoes) : f.ang;
  };
  const pecas = formas.map((f) => ({ id: f.id, chave: f.chave, el: svgForma(f), ang: giro ? angInicial(f) : 0 }));
  const alvos = formas.map((f) => ({ id: f.id, chave: f.chave, ang: giro ? f.ang : 0, sim: f.sim }));
  let resolver;
  const pronto = new Promise((r) => { resolver = r; });
  const mesa = criarMesa(ctx, raiz, {
    tabuleiro: tab, pecas, alvos, ima: 0.38, girar: giro,
    layout(W, H) {
      const d = dividir(W, H, vb.w / vb.h, { fracRetrato: 0.55, fracPaisagem: 0.55 });
      const k = d.tab.w / vb.w;
      const L = { tab: d.tab, bandeja: d.bandeja, alvos: {}, pecas: {} };
      for (const f of formas) {
        const cx = d.tab.x + (f.centro[0] - vb.x) * k, cy = d.tab.y + (f.centro[1] - vb.y) * k;
        const w = f.caixa.w * k, h = f.caixa.h * k;
        const t = f.toque ? { w: f.toque.w * k, h: f.toque.h * k } : { w, h };
        L.alvos[f.id] = { caixa: { x: cx - w / 2, y: cy - h / 2, w, h }, toque: { x: cx - t.w / 2, y: cy - t.h / 2, w: t.w, h: t.h } };
        L.pecas[f.id] = { w, h };
      }
      return L;
    },
    aoEncaixar() { aoPeca(); },
    aoErrar: falarErroUmaVez(ctx),
    aoGiroErrado() { ctx.voz.parar(); ctx.guia.dizer(F.girar); },
    async aoTerminar() {
      tab.classList.add('pronta', 'qc-festa');
      ctx.guia.comemorar();
      ctx.som.tocar('vitoria');
      festejar(mesa);
      confeteNo(ctx, tab);
      // sem calar: o nome da última peça termina e o elogio vem em seguida
      await comemorar(ctx, ag, F.figuras[figura] || umaDe(F.tabuleiroPronto, rng));
      resolver({ ajudas: mesa.ajudas, erros: 0 });
    },
  });
  return { mesa, pronto };
}
