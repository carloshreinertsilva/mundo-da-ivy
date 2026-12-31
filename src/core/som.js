// Efeitos sonoros (gravados em assets/sons ou sintetizados por WebAudio) e música de fundo (faixas de assets/musica/, com a
// musiquinha procedural antiga como reserva se os arquivos faltarem ou falharem).
//
// API:
//   som.tocar(nome)            -> 'certo' | 'erro' | 'toque' | 'estrela' | 'pop' | 'vitoria' | 'virar' | 'abrir'
//                                 'flor' | 'latido' | 'piu' | 'cadeado' | 'sair' | 'entrar' | 'bocejo' | 'brilho' | 'pincel' | 'agua' | 'mordida'
//                                 'abertura' (vinheta do botão "jogar")
//   som.nota(midi, dur = .3, { tipo, vol, quando })
//   som.contexto(uso)          -> 'menu' | 'jogo' | 'descanso' | 'festa' | null (silêncio); main.js chama a cada troca de tela
//   som.musica(ligar)          -> compatibilidade: true = 'menu' (se não houver contexto), false = silêncio
//   som.abaixarMusica(bool)    -> "ducking": abaixa a música enquanto alguém fala
//   som.suspenderMusica(motivo) / som.retomarMusica(motivo)
//                              -> silencia a música de fundo enquanto houver algum motivo pendente; não é
//                                 desfeito por contexto() nem pelo ducking (ex.: o jogo Música, via
//                                 ctx.musicaDeFundo(false); a rodada sempre retoma ao terminar)
//   som.destravar()            -> chamado no primeiro toque (iOS exige gesto); a música só começa depois dele
// Respeita ?mudo e store.estado.config.som / .musica. Volumes em CONFIG.musica (config.js).

import { store } from './store.js';
import { CONFIG } from '../../config.js';

const MUDO = new URLSearchParams(location.search).has('mudo');
const SEM_MUSICA = new URLSearchParams(location.search).has('semmusica'); // só para testes (tool/teste-musica.html)

let ac = null;          // AudioContext
let mestre = null;      // ganho geral dos efeitos
let mestreMusica = null;
let ruidoBuf = null;
let musicaTimer = 0;
let musicaProx = 0;     // tempo (ac) da próxima batida
let passo = 0;

function audioOk() { return !MUDO && !!(window.AudioContext || window.webkitAudioContext); }
function somLigado() { return !MUDO && store.estado.config.som !== false; }
function musicaLigada() { return !MUDO && !SEM_MUSICA && store.estado.config.musica !== false; }

function garantirContexto() {
  if (ac || !audioOk()) return ac;
  const AC = window.AudioContext || window.webkitAudioContext;
  try { ac = new AC({ latencyHint: 'interactive' }); } catch { ac = null; return null; }
  mestre = ac.createGain(); mestre.gain.value = 0.55;
  const comp = ac.createDynamicsCompressor();
  comp.threshold.value = -14; comp.ratio.value = 4;
  mestre.connect(comp); comp.connect(ac.destination);
  mestreMusica = ac.createGain(); mestreMusica.gain.value = 0;
  mestreMusica.connect(comp);
  // ruído branco reaproveitável
  ruidoBuf = ac.createBuffer(1, ac.sampleRate * 1, ac.sampleRate);
  const d = ruidoBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  for (const [nome, { arq }] of Object.entries(GRAVADOS)) {
    fetch(`assets/sons/${arq}.mp3`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status))))
      .then((dados) => ac.decodeAudioData(dados))
      .then((b) => { gravados[nome] = b; })
      .catch(() => {}); // fica o som sintetizado de EFEITOS
  }
  return ac;
}

const hz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

/** envelope simples: ataque curto, decaimento exponencial */
function osc({ tipo = 'sine', f = 440, f2 = null, t = 0, dur = 0.2, vol = 0.2, ataque = 0.008, destino = null, filtro = null }) {
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + ataque);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let saida = g;
  o.connect(g);
  if (filtro) {
    const bq = ac.createBiquadFilter();
    bq.type = filtro.tipo || 'lowpass'; bq.frequency.value = filtro.f || 2000; bq.Q.value = filtro.q || 1;
    g.connect(bq); saida = bq;
  }
  saida.connect(destino || saidaEfeito || mestre);
  o.start(t); o.stop(t + dur + 0.05);
  return o;
}

