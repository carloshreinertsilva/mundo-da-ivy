// As mecânicas do jogo Música. Cada uma recebe o "kit" J montado em index.js
// (sinte, área, painel, falar, aguardar, certa, concluir...) e roda a rodada inteira.
// Regras de ouro: errar não pune (mostra de novo / balança), sem cronômetro, estrelas generosas.

import { imagemArte } from '../../core/recursos.js';
import { FALAS, umaDe } from '../../dados/falas.js';
import { FALAS_MUSICA as F, NOME_INSTRUMENTO } from './falas.js';
import { el, criarXilofone, criarPads, corDaNota, PADS } from './instrumentos.js';
import { prepararCancao } from './cancoes.js';
import { DESENHO } from './desenhos.js';

/** dó maior, de dó4 a dó5 (as 8 barras do xilofone da Ivy) */
const ESCALA = [60, 62, 64, 65, 67, 69, 71, 72];
const TODOS = [0, 1, 2, 3, 4, 5, 6, 7];

function festejar(J, alvo) {
  J.som.tocar('certo');
  if (alvo) J.fx.estrelas(alvo, { quantidade: 6 });
  J.guia.comemorar();
  J.maestro.comemorar();
}

/** arpejo de comemoração no xilofone (se as notas existirem nele) */
function arpejoFinal(J, x) {
  [60, 64, 67, 72].forEach((m, k) => {
    const i = x.indiceDe(m);
    if (i >= 0) x.tocarNota(i, { quando: k * 0.11, dur: k === 3 ? 0.9 : 0.3 });
  });
}

// ===================================================================================
// Xilofone da Ivy (toque livre)
// ===================================================================================
async function livre(J) {
  const meta = J.nivel.meta || 10;
  let n = 0;
  let terminou = false;
  const x = criarXilofone({
    notas: ESCALA, sinte: J.sinte, depois: J.depois,
    aoTocar: () => {
      if (terminou) return;
      n++;
      J.ctx.progresso(Math.min(n, meta), meta);
      if (n % 5 === 0) J.maestro.comemorar();
      if (n >= meta && !pronto.visivel()) {
        pronto.mostrar();
        J.certa(pronto.el);
        J.guia.dizer(F.livrePronto);
      }
    },
  });
  J.area.append(x.el);
  const pronto = J.botaoPronto(async () => {
    if (terminou) return;
    terminou = true;
    x.bloquear(true);
    arpejoFinal(J, x);
    J.fx.confete();
    J.guia.comemorar();
    await J.aguardar(800);
    J.concluir(3, { notas: n });
  });
  J.certa(x.barras[0]);
  J.vez('vez');
  J.instrucao(F.livre);
  J.ctx.progresso(0, meta);
  await J.falar(F.livre);
}

// ===================================================================================
// Bateria dos bichos (toque livre)
// ===================================================================================
async function bateria(J) {
  const meta = J.nivel.meta || 10;
  const lista = J.faixa === 0 ? ['tambor', 'caixa', 'chocalho', 'sino'] : ['tambor', 'caixa', 'chocalho', 'sino', 'palmas'];
  let n = 0;
  let terminou = false;
  const P = criarPads({
    pads: lista, sinte: J.sinte, depois: J.depois,
    aoTocar: () => {
      if (terminou) return;
      n++;
      J.ctx.progresso(Math.min(n, meta), meta);
      J.cantando(true);
      J.depois(250, () => J.cantando(false));
      if (n >= meta && !pronto.visivel()) {
        pronto.mostrar();
        J.certa(pronto.el);
        J.guia.dizer(F.livrePronto);
      }
    },
  });
  J.area.append(P.el);
  const pronto = J.botaoPronto(async () => {
    if (terminou) return;
    terminou = true;
    P.bloquear(true);
    ['tambor', 'caixa', 'tambor', 'sino'].forEach((p, k) => { if (lista.includes(p)) P.tocarPad(p, { quando: k * 0.18 }); });
    J.fx.confete();
    J.guia.comemorar();
    await J.aguardar(900);
    J.concluir(3, { batidas: n });
  });
  J.certa(P.botoes[0]);
  J.vez('vez');
  J.instrucao(F.bateria);
  J.ctx.progresso(0, meta);
  await J.falar(F.bateria);
}

// ===================================================================================
// Repete a musiquinha (memória auditiva no xilofone)
// ===================================================================================
/** motivos musicais (graus da escala: 0 = dó … 7 = dó agudo): arpejos, escadinhas, repetições */
const MOTIVOS = {
  2: [[0, 4], [4, 0], [0, 2], [2, 4], [4, 2], [2, 0], [4, 7], [7, 4], [0, 7], [5, 4], [1, 0], [3, 2]],
  3: [[0, 2, 4], [4, 2, 0], [0, 1, 2], [2, 1, 0], [0, 0, 4], [4, 4, 2], [2, 3, 4], [4, 3, 2], [0, 4, 7], [7, 4, 0],
    [4, 5, 4], [2, 4, 2], [0, 2, 0], [4, 0, 4], [2, 2, 0], [0, 4, 4]],
  4: [[0, 2, 4, 7], [7, 4, 2, 0], [0, 1, 2, 3], [4, 3, 2, 1], [0, 2, 1, 0], [4, 4, 5, 4], [2, 4, 2, 0], [0, 4, 2, 0],
    [4, 5, 6, 7], [7, 6, 5, 4], [0, 0, 4, 4], [2, 2, 1, 0], [0, 2, 4, 2], [4, 2, 4, 0]],
  5: [[0, 1, 2, 3, 4], [4, 3, 2, 1, 0], [0, 2, 4, 2, 0], [4, 4, 2, 2, 0], [0, 0, 4, 4, 5], [7, 5, 4, 2, 0],
    [2, 2, 3, 4, 4], [0, 4, 7, 4, 0], [7, 6, 5, 4, 3], [0, 2, 4, 5, 4]],
  6: [[0, 0, 4, 4, 5, 5], [3, 3, 2, 2, 1, 1], [0, 2, 4, 5, 4, 2], [7, 6, 5, 4, 3, 2], [2, 1, 0, 2, 1, 0],
    [0, 2, 4, 7, 4, 2], [4, 4, 5, 4, 2, 0], [0, 4, 7, 7, 4, 0], [4, 3, 2, 1, 0, 0]],
};

/** sequência (índices das barras visíveis) com `n` notas; só usa os graus visíveis */
export function gerarSequencia(n, graus, rng, usados = new Set()) {
  const cabe = (m) => m.every((g) => graus.includes(g));
  let pool = (MOTIVOS[n] || []).filter((m) => cabe(m) && !usados.has(m.join()));
  if (!pool.length) pool = (MOTIVOS[n] || []).filter(cabe);
  let motivo;
  if (pool.length) motivo = rng.escolher(pool);
  else {
    // caminhada musical: passinhos pelas barras visíveis
    let p = rng.int(0, graus.length - 1);
    motivo = [graus[p]];
    while (motivo.length < n) {
      p = Math.max(0, Math.min(graus.length - 1, p + rng.escolher([-1, 1, 1, -1, 2, -2, 0])));
      motivo.push(graus[p]);
    }
  }
  usados.add(motivo.join());
  return motivo.map((g) => graus.indexOf(g));
}

