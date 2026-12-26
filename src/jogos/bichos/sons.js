// Sons dos bichos: gravações em assets/sons/bichos/<nome>.mp3. Enquanto o arquivo não carregou
// (ou se falhar), toca a versão sintetizada com WebAudio: não é realista, mas é reconhecível.
// Contexto de áudio próprio do jogo (o do núcleo não é exportado), criado só na primeira vez que um som toca.
// Respeita ?mudo e o "som desligado" da Área dos pais (store.estado.config.som), como src/core/som.js.
//
// API:
//   temSom(nome)       -> true se o bicho tem som sintetizado
//   tocarBicho(nome)   -> toca e devolve a duração em ms (0 se não tem som). Com ?debug, cada pedido fica em
//                         window.__bichosSons (mesmo mudo), para os roteiros conferirem.
//   destravarSons()    -> chame num toque (iOS só libera áudio dentro de um gesto)
//   pararSons()        -> silencia o que estiver tocando (ao sair do jogo)

import { store } from '../../core/store.js';

const PARAMS = new URLSearchParams(location.search);
const MUDO = PARAMS.has('mudo');
const DEBUG = PARAMS.has('debug');

let ac = null;
let mestre = null;
let ruidoBuf = null;
const gravacoes = new Map(); // nome -> AudioBuffer
let pedidas = false;

/** baixa as gravações uma vez, em segundo plano */
function carregarGravacoes() {
  if (pedidas || !ac) return;
  pedidas = true;
  for (const nome of BICHOS_COM_SOM) {
    fetch(`assets/sons/bichos/${nome}.mp3`)
      .then((resp) => (resp.ok ? resp.arrayBuffer() : Promise.reject(new Error(resp.status))))
      .then((dados) => ac.decodeAudioData(dados))
      .then((buf) => gravacoes.set(nome, buf))
      .catch(() => {}); // fica a versão sintetizada
  }
}

function tocarGravacao(buf, t0) {
  const s = ac.createBufferSource(); s.buffer = buf;
  const g = ac.createGain(); g.gain.value = 1.5; // o mestre está em 0,5
  s.connect(g); g.connect(mestre); s.start(t0);
  return buf.duration;
}

function ligado() { return !MUDO && store?.estado?.config?.som !== false; }

function contexto() {
  if (ac) return ac;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try { ac = new AC({ latencyHint: 'interactive' }); } catch { ac = null; return null; }
  mestre = ac.createGain();
  mestre.gain.value = 0.5;
  const comp = ac.createDynamicsCompressor();
  comp.threshold.value = -16; comp.ratio.value = 4;
  mestre.connect(comp); comp.connect(ac.destination);
  ruidoBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const d = ruidoBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return ac;
}

export function destravarSons() {
  if (!ligado()) return;
  const c = contexto();
  if (c && c.state !== 'running') c.resume().catch(() => {});
  if (c) carregarGravacoes();
}

export function pararSons() {
  if (!mestre || !ac) return;
  const g = mestre.gain;
  g.cancelScheduledValues(ac.currentTime);
  g.setValueAtTime(g.value, ac.currentTime);
  g.linearRampToValueAtTime(0.0001, ac.currentTime + 0.08);
  g.setValueAtTime(0.5, ac.currentTime + 0.12);
}

// ---------------- peças ----------------
// valores que mudam no tempo: número fixo ou [[t, valor], ...] (t em segundos, relativo ao início da nota)
function curva(param, t0, v) {
  if (typeof v === 'number') { param.setValueAtTime(v, t0); return; }
  param.setValueAtTime(v[0][1], t0 + v[0][0]);
  for (let i = 1; i < v.length; i++) param.linearRampToValueAtTime(v[i][1], t0 + v[i][0]);
}