function ruido({ t = 0, dur = 0.2, vol = 0.15, f = 1200, f2 = null, q = 1, tipo = 'bandpass', destino = null }) {
  const s = ac.createBufferSource(); s.buffer = ruidoBuf;
  const bq = ac.createBiquadFilter(); bq.type = tipo; bq.Q.value = q;
  bq.frequency.setValueAtTime(f, t);
  if (f2) bq.frequency.exponentialRampToValueAtTime(f2, t + dur);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(bq); bq.connect(g); g.connect(destino || saidaEfeito || mestre);
  s.start(t); s.stop(t + dur + 0.05);
}

/** sino suave (marimba/sininho) */
function sino(midi, t, dur = 0.5, vol = 0.18) {
  osc({ tipo: 'sine', f: hz(midi), t, dur, vol });
  osc({ tipo: 'sine', f: hz(midi) * 3.01, t, dur: dur * 0.35, vol: vol * 0.25 });
  osc({ tipo: 'triangle', f: hz(midi) * 2, t, dur: dur * 0.5, vol: vol * 0.18 });
}

// efeitos gravados (assets/sons): entram no lugar do sintetizado de mesmo nome assim que carregam
const GRAVADOS = {
  latido: { arq: 'bichos/latido', vol: 0.9 },
  certo: { arq: 'efeitos/certo', vol: 1 },
  estrela: { arq: 'efeitos/estrela', vol: 1 },
  vitoria: { arq: 'efeitos/vitoria', vol: 1 },
  virar: { arq: 'efeitos/virar', vol: 1 },
  agua: { arq: 'efeitos/agua', vol: 1 },
  mordida: { arq: 'efeitos/mordida', vol: 1 },
};
const gravados = {}; // nome -> AudioBuffer
// reforço dos sintetizados, para não sumirem perto da voz (medido com node e2e/volumes.mjs)
const REFORCO = { toque: 1.8, pop: 2, erro: 2.5, brilho: 2.4, abrir: 1.8, flor: 2, piu: 3.5, cadeado: 2.6, sair: 2.2, entrar: 2, bocejo: 2, pincel: 3.5, abertura: 1.8 };
let saidaEfeito = null; // para onde osc()/ruido() mandam o som do efeito que está sendo montado
function sintetizar(nome, t) {
  if (REFORCO[nome]) { saidaEfeito = ac.createGain(); saidaEfeito.gain.value = REFORCO[nome]; saidaEfeito.connect(mestre); }
  try { EFEITOS[nome](t); } finally { saidaEfeito = null; }
}
function tocarGravado(nome, t) {
  if (!gravados[nome]) return false;
  const s = ac.createBufferSource(); s.buffer = gravados[nome];
  const g = ac.createGain(); g.gain.value = GRAVADOS[nome].vol;
  s.connect(g); g.connect(mestre); s.start(t);
  return true;
}