async function repete(J) {
  const graus = J.nivel.graus || TODOS;
  const notas = graus.map((g) => ESCALA[g]);
  const tamanhos = J.nivel.tamanhos || [3, 3, 3, 3];
  const total = tamanhos.length;
  let erros = 0;
  let estado = null; // { seq, pos, errosAqui, ocupado, resolver, pararDica }
  const coresVisiveis = J.faixa < 2;

  const x = criarXilofone({ notas, sinte: J.sinte, depois: J.depois, aoTocar: (i, info) => entrada(i, info) });
  J.area.append(x.el);
  x.bloquear(true);
  J.botaoOuvir(() => { if (estado && !estado.ocupado) { estado.pos = 0; demonstrar(); } });
  J.instrucao(F.repete);
  J.ctx.progresso(0, total);
  await J.falar(F.repete);

  const cores = (seq) => (coresVisiveis ? seq.map((i) => corDaNota(notas[i])) : null);

  async function demonstrar() {
    const e = estado;
    e.ocupado = true;
    e.pararDica?.(); e.pararDica = null;
    x.bloquear(true); x.proxima(-1); J.certa();
    J.vez('ouvir');
    J.pontos(e.seq.length, 0, cores(e.seq));
    await J.aguardar(J.tempo(450));
    if (estado !== e) return;
    J.cantando(true);
    const passo = J.tempo(560) / 1000;
    e.seq.forEach((i, k) => x.tocarNota(i, { quando: k * passo, dur: 0.42 }));
    await J.aguardar(e.seq.length * passo * 1000 + 300);
    J.cantando(false);
    if (estado !== e) return;
    e.ocupado = false;
    x.bloquear(false);
    J.vez('vez');
    marcarAlvo();
  }

  function marcarAlvo() {
    const e = estado;
    const alvo = x.barras[e.seq[e.pos]];
    J.certa(alvo);
    if (e.errosAqui >= 2) { e.pararDica?.(); e.pararDica = J.fx.pulsar(alvo); }
  }

  function entrada(i, info) {
    const e = estado;
    if (!e || e.ocupado || info.gliss) return;
    if (i === e.seq[e.pos]) {
      e.pos++;
      J.pontos(e.seq.length, e.pos, cores(e.seq));
      if (e.pos >= e.seq.length) {
        e.ocupado = true;
        e.pararDica?.();
        x.bloquear(true);
        J.certa();
        festejar(J, J.status.querySelector('.mus-pontos'));
        J.guia.dizer(umaDe(F.musico, J.rng));
        J.depois(1100, async () => { await J.ctx.voz.terminar(); if (J.vivo) e.resolver(); });
      } else marcarAlvo();
    } else {
      e.errosAqui++;
      erros++;
      e.ocupado = true;
      e.pararDica?.(); e.pararDica = null;
      J.fx.balancar(x.barras[i]);
      x.bloquear(true);
      J.certa();
      (async () => {
        await J.aguardar(400);
        await J.falar(F.deNovo, 2600);
        if (estado === e) { e.pos = 0; demonstrar(); }
      })();
    }
  }

  const usados = new Set();
  for (let k = 0; k < total; k++) {
    const seq = gerarSequencia(tamanhos[k], graus, J.rng, usados);
    await new Promise((resolver) => {
      estado = { seq, pos: 0, errosAqui: 0, ocupado: true, resolver, pararDica: null };
      demonstrar();
    });
    J.ctx.progresso(k + 1, total);
  }
  arpejoFinal(J, x);
  J.concluir(J.estrelasPor(erros, [2, 5]), { erros });
}