function envelope(gain, t0, dur, vol, ataque, soltura) {
  gain.setValueAtTime(0.0001, t0);
  gain.linearRampToValueAtTime(vol, t0 + ataque);
  gain.setValueAtTime(vol, t0 + Math.max(ataque, dur - soltura));
  gain.linearRampToValueAtTime(0.0001, t0 + dur);
}

function lfo(t0, dur, f, prof, destino, tipo = 'sine') {
  const l = ac.createOscillator(); l.type = tipo; l.frequency.value = f;
  const g = ac.createGain(); g.gain.value = prof;
  l.connect(g); g.connect(destino);
  l.start(t0); l.stop(t0 + dur + 0.1);
}

function cadeia(fonte, t0, dur, { vol, ataque, soltura, filtros = [], trem = null }) {
  let no = fonte;
  for (const fl of filtros) {
    const b = ac.createBiquadFilter();
    b.type = fl.tipo || 'lowpass'; b.Q.value = fl.q ?? 1;
    curva(b.frequency, t0, fl.f);
    no.connect(b); no = b;
  }
  const g = ac.createGain();
  envelope(g.gain, t0, dur, vol, ataque, soltura);
  no.connect(g);
  let saida = g;
  if (trem) { // tremolo: o volume pulsa (sapo, abelha, peru)
    const tg = ac.createGain(); tg.gain.value = 1 - trem.prof;
    lfo(t0, dur, trem.f, trem.prof, tg.gain, trem.tipo);
    g.connect(tg); saida = tg;
  }
  saida.connect(mestre);
}

/** nota com altura: tipo de onda, curva de frequência, vibrato, filtros e envelope */
function voz(t0, { dur, tipo = 'sawtooth', f, vol = 0.3, ataque = 0.03, soltura = 0.08, filtros, vib = null, trem = null }) {
  const o = ac.createOscillator(); o.type = tipo;
  curva(o.frequency, t0, f);
  if (vib) lfo(t0, dur, vib.f, vib.prof, o.frequency);
  cadeia(o, t0, dur, { vol, ataque, soltura, filtros, trem });
  o.start(t0); o.stop(t0 + dur + 0.1);
}

/** chiado (ruído filtrado): sopro, rugido, ssss */
function chiado(t0, { dur, vol = 0.2, ataque = 0.03, soltura = 0.1, filtros, trem = null }) {
  const s = ac.createBufferSource(); s.buffer = ruidoBuf; s.loop = true;
  cadeia(s, t0, dur, { vol, ataque, soltura, filtros, trem });
  s.start(t0); s.stop(t0 + dur + 0.1);
}