const EFEITOS = {
  toque(t) { osc({ tipo: 'sine', f: 760, f2: 1180, t, dur: 0.08, vol: 0.16 }); },
  pop(t) {
    osc({ tipo: 'sine', f: 900, f2: 240, t, dur: 0.12, vol: 0.28 });
    ruido({ t, dur: 0.05, vol: 0.06, f: 3000, q: 0.7 });
  },
  certo(t) {
    [72, 76, 79, 84].forEach((m, i) => sino(m, t + i * 0.075, 0.42, 0.17));
  },
  erro(t) {
    // "bloop" grave e macio — nunca estridente
    osc({ tipo: 'sine', f: 330, f2: 210, t, dur: 0.28, vol: 0.18 });
    osc({ tipo: 'sine', f: 262, f2: 180, t: t + 0.13, dur: 0.3, vol: 0.14 });
  },
  estrela(t) {
    [88, 91, 96].forEach((m, i) => sino(m, t + i * 0.06, 0.5, 0.11));
    ruido({ t, dur: 0.4, vol: 0.03, f: 7000, q: 2, tipo: 'highpass' });
  },
  brilho(t) {
    [84, 88, 91, 96, 100].forEach((m, i) => sino(m, t + i * 0.045, 0.35, 0.07));
  },
  vitoria(t) {
    const seq = [[72, 0], [76, 0.12], [79, 0.24], [84, 0.38], [79, 0.52], [84, 0.62]];
    seq.forEach(([m, d], i) => {
      osc({ tipo: 'triangle', f: hz(m), t: t + d, dur: i === seq.length - 1 ? 0.9 : 0.2, vol: 0.16 });
      sino(m + 12, t + d, 0.3, 0.06);
    });
    [60, 64, 67].forEach((m) => osc({ tipo: 'sine', f: hz(m), t: t + 0.62, dur: 1.1, vol: 0.08, ataque: 0.05 }));
  },
  virar(t) { ruido({ t, dur: 0.22, vol: 0.12, f: 600, f2: 3200, q: 1.5 }); },
  abrir(t) {
    ruido({ t, dur: 0.5, vol: 0.08, f: 400, f2: 5000, q: 1 });
    [72, 76, 79, 84, 88].forEach((m, i) => sino(m, t + 0.25 + i * 0.07, 0.5, 0.12));
  },
  flor(t) { [79, 84, 86, 91].forEach((m, i) => sino(m, t + i * 0.11, 0.7, 0.1)); },
  latido(t) {
    // "au au!" — rouco, curto e fofo
    for (const d of [0, 0.22]) {
      osc({ tipo: 'sawtooth', f: 620, f2: 330, t: t + d, dur: 0.14, vol: 0.12, filtro: { tipo: 'bandpass', f: 1100, q: 2.5 } });
      ruido({ t: t + d, dur: 0.1, vol: 0.05, f: 1500, q: 2 });
    }
  },
  piu(t) {
    osc({ tipo: 'sine', f: 2200, f2: 3400, t, dur: 0.09, vol: 0.12 });
    osc({ tipo: 'sine', f: 2600, f2: 3800, t: t + 0.12, dur: 0.08, vol: 0.1 });
  },
  agua(t) { ruido({ t, dur: 0.8, vol: 0.09, f: 900, f2: 2200, q: 2 }); },
  mordida(t) { for (const d of [0, 0.25, 0.5]) ruido({ t: t + d, dur: 0.09, vol: 0.14, f: 2600, q: 0.8 }); },
  cadeado(t) { sino(62, t, 0.25, 0.12); sino(58, t + 0.12, 0.35, 0.12); },
  sair(t) { ruido({ t, dur: 0.3, vol: 0.08, f: 2400, f2: 500, q: 1.2 }); osc({ tipo: 'sine', f: 700, f2: 300, t, dur: 0.25, vol: 0.08 }); },
  entrar(t) { osc({ tipo: 'sine', f: 400, f2: 900, t, dur: 0.12, vol: 0.12 }); },
  bocejo(t) { osc({ tipo: 'triangle', f: 520, f2: 260, t, dur: 1.1, vol: 0.1, ataque: 0.2, filtro: { f: 1200 } }); },
  pincel(t) { ruido({ t, dur: 0.12, vol: 0.04, f: 2500, q: 0.8 }); },
  // vinheta alegre da abertura (toque no "jogar"): "bloop" de subida + arpejo de sininhos + brilho
  abertura(t) {
    osc({ tipo: 'sine', f: 300, f2: 900, t, dur: 0.16, vol: 0.16 });
    [67, 72, 76, 79, 84].forEach((m, i) => {
      sino(m, t + 0.1 + i * 0.085, 0.55, 0.14);
      osc({ tipo: 'triangle', f: hz(m - 12), t: t + 0.1 + i * 0.085, dur: 0.18, vol: 0.06 });
    });
    [88, 91, 96, 100].forEach((m, i) => sino(m, t + 0.58 + i * 0.05, 0.4, 0.06));
    ruido({ t: t + 0.55, dur: 0.5, vol: 0.03, f: 7000, q: 2, tipo: 'highpass' });
  },
};

// prepara o som com a página parada: criar o AudioContext no primeiro toque engasgava a tela (~0,3 s)
if (audioOk()) {
  const quieto = window.requestIdleCallback || ((fn) => setTimeout(fn, 600));
  window.addEventListener('load', () => quieto(() => garantirContexto()), { once: true });
}