// ===================================================================================
// Toca a canção (guiada nota a nota)
// ===================================================================================
async function cancao(J) {
  const c = prepararCancao(J.nivel.cancao, { frases: J.nivel.frases });
  const total = c.notas.length;
  let pos = 0;
  let erros = 0;
  let seguidos = 0;
  let pararDica = null;
  let ocupado = true;
  let terminou = false;
  let fim = null;

  const x = criarXilofone({ notas: c.barras, sinte: J.sinte, depois: J.depois, aoTocar: (i, info) => entrada(i, info) });
  const alvos = c.notas.map((n) => x.indiceDe(n.midi));
  const titulo = el('div.mus-titulo', el('span.mus-titulo-fig', imagemArte(c.figura)), el('span.mus-titulo-txt', c.titulo));
  const partitura = el('div.mus-partitura');
  J.area.append(el('div.mus-cabeca', titulo, partitura), x.el);
  x.bloquear(true);

  const pronto = J.botaoPronto(() => terminar());
  J.botaoOuvir(() => { if (!ocupado) ouvirFrase(); });

  function desenharFrase(f, atual) {
    if (partitura.dataset.frase !== String(f)) {
      partitura.dataset.frase = String(f);
      partitura.innerHTML = '';
      c.notas.forEach((n, k) => {
        if (n.frase !== f) return;
        const b = el('i.mus-pnota', { dados: { k: String(k) }, estilo: { '--cor': corDaNota(n.midi), '--d': String(Math.min(2, n.dur)) } });
        partitura.append(b);
      });
    }
    partitura.querySelectorAll('.mus-pnota').forEach((b) => {
      const k = Number(b.dataset.k);
      b.classList.toggle('feita', k < atual);
      b.classList.toggle('atual', k === atual);
    });
  }

  function marcar() {
    x.proxima(alvos[pos]);
    J.certa(x.barras[alvos[pos]]);
    desenharFrase(c.notas[pos].frase, pos);
  }

  /** toca um trecho da canção (índices de..até) com o ritmo dela; o visual acompanha */
  async function tocarTrecho(de, ate) {
    const passo = J.tempo(60000 / c.bpm) / 1000;
    let t = 0;
    for (let k = de; k < ate; k++) {
      const n = c.notas[k];
      const d = n.dur * passo;
      x.tocarNota(alvos[k], { quando: t, dur: Math.max(0.25, d * 0.95) });
      const kk = k;
      J.depois(t * 1000, () => desenharFrase(c.notas[kk].frase, kk));
      t += d;
    }
    J.cantando(true);
    await J.aguardar(t * 1000 + 250);
    J.cantando(false);
  }

  async function ouvirFrase() {
    ocupado = true;
    x.bloquear(true); x.proxima(-1); J.certa();
    pararDica?.(); pararDica = null;
    const f = c.notas[pos].frase;
    const de = c.notas.findIndex((n) => n.frase === f);
    let ate = de; while (ate < total && c.notas[ate].frase === f) ate++;
    J.vez('ouvir');
    await tocarTrecho(de, ate);
    if (terminou) return;
    ocupado = false;
    x.bloquear(false);
    J.vez('vez');
    marcar();
  }

  function entrada(i, info) {
    if (ocupado || terminou || info.gliss) return;
    if (i === alvos[pos]) {
      seguidos = 0;
      pararDica?.(); pararDica = null;
      const fraseAntes = c.notas[pos].frase;
      pos++;
      J.ctx.progresso(pos, total);
      if (pos >= total) { x.proxima(-1); fim?.(); return; }
      if (c.notas[pos].frase !== fraseAntes) {
        J.fx.estrelas(partitura, { quantidade: 4 });
        J.maestro.comemorar();
      }
      marcar();
    } else {
      // errar não pune: a barra errada balança; no 2º erro seguido a certa pulsa
      erros++;
      seguidos++;
      J.fx.balancar(x.barras[i]);
      if (seguidos === 2) {
        J.guia.dizer(F.dicaBarra);
        pararDica?.();
        pararDica = J.fx.pulsar(x.barras[alvos[pos]]);
      }
    }
  }

  function terminar() {
    if (terminou) return;
    terminou = true;
    J.area.removeEventListener('pointerdown', pular, true);
    J.concluir(J.estrelasPor(erros, [4, 10]), { erros });
  }

  /** recompensa: a canção inteira com um baixinho de acompanhamento (dó, fá ou sol, conforme a melodia) */
  async function tocarRecompensa() {
    const passo = J.tempo(60000 / c.bpm) / 1000;
    const BAIXO = { 0: 48, 4: 48, 7: 48, 5: 53, 9: 53, 2: 43, 11: 43 }; // classe da nota -> dó3, fá3, sol2
    let t = 0;
    let proximoBaixo = 0;
    for (let k = 0; k < total; k++) {
      const n = c.notas[k];
      if (t >= proximoBaixo - 1e-6) {
        const b = BAIXO[n.midi % 12] ?? 48;
        J.sinte.tocar('piano', b, { quando: t, dur: Math.min(1.2, passo * 1.8), vol: 0.45 });
        proximoBaixo = t + 2 * passo; // um baixo a cada dois tempos (no tempo forte)
      }
      t += n.dur * passo;
    }
    await tocarTrecho(0, total);
  }
  /** um toque na área durante a recompensa pula o final */
  function pular(ev) {
    if (ev.button > 0 || terminou) return;
    ev.preventDefault();
    ev.stopPropagation();
    J.sinte.parar();
    terminar();
  }

  J.instrucao(F.cancao);
  J.ctx.progresso(0, total);
  desenharFrase(0, -1);
  J.vez('ouvir');
  await J.falar(`${F.vamosTocar} ${c.titulo}!`, 3500);
  await J.falar(F.primeiroOuve, 2500);
  let ateFrase = 0; while (ateFrase < total && c.notas[ateFrase].frase === 0) ateFrase++;
  await tocarTrecho(0, ateFrase);
  desenharFrase(0, 0);
  await J.falar(F.cancao, 3000);
  ocupado = false;
  x.bloquear(false);
  J.vez('vez');
  marcar();
  await new Promise((r) => { fim = r; });

  // final: a criança ouve a canção inteira que acabou de tocar
  ocupado = true;
  x.bloquear(true);
  J.certa();
  festejar(J, partitura);
  J.fx.confete();
  J.vez('ouvir');
  await J.falar(F.cancaoFim, 3200);
  if (terminou) return;
  pronto.mostrar();
  J.certa(pronto.el);
  J.area.addEventListener('pointerdown', pular, true);
  await tocarRecompensa();
  if (terminou) return;
  await J.aguardar(400);
  terminar();
}

// ===================================================================================
// Repete o ritmo (bateria dos bichos)
// ===================================================================================
const RITMOS = {
  3: { letras: ['AAB', 'ABA', 'ABB'], duracoes: [[1, 1, 2], [0.5, 0.5, 1], [1, 1, 1]] },
  4: { letras: ['AABB', 'ABAB', 'AAAB', 'ABBA', 'AABA', 'ABCA'], duracoes: [[1, 1, 1, 1], [0.5, 0.5, 1, 1], [1, 0.5, 0.5, 1]] },
  5: { letras: ['AABAB', 'AAABB', 'ABAAB', 'AABBA', 'ABCAB', 'AABCC'], duracoes: [[0.5, 0.5, 1, 1, 1], [1, 1, 0.5, 0.5, 1], [1, 0.5, 0.5, 1, 1]] },
  6: { letras: ['AABAAB', 'ABABAB', 'AABBCC', 'ABCABC', 'AABAAC', 'ABCCBA'], duracoes: [[0.5, 0.5, 1, 0.5, 0.5, 1], [1, 1, 0.5, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5, 1, 1]] },
};

export function gerarRitmo(n, pads, rng, usados = new Set()) {
  const r = RITMOS[n] || RITMOS[4];
  const letrasOk = r.letras.filter((l) => new Set(l).size <= pads.length);
  let modelo = rng.escolher(letrasOk.length ? letrasOk : ['A'.repeat(n)]);
  const escolhidos = rng.embaralhar([...pads]);
  let padrao = [...modelo].map((ch) => escolhidos[ch.charCodeAt(0) - 65]);
  if (usados.has(padrao.join())) {
    modelo = rng.escolher(letrasOk.length ? letrasOk : ['A'.repeat(n)]);
    const outros = rng.embaralhar([...pads]);
    padrao = [...modelo].map((ch) => outros[ch.charCodeAt(0) - 65]);
  }
  usados.add(padrao.join());
  const dur = rng.escolher(r.duracoes);
  return padrao.map((pad, i) => ({ pad, dur: dur[i] ?? 1 }));
}