// ---------------- receitas (cada uma devolve a duração em segundos) ----------------
const RECEITAS = {
  vaca(t) { // muuu grave com glissando
    voz(t, { dur: 1.3, f: [[0, 125], [0.18, 160], [0.9, 122], [1.3, 100]], vol: 0.42, ataque: 0.12, soltura: 0.35,
      vib: { f: 5, prof: 3 }, filtros: [{ f: [[0, 420], [0.3, 950], [1.3, 380]], q: 2.5 }] });
    return 1.35;
  },
  gato(t) { // miau: a boca abre (i → a → u)
    voz(t, { dur: 0.85, f: [[0, 520], [0.22, 800], [0.55, 640], [0.85, 470]], vol: 0.5, ataque: 0.05, soltura: 0.2,
      vib: { f: 6, prof: 8 }, filtros: [{ tipo: 'bandpass', f: [[0, 2400], [0.3, 1500], [0.8, 750]], q: 2.5 }, { f: 3200 }] });
    return 0.9;
  },
  cachorro(t) { // au-au
    for (const d of [0, 0.32]) {
      voz(t + d, { dur: 0.18, tipo: 'square', f: [[0, 480], [0.04, 620], [0.18, 300]], vol: 0.32, ataque: 0.01, soltura: 0.08, filtros: [{ f: 1500 }] });
      chiado(t + d, { dur: 0.12, vol: 0.14, ataque: 0.005, soltura: 0.08, filtros: [{ tipo: 'bandpass', f: 900, q: 1.2 }] });
    }
    return 0.55;
  },
  pato(t) { // quac nasal
    for (const d of [0, 0.34]) {
      voz(t + d, { dur: 0.24, f: [[0, 340], [0.24, 270]], vol: 0.75, ataque: 0.01, soltura: 0.1, trem: { f: 32, prof: 0.35 },
        filtros: [{ tipo: 'bandpass', f: [[0, 1200], [0.24, 850]], q: 6 }, { f: 2600 }] });
    }
    return 0.62;
  },
  galinha(t) { // có có có cóóó
    [0, 0.17, 0.34].forEach((d) => voz(t + d, { dur: 0.11, tipo: 'triangle', f: [[0, 720], [0.11, 560]], vol: 0.45, ataque: 0.01, soltura: 0.05,
      filtros: [{ tipo: 'bandpass', f: 1300, q: 2 }] }));
    voz(t + 0.55, { dur: 0.38, tipo: 'triangle', f: [[0, 640], [0.12, 860], [0.38, 620]], vol: 0.45, ataque: 0.02, soltura: 0.12,
      filtros: [{ tipo: 'bandpass', f: 1300, q: 2 }] });
    return 0.95;
  },
  galo(t) { // có-có-ri-cóóó
    [[0, 380], [0.15, 470], [0.3, 560]].forEach(([d, f]) => voz(t + d, { dur: 0.12, f: [[0, f], [0.12, f * 1.08]], vol: 0.34, ataque: 0.01, soltura: 0.05,
      filtros: [{ tipo: 'bandpass', f: 1400, q: 2 }, { f: 3200 }] }));
    voz(t + 0.47, { dur: 0.7, f: [[0, 620], [0.2, 860], [0.7, 640]], vol: 0.34, ataque: 0.02, soltura: 0.25, vib: { f: 8, prof: 18 },
      filtros: [{ tipo: 'bandpass', f: 1500, q: 2 }, { f: 3200 }] });
    return 1.2;
  },
  pintinho(t) { // piu piu piu
    [0, 0.17, 0.34].forEach((d) => voz(t + d, { dur: 0.1, tipo: 'sine', f: [[0, 2600], [0.1, 3500]], vol: 0.26, ataque: 0.01, soltura: 0.04 }));
    return 0.48;
  },
  passarinho(t) { // trinado + piu
    [[0, 3000], [0.08, 3600], [0.16, 3200], [0.24, 3900], [0.32, 3400]].forEach(([d, f]) =>
      voz(t + d, { dur: 0.07, tipo: 'sine', f: [[0, f], [0.07, f * 1.18]], vol: 0.2, ataque: 0.008, soltura: 0.03 }));
    voz(t + 0.48, { dur: 0.16, tipo: 'sine', f: [[0, 2800], [0.16, 4000]], vol: 0.22, ataque: 0.01, soltura: 0.06 });
    return 0.68;
  },
  ovelha(t) { // béé com vibrato
    voz(t, { dur: 0.95, f: [[0, 320], [0.1, 360], [0.95, 300]], vol: 0.55, ataque: 0.04, soltura: 0.25,
      vib: { f: 7.5, prof: 24 }, trem: { f: 7.5, prof: 0.3 }, filtros: [{ tipo: 'bandpass', f: [[0, 1100], [0.95, 800]], q: 2 }, { f: 2600 }] });
    return 1.0;
  },
  cabra(t) { // méé mais agudo e tremido
    voz(t, { dur: 0.8, f: [[0, 430], [0.1, 470], [0.8, 400]], vol: 0.5, ataque: 0.03, soltura: 0.2,
      vib: { f: 10, prof: 35 }, trem: { f: 10, prof: 0.4 }, filtros: [{ tipo: 'bandpass', f: 1300, q: 2 }, { f: 3000 }] });
    return 0.85;
  },
  porco(t) { // oinc oinc
    for (const d of [0, 0.3]) {
      voz(t + d, { dur: 0.22, tipo: 'square', f: [[0, 170], [0.08, 270], [0.22, 190]], vol: 0.36, ataque: 0.01, soltura: 0.08,
        filtros: [{ f: [[0, 700], [0.1, 1500], [0.22, 600]], q: 4 }] });
      chiado(t + d, { dur: 0.16, vol: 0.12, ataque: 0.01, soltura: 0.08, filtros: [{ f: 600, q: 2 }] });
    }
    return 0.55;
  },
  abelha(t) { // bzzz
    voz(t, { dur: 1.1, f: [[0, 220], [0.5, 245], [1.1, 215]], vol: 0.26, ataque: 0.12, soltura: 0.3,
      vib: { f: 6, prof: 12 }, trem: { f: 28, prof: 0.35 }, filtros: [{ f: 1500 }] });
    return 1.15;
  },
  sapo(t) { // croac croac
    for (const d of [0, 0.42]) {
      voz(t + d, { dur: 0.32, tipo: 'square', f: [[0, 150], [0.32, 110]], vol: 0.4, ataque: 0.01, soltura: 0.08,
        trem: { f: 38, prof: 0.85, tipo: 'square' }, filtros: [{ f: 900, q: 3 }] });
    }
    return 0.78;
  },
  leao(t) { // rugido macio: GRRR
    chiado(t, { dur: 1.3, vol: 0.32, ataque: 0.15, soltura: 0.5, filtros: [{ f: [[0, 450], [0.4, 850], [1.3, 260]], q: 1 }] });
    voz(t, { dur: 1.3, f: [[0, 100], [0.4, 140], [1.3, 80]], vol: 0.32, ataque: 0.12, soltura: 0.5,
      trem: { f: 22, prof: 0.5 }, filtros: [{ f: 650, q: 1.5 }] });
    return 1.35;
  },
  coruja(t) { // uu-uu
    voz(t, { dur: 0.3, tipo: 'sine', f: [[0, 430], [0.3, 395]], vol: 0.4, ataque: 0.05, soltura: 0.12 });
    voz(t + 0.45, { dur: 0.6, tipo: 'sine', f: [[0, 450], [0.15, 475], [0.6, 395]], vol: 0.4, ataque: 0.06, soltura: 0.25, vib: { f: 5, prof: 4 } });
    return 1.1;
  },
  cavalo(t) { // relincho
    voz(t, { dur: 1.0, f: [[0, 700], [0.15, 1300], [0.5, 1100], [1.0, 600]], vol: 0.36, ataque: 0.03, soltura: 0.3,
      vib: { f: 11, prof: 70 }, trem: { f: 11, prof: 0.3 }, filtros: [{ tipo: 'bandpass', f: 1500, q: 2 }, { f: 3200 }] });
    chiado(t + 1.0, { dur: 0.22, vol: 0.14, ataque: 0.01, soltura: 0.12, filtros: [{ f: 700, q: 1 }] });
    return 1.25;
  },
  cobra(t) { // ssss
    chiado(t, { dur: 1.1, vol: 0.18, ataque: 0.2, soltura: 0.4, filtros: [{ tipo: 'highpass', f: 4200, q: 0.7 }] });
    return 1.15;
  },
  elefante(t) { // trombeta
    voz(t, { dur: 0.95, f: [[0, 380], [0.15, 640], [0.7, 570], [0.95, 470]], vol: 0.5, ataque: 0.04, soltura: 0.25,
      vib: { f: 6, prof: 18 }, filtros: [{ tipo: 'bandpass', f: [[0, 900], [0.2, 1700], [0.95, 1000]], q: 1.5 }] });
    voz(t, { dur: 0.95, tipo: 'square', f: [[0, 190], [0.15, 320], [0.95, 235]], vol: 0.08, ataque: 0.04, soltura: 0.25, filtros: [{ f: 900 }] });
    return 1.0;
  },
  macaco(t) { // u-u á-á
    [[0, 380, 520], [0.18, 380, 520], [0.42, 650, 900], [0.64, 650, 900]].forEach(([d, a, b]) =>
      voz(t + d, { dur: 0.15, tipo: 'triangle', f: [[0, a], [0.15, b]], vol: 0.45, ataque: 0.01, soltura: 0.05, filtros: [{ tipo: 'bandpass', f: 1200, q: 1.5 }] }));
    return 0.82;
  },
  peru(t) { // glu glu
    for (const d of [0, 0.4]) {
      voz(t + d, { dur: 0.3, tipo: 'triangle', f: [[0, 520], [0.3, 380]], vol: 0.4, ataque: 0.01, soltura: 0.08,
        trem: { f: 24, prof: 0.9 }, filtros: [{ f: 1600 }] });
    }
    return 0.72;
  },
  lobo(t) { // auuuu
    voz(t, { dur: 1.7, tipo: 'triangle', f: [[0, 380], [0.4, 640], [1.2, 580], [1.7, 420]], vol: 0.4, ataque: 0.15, soltura: 0.5, vib: { f: 5, prof: 8 }, filtros: [{ f: 1400 }] });
    return 1.75;
  },
  grilo(t) { // cri cri
    for (const g of [0, 0.45]) [0, 0.07, 0.14].forEach((d) => voz(t + g + d, { dur: 0.045, tipo: 'sine', f: 4600, vol: 0.18, ataque: 0.005, soltura: 0.02 }));
    return 0.65;
  },
  papagaio(t) { // cur-ru-pa-co
    [[0, 800], [0.13, 1000], [0.26, 720], [0.39, 1100]].forEach(([d, f]) =>
      voz(t + d, { dur: 0.11, tipo: 'square', f: [[0, f], [0.11, f * 0.85]], vol: 0.3, ataque: 0.01, soltura: 0.04,
        trem: { f: 40, prof: 0.4 }, filtros: [{ tipo: 'bandpass', f: 1600, q: 2 }] }));
    return 0.55;
  },
  golfinho(t) { // assobio e cliques
    voz(t, { dur: 0.85, tipo: 'sine', f: [[0, 1600], [0.3, 3200], [0.5, 2200], [0.85, 3400]], vol: 0.22, ataque: 0.03, soltura: 0.2 });
    [0.9, 0.96, 1.02].forEach((d) => chiado(t + d, { dur: 0.03, vol: 0.2, ataque: 0.002, soltura: 0.02, filtros: [{ tipo: 'bandpass', f: 3000, q: 3 }] }));
    return 1.1;
  },
  baleia(t) { // canto grave
    voz(t, { dur: 1.5, tipo: 'sine', f: [[0, 180], [0.6, 320], [1.5, 140]], vol: 0.45, ataque: 0.2, soltura: 0.5, vib: { f: 3, prof: 6 } });
    return 1.55;
  },
};

export const BICHOS_COM_SOM = Object.keys(RECEITAS);
export function temSom(nome) { return !!RECEITAS[nome]; }

/** toca o som do bicho; devolve a duração em ms (0 se não houver som) */
export function tocarBicho(nome) {
  const r = RECEITAS[nome];
  if (!r) return 0;
  if (DEBUG) (window.__bichosSons ||= []).push({ nome, t: Math.round(performance.now()) });
  if (!ligado() || !contexto()) return 1000; // mudo: devolve um tempo típico para manter o ritmo
  if (ac.state !== 'running') ac.resume().catch(() => {});
  carregarGravacoes();
  const buf = gravacoes.get(nome);
  try { return Math.round((buf ? tocarGravacao(buf, ac.currentTime + 0.03) : r(ac.currentTime + 0.03)) * 1000); } catch { return 0; }
}