export const som = {
  destravar() {
    if (!audioOk()) return;
    garantirContexto();
    if (!ac) return;
    const primeiro = !destravado;
    destravado = true;
    if (ac.state !== 'running') ac.resume().then(() => atualizarMusica()).catch(() => {});
    // buffer mudo (iOS)
    if (primeiro) {
      const b = ac.createBuffer(1, 1, 22050); const s = ac.createBufferSource();
      s.buffer = b; s.connect(ac.destination); s.start(0);
    }
    liberarReserva();
    atualizarMusica(); // síncrono: o primeiro play() acontece dentro do gesto
  },

  /** toca um arquivo pelo contexto dos efeitos (reserva da voz). Devolve { fim: Promise, parar() } ou null */
  async tocarArquivo(url) {
    if (!audioOk() || ac?.state !== 'running') return null;
    try {
      const buf = await ac.decodeAudioData(await (await fetch(url)).arrayBuffer());
      const s = ac.createBufferSource(); s.buffer = buf; s.connect(ac.destination);
      const fim = new Promise((r) => { s.onended = r; });
      s.start();
      return { fim, parar() { try { s.stop(); } catch {} } };
    } catch { return null; }
  },

  tocar(nome, atraso = 0) {
    if (!somLigado()) return;
    if (!garantirContexto()) return;
    if (!EFEITOS[nome]) { console.warn('[som] efeito desconhecido:', nome); return; }
    const t = ac.currentTime + 0.005 + atraso;
    try { if (!tocarGravado(nome, t)) sintetizar(nome, t); } catch (e) { /* nunca quebra o jogo por causa de som */ }
  },

  nota(midi, dur = 0.3, { tipo = 'sino', vol = 0.16, quando = 0 } = {}) {
    if (!somLigado() || !garantirContexto()) return;
    const t = ac.currentTime + 0.005 + quando;
    if (tipo === 'sino') sino(midi, t, dur, vol);
    else osc({ tipo, f: hz(midi), t, dur, vol });
  },

  /** contexto da música: 'menu' | 'jogo' | 'descanso' | 'festa' | null */
  contexto(uso) {
    contextoAtual = uso || null;
    agendarAtualizacao();
  },

  /** compatibilidade com as telas: true = música de menu (se nenhum contexto foi definido), false = silêncio */
  musica(ligar = true) {
    if (ligar) { if (!contextoAtual) contextoAtual = 'menu'; } else contextoAtual = null;
    agendarAtualizacao();
  },

  /** silencia a música de fundo enquanto `motivo` estiver pendente (vários motivos se somam) */
  suspenderMusica(motivo = 'geral') {
    suspensoes.add(String(motivo));
    agendarAtualizacao();
  },
  /** desfaz suspenderMusica(motivo); a música volta se não restar nenhum motivo */
  retomarMusica(motivo = 'geral') {
    if (!suspensoes.delete(String(motivo))) return;
    agendarAtualizacao();
  },

  /** abaixa (true) ou devolve (false) o volume da música; usado enquanto a Ivy fala */
  abaixarMusica(abaixar = true) {
    // ao terminar uma fala, espera um pouco antes de subir (falas em sequência não fazem a música "bombear")
    clearTimeout(timerAbaixar); timerAbaixar = 0;
    if (!abaixar && abaixada) { timerAbaixar = setTimeout(() => { timerAbaixar = 0; aplicarAbaixada(false); }, 600); return; }
    aplicarAbaixada(!!abaixar);
  },

  /** reaplica a configuração (chamar depois de mudar som/música nos pais) */
  aplicarConfig() { atualizarMusica(); },

  /** para depuração e testes: o que a música está fazendo agora */
  estadoMusica() {
    return {
      contexto: contextoAtual, destravado, oculto, abaixada, procedural: procQuer, suspensa: [...suspensoes],
      faixa: faixaAtual ? { id: faixaAtual.id, uso: faixaAtual.uso, tocando: !faixaAtual.el.paused, tempo: faixaAtual.el.currentTime,
        volume: faixaAtual.ganho ? faixaAtual.ganho.gain.value : faixaAtual.el.volume, webaudio: !!faixaAtual.ganho } : null,
    };
  },
};

let timerAbaixar = 0;
function aplicarAbaixada(abaixar) {
  abaixada = abaixar;
  if (faixaAtual && !faixaAtual.solta) rampa(faixaAtual, volumeAlvo(), abaixada ? 0.25 : 0.8);
  if (procQuer && mestreMusica && ac) mestreMusica.gain.setTargetAtTime(alvoProcedural(), ac.currentTime, abaixada ? 0.1 : 0.4);
}

// ---------------- música de fundo com arquivos ----------------
// HTMLAudioElement (funciona em WebView Android e iOS). Quando há AudioContext, o elemento passa por um
// GainNode (no iOS, audio.volume é somente leitura); se isso falhar, usa audio.volume.