async function ritmo(J) {
  const pads = J.nivel.pads || ['tambor', 'caixa'];
  const tamanhos = J.nivel.tamanhos || [3, 3, 4, 4];
  const total = tamanhos.length;
  let erros = 0;
  let estado = null;

  // faixa 0: só a ordem conta. Faixas 1 e 2: o tempo também, com janela larga (±35% do intervalo,
  // no mínimo 150 ms). Com ?debug&rapido (roteiro automático) só a ordem.
  const TOLERANCIA = J.faixa === 0 || J.rapido ? null : 0.35;
  const PASSO_MS = J.tempo(520);
  const P = criarPads({ pads, sinte: J.sinte, depois: J.depois, aoTocar: (nome) => entrada(nome) });
  const pauta = el('div.mus-pauta');
  const tempoEl = el('div.mus-tempo', { 'aria-hidden': 'true' });
  J.area.append(pauta, tempoEl, P.el);
  P.bloquear(true);
  J.botaoOuvir(() => { if (estado && !estado.ocupado) { estado.pos = 0; demonstrar(); } });
  J.instrucao(F.ritmo);
  J.ctx.progresso(0, total);

  function desenharPauta(e) {
    pauta.innerHTML = '';
    e.padrao.forEach((b, k) => {
      const s = el('span.mus-slot', { dados: { k: String(k) }, estilo: { '--cor': PADS[b.pad].cor, '--d': String(b.dur) } },
        el('span.mus-slot-icone', { html: DESENHO[b.pad] }));
      pauta.append(s);
    });
    // bolinhas do tempo: uma por tempo; acendem no compasso (na demonstração e depois do 1º toque)
    tempoEl.innerHTML = '';
    const tempos = Math.max(1, Math.ceil(e.padrao.reduce((s, b) => s + b.dur, 0) - 1e-6));
    for (let i = 0; i < tempos; i++) tempoEl.append(el('i'));
    atualizarPauta(e, -1);
  }
  /** acende as bolinhas do tempo, uma a cada tempo, a partir de agora */
  function acenderTempo(e) {
    const id = (e.metro = (e.metro || 0) + 1);
    [...tempoEl.children].forEach((d, k) => {
      d.classList.remove('aceso');
      J.depois(k * PASSO_MS, () => {
        if (estado !== e || e.metro !== id) return;
        d.classList.remove('aceso'); void d.offsetWidth; d.classList.add('aceso');
      });
    });
  }
  function apagarTempo(e) { if (e) e.metro = (e.metro || 0) + 1; [...tempoEl.children].forEach((d) => d.classList.remove('aceso')); }
  function atualizarPauta(e, tocando) {
    [...pauta.children].forEach((s, k) => {
      s.classList.toggle('feito', k < e.pos && !e.ocupado);
      s.classList.toggle('atual', !e.ocupado && k === e.pos);
      s.classList.toggle('tocando', k === tocando);
    });
  }

  async function demonstrar() {
    const e = estado;
    e.ocupado = true;
    e.pararDica?.(); e.pararDica = null;
    P.bloquear(true); J.certa();
    J.vez('ouvir');
    apagarTempo(e);
    e.ultimoToque = null;
    atualizarPauta(e, -1);
    await J.aguardar(J.tempo(450));
    if (estado !== e) return;
    const passo = PASSO_MS / 1000;
    let t = 0;
    J.cantando(true);
    acenderTempo(e);
    e.padrao.forEach((b, k) => {
      P.tocarPad(b.pad, { quando: t });
      J.depois(t * 1000, () => { if (estado === e) atualizarPauta(e, k); });
      t += b.dur * passo;
    });
    await J.aguardar(t * 1000 + 350);
    J.cantando(false);
    if (estado !== e) return;
    e.ocupado = false;
    P.bloquear(false);
    J.vez('vez');
    atualizarPauta(e, -1);
    marcarAlvo();
  }
  function marcarAlvo() {
    const e = estado;
    const alvo = P.botaoDe(e.padrao[e.pos].pad);
    J.certa(alvo);
    if (e.errosAqui >= 2) { e.pararDica?.(); e.pararDica = J.fx.pulsar(alvo); }
  }
  /** o toque veio no tempo? (compara o intervalo desde o toque anterior com o esperado) */
  function noTempo(e) {
    const agora = performance.now();
    const anterior = e.ultimoToque;
    e.ultimoToque = agora;
    if (TOLERANCIA == null || e.pos === 0 || anterior == null) return true;
    const esperado = e.padrao[e.pos - 1].dur * PASSO_MS;
    return Math.abs(agora - anterior - esperado) <= Math.max(TOLERANCIA * esperado, 150);
  }

  function entrada(nome) {
    const e = estado;
    if (!e || e.ocupado) return;
    if (nome === e.padrao[e.pos].pad && !noTempo(e)) {
      // instrumento certo, fora do tempo: não pune; mostra de novo com as bolinhas do tempo
      erros += 0.5;
      e.errosAqui++;
      e.ocupado = true;
      e.pararDica?.(); e.pararDica = null;
      J.fx.balancar(tempoEl);
      P.bloquear(true);
      J.certa();
      apagarTempo(e);
      (async () => {
        await J.aguardar(350);
        await J.falar(F.ritmoTempo, 2600);
        if (estado === e) { e.pos = 0; demonstrar(); }
      })();
      return;
    }
    if (nome === e.padrao[e.pos].pad) {
      if (e.pos === 0) acenderTempo(e); // a partir do 1º toque as bolinhas marcam o tempo
      e.pos++;
      e.pararDica?.(); e.pararDica = null;
      atualizarPauta(e, -1);
      if (e.pos >= e.padrao.length) {
        e.ocupado = true;
        P.bloquear(true);
        J.certa();
        atualizarPauta(e, -1);
        pauta.querySelectorAll('.mus-slot').forEach((s) => s.classList.add('feito'));
        festejar(J, pauta);
        J.guia.dizer(umaDe(F.musico, J.rng));
        J.depois(1100, async () => { await J.ctx.voz.terminar(); if (J.vivo) e.resolver(); });
      } else marcarAlvo();
    } else {
      e.errosAqui++;
      erros++;
      e.ocupado = true;
      e.pararDica?.(); e.pararDica = null;
      J.fx.balancar(P.botaoDe(nome));
      apagarTempo(e);
      P.bloquear(true);
      J.certa();
      (async () => {
        await J.aguardar(400);
        await J.falar(F.deNovo, 2600);
        if (estado === e) { e.pos = 0; demonstrar(); }
      })();
    }
  }

  await J.falar(F.ritmo);
  const usados = new Set();
  for (let k = 0; k < total; k++) {
    const padrao = gerarRitmo(tamanhos[k], pads, J.rng, usados);
    await new Promise((resolver) => {
      estado = { padrao, pos: 0, errosAqui: 0, ocupado: true, resolver, pararDica: null };
      desenharPauta(estado);
      demonstrar();
    });
    J.ctx.progresso(k + 1, total);
  }
  J.concluir(J.estrelasPor(erros, [2, 5]), { erros });
}

// ===================================================================================
// Desafios de escolha (grave/agudo, qual instrumento, quantas batidas): base comum
// ===================================================================================
/**
 * Roda `total` desafios de escolha. `gerar(k)` devolve { fala, montar(cena, opcoes) -> { certa, ouvir() },
 * aoAcertar?() }. Erro: balança, som suave, "quase"; no 2º erro a certa pulsa.
 */