const CFG = Object.assign({
  volume: 0.3, volumeDescanso: 0.26, volumeFesta: 0.2, fatorAbaixada: 0.4, crossfadeS: 1, atrasoFestaS: 1.4,
}, CONFIG.musica || {});

let contextoAtual = null;   // o que as telas pedem
const suspensoes = new Set(); // motivos que silenciam a música (suspenderMusica)
let destravado = false;     // já houve o primeiro toque
let oculto = typeof document !== 'undefined' && document.hidden; // app em segundo plano
let abaixada = false;
let faixas = null;          // lista do indice.json (null = carregando, [] = sem arquivos)
const ruins = new Set();    // ids que falharam ao carregar
const ultimaPorUso = {};    // id tocado por último em cada uso (para não repetir)
let faixaAtual = null;      // { id, uso, el, ganho, fonte, timer, acabou }
let timerFesta = 0;
let timerAgenda = 0;
let mestreArquivo = null;   // ganho comum das faixas (WebAudio)

function carregarIndiceMusica() {
  if (MUDO || typeof fetch !== 'function') { faixas = []; return; }
  fetch('assets/musica/indice.json')
    .then((r) => (r.ok ? r.json() : []))
    .catch(() => [])
    .then((lista) => {
      faixas = Array.isArray(lista) ? lista.filter((f) => f && f.arquivo && f.uso) : [];
      atualizarMusica();
    });
}
carregarIndiceMusica();

function volumeAlvo() {
  const uso = faixaAtual?.uso || contextoAtual;
  const base = uso === 'festa' ? CFG.volumeFesta : uso === 'descanso' ? CFG.volumeDescanso : CFG.volume;
  return Math.max(0, Math.min(1, base * (abaixada ? CFG.fatorAbaixada : 1)));
}

function sortear(uso) {
  const ok = (faixas || []).filter((f) => f.uso === uso && !ruins.has(f.id));
  if (!ok.length) return null;
  const outras = ok.length > 1 ? ok.filter((f) => f.id !== ultimaPorUso[uso]) : ok;
  return outras[Math.floor(Math.random() * outras.length)];
}

function rampa(f, alvo, seg) {
  if (!f) return;
  clearInterval(f.timer); f.timer = 0;
  if (f.ganho && ac) {
    const g = f.ganho.gain; const t = ac.currentTime;
    try {
      g.cancelScheduledValues(t);
      g.setValueAtTime(g.value, t);
      g.linearRampToValueAtTime(alvo, t + Math.max(0.02, seg));
    } catch { g.value = alvo; }
    return;
  }
  const ini = f.el.volume; const t0 = performance.now(); const ms = Math.max(20, seg * 1000);
  f.timer = setInterval(() => {
    const k = Math.min(1, (performance.now() - t0) / ms);
    try { f.el.volume = Math.max(0, Math.min(1, ini + (alvo - ini) * k)); } catch {}
    if (k >= 1) { clearInterval(f.timer); f.timer = 0; }
  }, 40);
}

// tocadores que já tocaram voltam para cá: no iPhone, um tocador já liberado toca mesmo longe de um toque
// (a musiquinha da tela de estrelas começa sozinha)
const reserva = []; // { el, fonte, ganho }
const SILENCIO = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==';
/** dentro do primeiro toque: libera um tocador a mais, para a música seguinte começar longe de um toque (iPhone) */
let extra = null, extraPronto = false;
function liberarReserva() {
  if (extraPronto || MUDO) return;
  if (!extra) { extra = new Audio(); extra.preload = 'auto'; extra.setAttribute('playsinline', ''); extra.src = SILENCIO; }
  const a = extra;
  a.play().then(() => { if (extraPronto) return; extraPronto = true; extra = null; a.pause(); reserva.push(ligarGanho(a)); })
    .catch(() => { /* o encostar do dedo ainda não vale como toque: tenta de novo ao soltar */ });
}
/** liga o tocador ao contexto de áudio (no iPhone, audio.volume é somente leitura) */
function ligarGanho(a) {
  if (!ac) return { el: a, fonte: null, ganho: null };
  try {
    if (!mestreArquivo) { mestreArquivo = ac.createGain(); mestreArquivo.gain.value = 1; mestreArquivo.connect(ac.destination); }
    const fonte = ac.createMediaElementSource(a), ganho = ac.createGain();
    ganho.gain.value = 0; fonte.connect(ganho); ganho.connect(mestreArquivo);
    return { el: a, fonte, ganho };
  } catch { return { el: a, fonte: null, ganho: null }; }
}

function soltar(f, seg = CFG.crossfadeS) {
  if (!f || f.solta) return;
  f.solta = true;
  rampa(f, 0, seg);
  setTimeout(() => {
    clearInterval(f.timer);
    try { f.el.pause(); } catch {}
    f.el.onerror = null; f.el.onended = null;
    try { f.el.removeAttribute('src'); f.el.load(); } catch {}
    if (f.tocou && reserva.length < 3) reserva.push({ el: f.el, fonte: f.fonte, ganho: f.ganho });
    else { try { f.fonte?.disconnect(); f.ganho?.disconnect(); } catch {} }
  }, seg * 1000 + 80);
}

function tocarElemento(f) {
  try {
    const p = f.el.play();
    if (p && p.catch) p.then(() => { f.tocou = true; }).catch(() => { /* bloqueado ou interrompido: tenta de novo no próximo toque */ });
  } catch {}
}

function iniciarFaixa(info) {
  ultimaPorUso[info.uso] = info.id;
  const usado = reserva.pop() || ligarGanho(new Audio());
  const a = usado.el;
  a.preload = 'auto';
  a.setAttribute('playsinline', '');
  a.loop = info.uso !== 'festa' && (faixas || []).filter((f) => f.uso === info.uso && !ruins.has(f.id)).length < 2;
  const f = { id: info.id, uso: info.uso, el: a, ganho: usado.ganho, fonte: usado.fonte, timer: 0, acabou: false };
  if (f.ganho) { f.ganho.gain.cancelScheduledValues(0); f.ganho.gain.value = 0; }
  if (!f.ganho) a.volume = 0;
  a.onerror = () => {
    if (f.solta) return; // src removido de propósito
    ruins.add(info.id);
    if (faixaAtual === f) { faixaAtual = null; atualizarMusica(); }
  };
  a.onended = () => {
    if (faixaAtual !== f) return;
    if (f.uso === 'festa') { f.acabou = true; return; } // a marchinha toca uma vez só
    faixaAtual = null; f.solta = true; clearInterval(f.timer);
    reserva.push({ el: a, fonte: f.fonte, ganho: f.ganho }); // a próxima usa este mesmo tocador, já liberado
    atualizarMusica(); // sorteia a próxima do mesmo uso (sem repetir a anterior)
  };
  a.src = info.arquivo;
  faixaAtual = f;
  tocarElemento(f);
  rampa(f, volumeAlvo(), CFG.crossfadeS);
}

function agendarAtualizacao() {
  // junta chamadas seguidas (ex.: a tela pede silêncio e, no mesmo instante, main.js define o contexto)
  clearTimeout(timerAgenda);
  timerAgenda = setTimeout(atualizarMusica, 0);
}

function atualizarMusica() {
  clearTimeout(timerAgenda);
  const quer = destravado && !!contextoAtual && musicaLigada() && !oculto && !suspensoes.size;

  if (!quer) {
    clearTimeout(timerFesta); timerFesta = 0;
    pararProcedural();
    if (faixaAtual) {
      if ((oculto || suspensoes.size) && contextoAtual && musicaLigada()) {
        try { faixaAtual.el.pause(); } catch {}   // segundo plano / suspensa: pausa e retoma do mesmo ponto
      } else {
        soltar(faixaAtual); faixaAtual = null;
      }
    }
    return;
  }

  if (faixas === null) return; // índice ainda carregando: chama de novo quando chegar
  const uso = contextoAtual;

  // mesma trilha do mesmo contexto: só garante que está tocando no volume certo
  if (faixaAtual && faixaAtual.uso === uso) {
    if (!faixaAtual.acabou && faixaAtual.el.paused) tocarElemento(faixaAtual);
    rampa(faixaAtual, volumeAlvo(), 0.4);
    return;
  }

  // mudou de contexto: crossfade
  if (faixaAtual) { soltar(faixaAtual); faixaAtual = null; }
  clearTimeout(timerFesta); timerFesta = 0;
  const info = sortear(uso);
  if (!info) {
    if (uso === 'festa') { pararProcedural(); return; } // festa é opcional: sem ela, silêncio
    tocarProcedural();
    return;
  }
  pararProcedural();
  if (uso === 'festa') {
    // entra depois das estrelas e da comemoração, baixinha
    timerFesta = setTimeout(() => {
      timerFesta = 0;
      if (contextoAtual === 'festa' && !faixaAtual && !oculto && !suspensoes.size && musicaLigada()) iniciarFaixa(info);
    }, CFG.atrasoFestaS * 1000);
    return;
  }
  iniciarFaixa(info);
}