async function rodadaDeEscolha(J, { total, gerar }) {
  let erros = 0;
  const cena = el('div.mus-cena');
  const opcoes = el('div.mus-opcoes');
  J.area.append(cena, opcoes);
  let atual = null;
  // "ouvir de novo": sempre à mão; se o som já está tocando, só dá um pulinho (não empilha)
  const ouvirBt = J.botaoOuvir(() => {
    if (!atual || atual.feito) return;
    if (atual.ocupado) { J.fx.pular(ouvirBt); return; }
    tocarDesafio(atual);
  });
  J.ctx.progresso(0, total);
  let ultimaCurta = null;

  async function tocarDesafio(a) {
    a.ocupado = true;
    J.ctx.voz.parar(); // o som nunca toca por cima da fala: a fala (curta) é que cede
    opcoes.classList.add('esperando');
    J.vez('ouvir');
    J.cantando(true);
    await a.ouvir();
    J.cantando(false);
    if (atual !== a || a.feito) return;
    a.ocupado = false;
    opcoes.classList.remove('esperando');
    J.vez('vez');
  }

  /** toque numa opção antes de o som acabar: retorno leve ("espera, ouve primeiro") */
  function naoAinda(b) {
    b.classList.remove('mus-calma'); void b.offsetWidth; b.classList.add('mus-calma');
    J.depois(420, () => b.classList.remove('mus-calma'));
    const selo = J.status.querySelector('.mus-selo-vez');
    if (selo) {
      selo.classList.remove('mus-cutuca'); void selo.offsetWidth; selo.classList.add('mus-cutuca');
      J.depois(460, () => selo.classList.remove('mus-cutuca'));
    }
  }

  for (let k = 0; k < total; k++) {
    if (k > 0) {
      J.raiz.classList.add('trocando');
      await J.aguardar(180);
      J.raiz.classList.remove('trocando');
    }
    cena.innerHTML = '';
    opcoes.innerHTML = '';
    const d = gerar(k);
    const a = { d, ocupado: true, errosAqui: 0, pararDica: null };
    atual = a;
    const montado = d.montar(cena, opcoes);
    a.ouvir = montado.ouvir;
    opcoes.dataset.n = String(montado.botoes.length);
    opcoes.classList.add('esperando');
    montado.botoes.forEach((b, i) => {
      b.dataset.alvo = 'opcao';
      J.fx.entrar(b, 60 + i * 60);
    });
    J.certa(montado.certa);
    J.instrucao(d.fala);
    await new Promise((resolver) => {
      montado.botoes.forEach((b) => {
        b.addEventListener('pointerdown', (ev) => {
          if (ev.button > 0) return;
          ev.preventDefault();
          J.sinte.destravar();
          if (atual !== a || b.classList.contains('errada') || a.feito) return;
          if (a.ocupado) { naoAinda(b); return; }
          if (b === montado.certa) {
            a.feito = true;
            a.ocupado = true;
            a.pararDica?.();
            b.classList.add('certa');
            festejar(J, b);
            J.ctx.progresso(k + 1, total);
            (async () => {
              // retorno curto: o som de recompensa (se houver) e uma palavrinha; não espera a fala inteira
              await d.aoAcertar?.();
              J.ctx.voz.parar();
              const fala = J.guia.dizer(d.falaCerta || umaDe(F.acertoCurto, J.rng));
              if (J.ctx.voz.ligada) await J.ctx.voz.terminar(); // o som do próximo desafio não corta a palavrinha
              else await Promise.race([fala, J.aguardar(k === total - 1 ? 1600 : 800)]);
              if (!J.vivo) return;
              resolver();
            })();
          } else {
            a.errosAqui++;
            erros++;
            b.classList.add('errada');
            J.fx.balancar(b);
            J.som.tocar('erro');
            J.ctx.voz.parar();
            if (a.errosAqui >= 2) { a.pararDica = J.fx.pulsar(montado.certa); J.guia.dizer(FALAS.dica); }
            else J.guia.dizer(umaDe(FALAS.quase, J.rng));
          }
        });
      });
      (async () => {
        // instrução completa só no 1º desafio. Nos seguintes o som toca logo; se a pergunta mudou
        // (o cartão já mostra), uma palavrinha vem depois do som, com as opções já liberadas.
        if (k === 0) await J.falar(d.fala, 5000);
        const curta = k > 0 && d.falaCurta && d.falaCurta !== ultimaCurta ? d.falaCurta : null;
        ultimaCurta = d.falaCurta || null;
        if (atual !== a) return;
        await tocarDesafio(a);
        if (curta && atual === a && !a.feito) J.guia.dizer(curta);
      })();
    });
  }
  return erros;
}

/** cartão de alto-falante que acende quando toca */
function falante(rotulo = null, classe = '') {
  return el('div.mus-falante', { classe }, el('span.mus-falante-icone', { html: DESENHO.altoFalante }), rotulo ? el('span.mus-falante-rotulo', rotulo) : null);
}
function acenderFalante(J, f, ms) {
  f.classList.add('tocando');
  J.depois(ms, () => f.classList.remove('tocando'));
}
function cartaoFigura(conteudo, rotulo, classe = '') {
  return el('button.opcao.mus-opcao', { type: 'button', classe, 'aria-label': rotulo },
    el('span.mus-opcao-fig', conteudo), el('span.mus-opcao-rotulo', rotulo));
}

// ===================================================================================
// Grave ou agudo? (um som: elefante ou passarinho · dois sons: qual é mais… · sobe ou desce?)
// ===================================================================================
async function altura(J) {
  const { nivel, rng } = J;
  const tipo = nivel.tipo || 'bicho';
  const total = nivel.desafios || 5;
  let ultimo = null;
  let repetidos = 0;
  const sortearLado = (a, b) => {
    let v = rng.chance(0.5) ? a : b;
    if (v === ultimo && repetidos >= 1) v = v === a ? b : a;
    repetidos = v === ultimo ? repetidos + 1 : 0;
    ultimo = v;
    return v;
  };

  const gerar = {
    bicho() {
      const alvo = sortearLado('grave', 'agudo');
      const midi = alvo === 'grave' ? rng.int(43, 50) : rng.int(79, 86);
      return {
        fala: F.graveAgudo,
        falaCerta: alvo === 'grave' ? F.graveCurto : F.agudoCurto,
        aoAcertar: async () => { J.sinte.tocar(alvo === 'grave' ? 'elefante' : 'passarinho', 0); await J.aguardar(J.tempo(450)); },
        montar(cena, opcoes) {
          const f = falante();
          cena.append(f);
          const ele = cartaoFigura(imagemArte('elefante'), 'grave', 'mus-grave');
          const pas = cartaoFigura(imagemArte('passarinho'), 'agudo', 'mus-agudo');
          opcoes.append(ele, pas);
          return {
            botoes: [ele, pas], certa: alvo === 'grave' ? ele : pas,
            async ouvir() {
              const passo = J.tempo(520) / 1000;
              [0, 1].forEach((k) => {
                J.sinte.tocar('piano', midi, { quando: k * passo, dur: 0.45 });
                J.depois(k * passo * 1000, () => acenderFalante(J, f, 420));
              });
              await J.aguardar(J.tempo(520 + 450));
            },
          };
        },
      };
    },

    dois() {
      const [imin, imax] = nivel.intervalo || [7, 12];
      const int = rng.int(imin, imax);
      const base = rng.int(55, 79 - int);
      const sobe = sortearLado(true, false);
      const sons = sobe ? [base, base + int] : [base + int, base];
      const pergunta = nivel.pergunta === 'misto' ? rng.escolher(['agudo', 'grave']) : 'agudo';
      const certo = pergunta === 'agudo' ? (sobe ? 1 : 0) : (sobe ? 0 : 1);
      return {
        fala: pergunta === 'agudo' ? F.maisAgudo : F.maisGrave,
        // no misto a pergunta muda: uma palavrinha só quando ela troca
        falaCurta: nivel.pergunta === 'misto' ? (pergunta === 'agudo' ? F.curtoAgudo : F.curtoGrave) : null,
        montar(cena, opcoes) {
          cena.append(el('div.mus-pergunta', { classe: pergunta === 'agudo' ? 'agudo' : 'grave' },
            el('span.mus-pergunta-fig', imagemArte(pergunta === 'agudo' ? 'passarinho' : 'elefante')),
            el('span.mus-pergunta-txt', pergunta === 'agudo' ? 'mais agudo?' : 'mais grave?')));
          const cartoes = [0, 1].map((k) => {
            const b = el('button.opcao.mus-opcao.mus-opcao-som', { type: 'button', 'aria-label': k ? 'segundo som' : 'primeiro som' },
              el('span.mus-opcao-fig', { html: DESENHO.altoFalante }), el('span.mus-opcao-num', String(k + 1)));
            opcoes.append(b);
            return b;
          });
          return {
            botoes: cartoes, certa: cartoes[certo],
            async ouvir() {
              const passo = J.tempo(750) / 1000;
              sons.forEach((m, k) => {
                J.sinte.tocar('piano', m, { quando: k * passo, dur: 0.55 });
                J.depois(k * passo * 1000, () => acenderFalante(J, cartoes[k], 600));
              });
              await J.aguardar(J.tempo(750 + 550));
            },
          };
        },
      };
    },

    direcao() {
      const [nmin, nmax] = nivel.notas || [3, 4];
      const n = rng.int(nmin, nmax);
      const dir = sortearLado('sobe', 'desce');
      const saltos = rng.chance(0.5) ? 1 : 2; // escadinha ou arpejo
      const inicio = rng.int(0, Math.max(0, 7 - (n - 1) * saltos));
      let graus = Array.from({ length: n }, (_, i) => Math.min(7, inicio + i * saltos));
      if (dir === 'desce') graus = graus.reverse();
      const sons = graus.map((g) => ESCALA[g]);
      return {
        fala: F.sobeDesce,
        falaCerta: dir === 'sobe' ? F.subiu : F.desceu,
        montar(cena, opcoes) {
          const f = falante();
          const trilha = el('div.mus-trilha-sons');
          sons.forEach(() => trilha.append(el('i')));
          cena.append(f, trilha);
          const sobeB = cartaoFigura(el('span', { html: DESENHO.sobe }), 'sobe');
          const desceB = cartaoFigura(el('span', { html: DESENHO.desce }), 'desce');
          opcoes.append(sobeB, desceB);
          return {
            botoes: [sobeB, desceB], certa: dir === 'sobe' ? sobeB : desceB,
            async ouvir() {
              const passo = J.tempo(380) / 1000;
              [...trilha.children].forEach((b) => b.classList.remove('aceso'));
              sons.forEach((m, k) => {
                J.sinte.tocar('xilofone', m, { quando: k * passo, dur: 0.4 });
                J.depois(k * passo * 1000, () => { acenderFalante(J, f, 340); trilha.children[k]?.classList.add('aceso'); });
              });
              await J.aguardar((sons.length - 1) * passo * 1000 + J.tempo(450));
            },
          };
        },
      };
    },
  };

  const erros = await rodadaDeEscolha(J, { total, gerar: () => (gerar[tipo] || gerar.bicho)() });
  J.concluir(J.estrelasPor(erros, [1, 3]), { erros });
}

// ===================================================================================
// Qual instrumento?
// ===================================================================================
async function instrumento(J) {
  const { rng } = J;
  const timbres = J.nivel.timbres || ['tambor', 'sino', 'flauta'];
  const nOpcoes = Math.min(J.nivel.opcoes || 3, timbres.length);
  const total = J.nivel.desafios || 5;
  let ultimo = null;
  let ultimoGrupo = '';

  /** toca a "assinatura" do instrumento; devolve em quantos segundos as opções podem ser liberadas
   *  (o fim do último ataque + um respiro; o sino pode continuar soando depois disso) */
  function tocarInstrumento(t, passoBase) {
    const passo = passoBase / 1000;
    if (t === 'tambor' || t === 'chocalho') { [0, 1, 2].forEach((k) => J.sinte.tocar(t, 0, { quando: k * passo * 0.7 })); return passo * 0.7 * 2 + J.tempo(350) / 1000; }
    if (t === 'sino') { [0, 1].forEach((k) => J.sinte.tocar('sino', 0, { quando: k * passo * 1.2 })); return passo * 1.2 + J.tempo(450) / 1000; }
    const timbre = t === 'piano' ? 'piano' : 'flauta';
    [67, 64, 72].forEach((m, k) => J.sinte.tocar(timbre, m, { quando: k * passo, dur: passo * 0.9 }));
    return passo * 2 + J.tempo(450) / 1000;
  }

  const erros = await rodadaDeEscolha(J, {
    total,
    gerar: () => {
      let alvo = rng.escolher(timbres);
      if (alvo === ultimo) alvo = rng.escolher(timbres.filter((t) => t !== ultimo));
      ultimo = alvo;
      // as opções variam de um desafio para o outro (com 4+ timbres, nunca o mesmo trio seguido)
      let lista;
      for (let tent = 0; tent < 6; tent++) {
        lista = [alvo, ...rng.amostra(timbres.filter((t) => t !== alvo), nOpcoes - 1)];
        if (timbres.length <= nOpcoes || [...lista].sort().join() !== ultimoGrupo) break;
      }
      ultimoGrupo = [...lista].sort().join();
      lista = rng.embaralhar(lista);
      return {
        fala: F.instrumento,
        falaCerta: F.eh[alvo],
        montar(cena, opcoes) {
          const f = falante(null, 'grande');
          cena.append(f);
          const botoes = lista.map((t) => {
            const b = cartaoFigura(el('span', { html: DESENHO[t] }), NOME_INSTRUMENTO[t]);
            opcoes.append(b);
            return b;
          });
          return {
            botoes, certa: botoes[lista.indexOf(alvo)],
            async ouvir() {
              const s = tocarInstrumento(alvo, J.tempo(400));
              acenderFalante(J, f, s * 1000);
              await J.aguardar(s * 1000);
            },
          };
        },
      };
    },
  });
  J.concluir(J.estrelasPor(erros, [1, 3]), { erros });
}