// ---------------- segundo plano ----------------
function definirOculto(v) {
  if (oculto === v) return;
  oculto = v;
  if (ac) {
    if (v) ac.suspend?.().catch(() => {});
    else ac.resume?.().catch(() => {});
  }
  atualizarMusica();
}
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => definirOculto(document.hidden));
  window.addEventListener('pagehide', () => definirOculto(true));
  window.addEventListener('pageshow', () => definirOculto(document.hidden));
  // eventos do Cordova/Capacitor no WebView
  document.addEventListener('pause', () => definirOculto(true));
  document.addEventListener('resume', () => definirOculto(false));
  // plugin App do Capacitor, se existir
  try {
    const App = window.Capacitor?.isNativePlatform?.() ? window.Capacitor?.Plugins?.App : null;
    const r = App?.addListener?.('appStateChange', (s) => definirOculto(!s?.isActive));
    r?.catch?.(() => {});
  } catch { /* sem plugin: os eventos acima bastam */ }
}

// ---------------- musiquinha procedural ----------------
// Calma e alegre: pentatônica de Dó, 92 bpm, I–V–vi–IV, marimba suave + baixo + pad.
const BPM = 92;
const COLCHEIA = 60 / BPM / 2;
const ACORDES = [[48, 52, 55], [43, 47, 50], [45, 48, 52], [41, 45, 48]];
const PENTA = [60, 62, 64, 67, 69, 72, 74, 76];
let notaAtual = 4;

// a procedural só toca quando falta arquivo para o contexto (ou todos falharam)
let procQuer = false;
function alvoProcedural() { return 0.32 * (abaixada ? CFG.fatorAbaixada : 1); }
function tocarProcedural() { procQuer = true; atualizarProcedural(); }
function pararProcedural() { if (!procQuer && !musicaTimer) return; procQuer = false; atualizarProcedural(); }

function atualizarProcedural() {
  const deveTocar = procQuer && musicaLigada() && !oculto && !suspensoes.size;
  if (!deveTocar) {
    if (mestreMusica && ac) mestreMusica.gain.setTargetAtTime(0, ac.currentTime, 0.3);
    clearInterval(musicaTimer); musicaTimer = 0;
    return;
  }
  if (!garantirContexto() || ac.state !== 'running') return; // espera o destravar
  mestreMusica.gain.setTargetAtTime(alvoProcedural(), ac.currentTime, 0.8);
  if (musicaTimer) return;
  musicaProx = ac.currentTime + 0.1;
  musicaTimer = setInterval(agendar, 60);
}

function agendar() {
  if (!ac) return;
  while (musicaProx < ac.currentTime + 0.25) {
    tocarPasso(passo, musicaProx);
    passo = (passo + 1) % 64;
    musicaProx += COLCHEIA;
  }
}

function tocarPasso(p, t) {
  const compasso = Math.floor(p / 8) % 4;
  const acorde = ACORDES[compasso];
  const d = mestreMusica;
  if (p % 8 === 0) {
    acorde.forEach((m) => osc({ tipo: 'sine', f: hz(m + 12), t, dur: COLCHEIA * 8, vol: 0.035, ataque: 0.3, destino: d }));
  }
  if (p % 4 === 0) osc({ tipo: 'triangle', f: hz(acorde[0] - 12), t, dur: COLCHEIA * 2.5, vol: 0.09, destino: d });
  if (p % 4 === 2) osc({ tipo: 'triangle', f: hz(acorde[2] - 12), t, dur: COLCHEIA * 1.5, vol: 0.05, destino: d });
  // melodia: passeio aleatório, com pausas
  const tocar = (p % 2 === 0) ? Math.random() < 0.8 : Math.random() < 0.25;
  if (tocar) {
    notaAtual = Math.max(0, Math.min(PENTA.length - 1, notaAtual + [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)]));
    const m = PENTA[notaAtual];
    osc({ tipo: 'sine', f: hz(m + 12), t, dur: 0.45, vol: 0.07, destino: d });
    osc({ tipo: 'sine', f: hz(m + 12) * 4, t, dur: 0.08, vol: 0.012, destino: d });
  }
}