// ===================================================================================
// Quantas batidas? (liga com os números)
// ===================================================================================
async function batidas(J) {
  const { rng, nivel } = J;
  const min = nivel.min || 1;
  const max = nivel.max || 3;
  const nOpcoes = Math.min(nivel.opcoes || 3, max);
  const total = nivel.desafios || 5;
  let ultimo = null;

  const erros = await rodadaDeEscolha(J, {
    total,
    gerar: () => {
      let n = rng.int(min, max);
      if (n === ultimo && max > min) n = n === max ? n - 1 : n + 1;
      ultimo = n;
      const cand = rng.embaralhar([n - 1, n + 1, n - 2, n + 2, n + 3].filter((v) => v >= 1 && v <= Math.max(max, nOpcoes) && v !== n));
      const lista = [n, ...cand.slice(0, nOpcoes - 1)].sort((a, b) => a - b);
      return {
        fala: F.batidas,
        montar(cena, opcoes) {
          const tambor = el('div.mus-tambor-grande', { html: DESENHO.tambor });
          const contador = el('div.mus-ondas');
          cena.append(el('div.mus-tambor-caixa', tambor, contador));
          const botoes = lista.map((v) => {
            const b = el('button.opcao.opcao-numero.mus-numero', { type: 'button', 'aria-label': String(v) }, el('span.opcao-valor', String(v)));
            if (J.faixa === 0) {
              const pts = el('span.opcao-pontos');
              for (let i = 0; i < v; i++) pts.append(el('i'));
              b.append(pts);
            }
            opcoes.append(b);
            return b;
          });
          return {
            botoes, certa: botoes[lista.indexOf(n)],
            async ouvir() {
              const passo = J.tempo(520) / 1000;
              for (let k = 0; k < n; k++) {
                J.sinte.tocar('tambor', 0, { quando: k * passo });
                J.depois(k * passo * 1000, () => {
                  tambor.classList.remove('bate'); void tambor.offsetWidth; tambor.classList.add('bate');
                  const o = el('i.mus-onda'); contador.append(o); J.depois(700, () => o.remove());
                });
              }
              await J.aguardar((n - 1) * passo * 1000 + J.tempo(450));
            },
          };
        },
      };
    },
  });
  J.concluir(J.estrelasPor(erros, [1, 3]), { erros });
}

// ===================================================================================
// Compositor: grade 8 passos × 5 notas (pentatônica: tudo soa bem)
// ===================================================================================
const PENTA = [60, 62, 64, 67, 69];
const MELODIA_TESTE = [0, 2, 4, 2, 3, 1, 4, 0]; // só para o ?debug marcar bolinhas

async function compositor(J) {
  const { ctx } = J;
  const PASSOS = J.nivel.passos || 8;
  const MIN_NOTAS = J.nivel.minNotas || 3;
  // a composição fica salva a cada mudança (cada tamanho de grade tem a sua)
  const CHAVE = PASSOS === 8 ? 'composicao' : `composicao-${PASSOS}`;
  const salvo = ctx.ler?.(CHAVE);
  const grade = Array.from({ length: PASSOS }, (_, p) => PENTA.map((_, n) => !!salvo?.[p]?.[n]));
  let timbre = ctx.ler?.('timbre') || 'xilofone';
  let tocando = false;
  let passoAtual = 0;
  let terminou = false;
  let jaTocou = false;
  let pararPulsoPlay = null;
  let avisarPronto = false; // liga depois do primeiro desenho (a música restaurada não precisa do aviso)

  const gradeEl = el('div.mus-grade', { dados: { passos: String(PASSOS) }, estilo: { '--passos': String(PASSOS) } });
  const rolavel = () => gradeEl.scrollHeight > gradeEl.clientHeight + 2 || gradeEl.scrollWidth > gradeEl.clientWidth + 2;
  /** dica de que há mais grade: a borda que continua fica esmaecida */
  const marcarRolagem = () => {
    gradeEl.classList.toggle('mais-abaixo', gradeEl.scrollTop + gradeEl.clientHeight < gradeEl.scrollHeight - 4);
    gradeEl.classList.toggle('mais-acima', gradeEl.scrollTop > 4);
    gradeEl.classList.toggle('mais-direita', gradeEl.scrollLeft + gradeEl.clientWidth < gradeEl.scrollWidth - 4);
    gradeEl.classList.toggle('mais-esquerda', gradeEl.scrollLeft > 4);
  };
  gradeEl.addEventListener('scroll', marcarRolagem, { passive: true });
  window.addEventListener('resize', marcarRolagem);
  J.limpar(() => window.removeEventListener('resize', marcarRolagem));
  J.depois(60, marcarRolagem);
  const celulas = [];
  for (let p = 0; p < PASSOS; p++) {
    celulas[p] = [];
    for (let n = 0; n < PENTA.length; n++) {
      const c = el('button.mus-celula', {
        type: 'button', 'aria-label': `passo ${p + 1}, nota ${n + 1}`,
        dados: { passo: String(p), nota: String(n), alvo: 'celula' },
        estilo: { '--cor': corDaNota(PENTA[n]), '--p': String(p + 1), '--n': String(n + 1), '--ninv': String(PENTA.length - n) },
      });
      // grade sem rolagem: responde já no pointerdown; com rolagem, só no soltar sem arrastar
      // (para o dedo que rola a grade não ligar bolinhas sem querer)
      let inicio = null;
      c.addEventListener('pointerdown', (ev) => {
        if (ev.button > 0 || terminou) return;
        J.sinte.destravar();
        if (!rolavel()) { ev.preventDefault(); alternar(p, n); return; }
        inicio = { x: ev.clientX, y: ev.clientY, id: ev.pointerId };
        c.classList.add('apertada');
      });
      c.addEventListener('pointerup', (ev) => {
        c.classList.remove('apertada');
        if (!inicio || ev.pointerId !== inicio.id || terminou) { inicio = null; return; }
        const dx = ev.clientX - inicio.x, dy = ev.clientY - inicio.y;
        inicio = null;
        if (dx * dx + dy * dy < 14 * 14) alternar(p, n);
      });
      c.addEventListener('pointercancel', () => { inicio = null; c.classList.remove('apertada'); });
      celulas[p][n] = c;
      gradeEl.append(c);
    }
  }
  const timbres = el('div.mus-timbres');
  const OPCOES_TIMBRE = ['xilofone', 'piano', 'sininho', 'flauta'];
  const botoesTimbre = OPCOES_TIMBRE.map((t) => {
    const b = el('button.mus-timbre', { type: 'button', 'aria-label': NOME_INSTRUMENTO[t], dados: { timbre: t } }, el('span', { html: DESENHO[t] }));
    b.addEventListener('pointerdown', (ev) => {
      if (ev.button > 0) return;
      ev.preventDefault();
      J.sinte.destravar();
      timbre = t;
      ctx.salvar?.('timbre', t);
      atualizarTimbres();
      J.fx.pular(b);
      J.sinte.tocar(t, 67, { dur: 0.4 });
    });
    timbres.append(b);
    return b;
  });
  const atualizarTimbres = () => botoesTimbre.forEach((b) => b.classList.toggle('ativo', b.dataset.timbre === timbre));
  atualizarTimbres();
  J.area.append(gradeEl, timbres);

  const play = J.botaoOuvir(() => { if (!terminou) alternarPlay(); });
  play.classList.add('mus-play');
  play.setAttribute('aria-label', 'Tocar');

  // lixeira em dois toques (como no Desenhar): o 1º arma (balança e pede confirmação), o 2º apaga;
  // desarma sozinha em 3 s
  const limpar = el('button.botao.redondo.branco.mus-limpar', { type: 'button', 'aria-label': 'Apagar tudo', html: DESENHO.limpar });
  let lixeiraArmada = false;
  let timerLixeira = 0;
  function desarmarLixeira() {
    lixeiraArmada = false;
    clearTimeout(timerLixeira);
    limpar.classList.remove('certeza');
    limpar.setAttribute('aria-label', 'Apagar tudo');
  }
  limpar.addEventListener('pointerdown', (ev) => {
    if (ev.button > 0 || terminou) return;
    ev.preventDefault();
    J.sinte.destravar();
    if (lixeiraArmada) {
      desarmarLixeira();
      grade.forEach((col, p) => col.forEach((_, n) => { grade[p][n] = false; }));
      guardar();
      desenhar();
      J.som.tocar('sair');
      gradeEl.classList.remove('limpando'); void gradeEl.offsetWidth; gradeEl.classList.add('limpando');
      J.ctx.voz.parar();
      J.guia.dizer(F.lixeiraFeito);
      return;
    }
    if (!ligadas()) { J.fx.balancar(limpar); return; }
    lixeiraArmada = true;
    limpar.classList.add('certeza');
    limpar.setAttribute('aria-label', 'Apagar tudo? Toque de novo');
    J.fx.balancar(limpar);
    J.ctx.voz.parar();
    J.guia.dizer(F.lixeiraCerteza);
    timerLixeira = J.depois(3000, desarmarLixeira);
  });
  J.botoes.append(limpar);
  const pronto = J.botaoPronto(() => finalizar());

  const ligadas = () => grade.reduce((s, col) => s + col.filter(Boolean).length, 0);
  const guardar = () => ctx.salvar?.(CHAVE, grade);

  function desenhar() {
    grade.forEach((col, p) => col.forEach((on, n) => celulas[p][n].classList.toggle('ligada', on)));
    play.innerHTML = tocando ? DESENHO.pare : DESENHO.play;
    play.classList.toggle('tocando', tocando);
    ctx.progresso(Math.min(ligadas(), MIN_NOTAS), MIN_NOTAS);
    // com notas suficientes: o ✓ aparece (mesmo sem play) e o play pulsa até ser tocado
    const basta = ligadas() >= MIN_NOTAS;
    if (basta && !pronto.visivel() && !terminou) {
      pronto.mostrar();
      if (avisarPronto) { avisarPronto = false; J.guia.dizer(F.compositorPronto); }
    } else if (!basta && pronto.visivel()) pronto.el.classList.add('oculto');
    const pulsar = basta && !jaTocou && !tocando && !terminou;
    if (pulsar && !pararPulsoPlay) pararPulsoPlay = J.fx.pulsar(play);
    else if (!pulsar && pararPulsoPlay) { pararPulsoPlay(); pararPulsoPlay = null; }
    marcarDebug();
  }

  function marcarDebug() {
    if (!J.debug) return;
    if (terminou) { J.certa(); return; }
    if (pronto.visivel()) { J.certa(pronto.el); return; }
    for (let p = 0; p < PASSOS; p++) {
      const n = MELODIA_TESTE[p % MELODIA_TESTE.length];
      if (!grade[p][n]) { J.certa(celulas[p][n]); return; }
    }
    J.certa(tocando ? null : play);
  }

  function alternar(p, n) {
    if (terminou) return;
    desarmarLixeira();
    grade[p][n] = !grade[p][n];
    const c = celulas[p][n];
    if (grade[p][n]) {
      J.sinte.tocar(timbre, PENTA[n], { dur: 0.35 });
      c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
    }
    guardar();
    desenhar();
  }

  function alternarPlay() {
    tocando = !tocando;
    if (tocando) { jaTocou = true; passoAtual = 0; J.cantando(true); tique(); }
    else { J.cantando(false); limparCursor(); }
    desenhar();
  }
  function limparCursor() { gradeEl.querySelectorAll('.cursor').forEach((c) => c.classList.remove('cursor')); }

  /** rola a grade (se ela rolar) para o passo `p` ficar à vista */
  function mostrarPasso(p) {
    if (!rolavel()) return;
    const c = celulas[p][0];
    const vert = gradeEl.scrollHeight > gradeEl.clientHeight + 2;
    if (vert) {
      const topo = c.offsetTop, base = topo + c.offsetHeight;
      if (topo < gradeEl.scrollTop || base > gradeEl.scrollTop + gradeEl.clientHeight) {
        gradeEl.scrollTo({ top: Math.max(0, topo - 6), behavior: 'smooth' });
      }
    } else {
      const esq = c.offsetLeft, dir = esq + c.offsetWidth;
      if (esq < gradeEl.scrollLeft || dir > gradeEl.scrollLeft + gradeEl.clientWidth) {
        gradeEl.scrollTo({ left: Math.max(0, esq - 6), behavior: 'smooth' });
      }
    }
  }

  function tocarPasso(p) {
    limparCursor();
    mostrarPasso(p);
    celulas[p].forEach((c, n) => {
      c.classList.add('cursor');
      if (grade[p][n]) {
        J.sinte.tocar(timbre, PENTA[n], { dur: 0.32, vol: 0.8 });
        c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
      }
    });
  }

  function tique() {
    if (!tocando || !J.vivo) return;
    tocarPasso(passoAtual);
    passoAtual = (passoAtual + 1) % PASSOS;
    if (passoAtual === 0 && ligadas() >= MIN_NOTAS && !J.ctx.voz.falando && Math.random() < 0.5) J.maestro.comemorar();
    J.depois(J.tempo(300), tique);
  }

  /** ✓: toca a música uma vez, do começo ao fim, e conclui */
  async function finalizar() {
    if (terminou) return;
    terminou = true;
    tocando = false;
    desarmarLixeira();
    guardar();
    desenhar();
    J.certa();
    J.cantando(true);
    J.vez('ouvir');
    for (let p = 0; p < PASSOS; p++) {
      if (!J.vivo) return;
      tocarPasso(p);
      await J.aguardar(J.tempo(300));
    }
    limparCursor();
    J.cantando(false);
    J.fx.confete();
    J.guia.comemorar();
    J.maestro.comemorar();
    await J.aguardar(500);
    J.concluir(3, { notas: ligadas() });
  }

  J.limpar(() => { tocando = false; clearTimeout(timerLixeira); });
  const fala = PASSOS > 8 ? F.compositor2 : F.compositor;
  J.instrucao(fala);
  desenhar();
  avisarPronto = true;
  await J.falar(fala);
}

export const MODOS = { livre, bateria, repete, cancao, ritmo, altura, instrumento, batidas, compositor };
