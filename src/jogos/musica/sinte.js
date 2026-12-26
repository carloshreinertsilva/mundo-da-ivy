// Sintetizador próprio do jogo Música (WebAudio, sem arquivos).
//
//   const s = criarSinte();
//   s.tocar('xilofone', 60, { quando: 0, dur: 0.4, vol: 1 });   // quando = segundos a partir de agora
//   s.destravar();   // no pointerdown (cria/retoma o AudioContext)
//   s.parar();       // cala tudo com rampa curta (sem estalo)
//   s.destruir();    // para e fecha o AudioContext
//
// Timbres: xilofone, piano, sininho, flauta (com altura) · tambor, caixa, chocalho, sino, palmas
// (percussão; a altura é ignorada) · elefante, passarinho (vozes de bicho).
// Regras: AudioContext criado só quando precisa; respeita ?mudo e a configuração de som do app
// (a mesma regra do núcleo: store.estado.config.som !== false); polifonia limitada; todo envelope
// começa e termina com rampa (nada de estalo); volume geral baixo + compressor.

import { store } from '../../core/store.js';

const MUDO = new URLSearchParams(location.search).has('mudo');
const MAX_VOZES = 14;
const ATRASO_MAX = 0.12; // s: nota que perdeu a hora por mais que isso ao retomar o contexto é descartada

export const hz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

export const TIMBRES_COM_ALTURA = ['xilofone', 'piano', 'sininho', 'flauta'];
export const PERCUSSAO = ['tambor', 'caixa', 'chocalho', 'sino', 'palmas'];

export function criarSinte() {
  let ac = null;
  let mestre = null;
  let ruidoBuf = null;
  let vozes = [];          // { g, fim, fontes }
  let agendadas = 0;       // contagem de fontes agendadas (para o teste)
  let fechado = false;
  let pendentes = [];      // notas pedidas com o contexto suspenso: { timbre, midi, dur, vol, quer }
  let descartadas = 0;     // notas que chegaram atrasadas demais ao retomar (não tocam em rajada)

  const podeTocar = () => !fechado && !MUDO && store.estado?.config?.som !== false
    && !!(window.AudioContext || window.webkitAudioContext);

  function garantir() {
    if (ac || !podeTocar()) return ac;
    const AC = window.AudioContext || window.webkitAudioContext;
    try { ac = new AC({ latencyHint: 'interactive' }); } catch { ac = null; return null; }
    mestre = ac.createGain();
    mestre.gain.value = 0.5;
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 8; comp.ratio.value = 5;
    comp.attack.value = 0.003; comp.release.value = 0.2;
    mestre.connect(comp); comp.connect(ac.destination);
    ac.addEventListener?.('statechange', despejar);
    ruidoBuf = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.6), ac.sampleRate);
    const d = ruidoBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ac;
  }

  // ---------------- vozes (polifonia limitada) ----------------
  function abrirVoz(t, dur) {
    const agora = ac.currentTime;
    vozes = vozes.filter((v) => v.fim > agora);
    // rouba só vozes que já começaram (uma canção agendada inteira não pode calar as próprias notas futuras)
    const soando = () => vozes.filter((v) => v.inicio <= agora + 0.02);
    let tocandoAgora = soando();
    while (tocandoAgora.length >= MAX_VOZES) {
      const velha = tocandoAgora.shift();
      calarVoz(velha, agora);
      vozes = vozes.filter((v) => v !== velha);
    }
    const g = ac.createGain();
    g.gain.value = 1;
    g.connect(mestre);
    const v = { g, inicio: t, fim: t + dur + 0.1, fontes: [] };
    vozes.push(v);
    return v;
  }
  function calarVoz(v, agora) {
    try {
      v.g.gain.cancelScheduledValues(agora);
      v.g.gain.setValueAtTime(v.g.gain.value, agora);
      v.g.gain.linearRampToValueAtTime(0, agora + 0.04);
      v.fontes.forEach((f) => { try { f.stop(agora + 0.06); } catch { /* já parou */ } });
      setTimeout(() => { try { v.g.disconnect(); } catch { /* ok */ } }, 200);
    } catch { /* nunca quebra o jogo por causa de som */ }
  }

  /** envelope: 0 → pico em `ataque` → decai até ~0 em `dur` → 0 (rampas, sem estalo) */
  function envelope(g, t, { pico, ataque = 0.005, dur, sustenta = 0 }) {
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(pico, t + ataque);
    if (sustenta > 0) g.gain.setValueAtTime(pico, t + ataque + sustenta);
    g.gain.exponentialRampToValueAtTime(0.0005, t + Math.max(dur, ataque + sustenta + 0.02));
    g.gain.linearRampToValueAtTime(0, t + Math.max(dur, ataque + sustenta + 0.02) + 0.02);
  }

  function oscilador(v, { tipo = 'sine', f, f2 = null, t, dur, pico, ataque, sustenta, filtro = null, vibrato = 0 }) {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + Math.min(dur, 0.6));
    if (vibrato) {
      const lfo = ac.createOscillator(); const lg = ac.createGain();
      lfo.frequency.value = 5.2; lg.gain.setValueAtTime(0, t);
      lg.gain.linearRampToValueAtTime(f * vibrato, t + 0.25);
      lfo.connect(lg); lg.connect(o.frequency);
      lfo.start(t); lfo.stop(t + dur + 0.05);
      v.fontes.push(lfo); agendadas++;
    }
    envelope(g, t, { pico, ataque, dur, sustenta });
    let saida = o;
    if (filtro) {
      const bq = ac.createBiquadFilter();
      bq.type = filtro.tipo || 'lowpass'; bq.frequency.value = filtro.f; bq.Q.value = filtro.q || 0.7;
      o.connect(bq); saida = bq;
    }
    saida.connect(g); g.connect(v.g);
    o.start(t); o.stop(t + dur + 0.05);
    v.fontes.push(o); agendadas++;
  }

  function ruido(v, { t, dur, pico, f, q = 1, tipo = 'bandpass', ataque = 0.002, f2 = null }) {
    const s = ac.createBufferSource(); s.buffer = ruidoBuf; s.loop = true;
    const bq = ac.createBiquadFilter(); bq.type = tipo; bq.Q.value = q;
    bq.frequency.setValueAtTime(f, t);
    if (f2) bq.frequency.exponentialRampToValueAtTime(f2, t + dur);
    const g = ac.createGain();
    envelope(g, t, { pico, ataque, dur });
    s.connect(bq); bq.connect(g); g.connect(v.g);
    s.start(t); s.stop(t + dur + 0.05);
    v.fontes.push(s); agendadas++;
  }

  // ---------------- timbres ----------------
  const TIMBRES = {
    xilofone(v, f, t, dur, vol) {
      const d = Math.max(0.5, Math.min(1.1, dur + 0.3));
      oscilador(v, { tipo: 'sine', f, t, dur: d, pico: 0.42 * vol, ataque: 0.003 });
      oscilador(v, { tipo: 'sine', f: f * 3.93, t, dur: 0.09, pico: 0.12 * vol, ataque: 0.002 });
      oscilador(v, { tipo: 'triangle', f: f * 2, t, dur: d * 0.35, pico: 0.06 * vol, ataque: 0.003 });
      ruido(v, { t, dur: 0.03, pico: 0.05 * vol, f: 2500, q: 0.8 });
    },
    piano(v, f, t, dur, vol) {
      const d = Math.max(0.7, Math.min(1.6, dur + 0.5));
      oscilador(v, { tipo: 'triangle', f, t, dur: d, pico: 0.36 * vol, ataque: 0.004, filtro: { f: 3200 } });
      oscilador(v, { tipo: 'sine', f: f * 2.0, t, dur: d * 0.6, pico: 0.12 * vol, ataque: 0.004 });
      oscilador(v, { tipo: 'square', f: f * 1.002, t, dur: 0.18, pico: 0.035 * vol, ataque: 0.004, filtro: { f: 2200 } });
    },
    sininho(v, f, t, dur, vol) {
      const F = f * 2;
      const d = Math.max(1.1, dur + 0.9);
      oscilador(v, { tipo: 'sine', f: F, t, dur: d, pico: 0.24 * vol, ataque: 0.002 });
      oscilador(v, { tipo: 'sine', f: F * 2.76, t, dur: d * 0.45, pico: 0.08 * vol, ataque: 0.002 });
      oscilador(v, { tipo: 'sine', f: F * 5.4, t, dur: d * 0.2, pico: 0.04 * vol, ataque: 0.002 });
    },
    flauta(v, f, t, dur, vol) {
      const sus = Math.max(0.12, dur - 0.1);
      const d = sus + 0.25;
      oscilador(v, { tipo: 'sine', f, t, dur: d, pico: 0.34 * vol, ataque: 0.07, sustenta: sus, vibrato: 0.006 });
      oscilador(v, { tipo: 'triangle', f: f * 2, t, dur: d, pico: 0.03 * vol, ataque: 0.09, sustenta: sus });
      ruido(v, { t, dur: d, pico: 0.018 * vol, f: f * 3, q: 1.5, ataque: 0.05 });
    },
    tambor(v, f, t, dur, vol) {
      oscilador(v, { tipo: 'sine', f: 160, f2: 52, t, dur: 0.45, pico: 0.9 * vol, ataque: 0.003 });
      oscilador(v, { tipo: 'triangle', f: 240, f2: 110, t, dur: 0.12, pico: 0.22 * vol, ataque: 0.002 });
      ruido(v, { t, dur: 0.07, pico: 0.12 * vol, f: 900, q: 0.7, tipo: 'lowpass' });
    },
    caixa(v, f, t, dur, vol) {
      ruido(v, { t, dur: 0.2, pico: 0.38 * vol, f: 2600, q: 0.6, tipo: 'highpass' });
      oscilador(v, { tipo: 'triangle', f: 230, f2: 170, t, dur: 0.11, pico: 0.3 * vol, ataque: 0.002 });
    },
    chocalho(v, f, t, dur, vol) {
      ruido(v, { t, dur: 0.1, pico: 0.22 * vol, f: 7000, q: 1.2, ataque: 0.012 });
      ruido(v, { t: t + 0.09, dur: 0.14, pico: 0.3 * vol, f: 6500, q: 1.2, ataque: 0.015 });
    },
    sino(v, f, t, dur, vol) {
      // sino de verdade: parciais inarmônicos (proporções do sino de Risset), os graves soando por mais
      // tempo que os agudos, e um par levemente desafinado (o "uóóóm" que bate devagar)
      const base = 1180;
      const PARCIAIS = [
        // [proporção, desvio em Hz, amplitude relativa, duração relativa]
        [0.56, 0, 1.0, 1.0], [0.56, 1.0, 0.67, 0.9], [0.92, 0, 1.0, 0.65], [0.92, 1.7, 1.0, 0.55],
        [1.19, 0, 1.3, 0.33], [1.7, 0, 0.9, 0.35], [2.0, 0, 0.75, 0.25], [2.74, 0, 0.6, 0.2],
        [3.0, 0, 0.5, 0.15], [3.76, 0, 0.35, 0.1], [4.07, 0, 0.4, 0.075],
      ];
      const D = 2.5;
      PARCIAIS.forEach(([r, dhz, a, d]) => {
        oscilador(v, { tipo: 'sine', f: base * r + dhz, t, dur: Math.max(0.12, D * d), pico: 0.045 * a * vol, ataque: 0.0015 });
      });
      ruido(v, { t, dur: 0.025, pico: 0.05 * vol, f: 5200, q: 1.2 }); // a batida do badalo
    },
    palmas(v, f, t, dur, vol) {
      [0, 0.011, 0.023].forEach((d) => ruido(v, { t: t + d, dur: 0.02, pico: 0.3 * vol, f: 1300, q: 1.1 }));
      ruido(v, { t: t + 0.034, dur: 0.16, pico: 0.32 * vol, f: 1200, q: 1 });
    },
    elefante(v, f, t, dur, vol) {
      // "fuuuum!" da tromba: serrote grave que sobe e desce, filtrado
      const base = f || 140;
      const o = { tipo: 'sawtooth', t, dur: 0.75, pico: 0.22 * vol, ataque: 0.05, filtro: { tipo: 'lowpass', f: 900, q: 2 } };
      oscilador(v, { ...o, f: base, f2: base * 1.35 });
      oscilador(v, { ...o, f: base * 1.01, f2: base * 1.3, pico: 0.1 * vol });
    },
    passarinho(v, f, t, dur, vol) {
      const base = f || 2600;
      [0, 0.13, 0.26].forEach((d, i) => oscilador(v, { tipo: 'sine', f: base * (1 + i * 0.04), f2: base * 1.45, t: t + d, dur: 0.09, pico: 0.16 * vol, ataque: 0.004 }));
    },
  };

  /** duração (s) que cada timbre ocupa, para a polifonia */
  const OCUPA = { tambor: 0.5, caixa: 0.25, chocalho: 0.25, palmas: 0.2, sino: 2.6, elefante: 0.8, passarinho: 0.4, sininho: 1.6 };

  function agendar(timbre, midi, quando, dur, vol) {
    try {
      const t = ac.currentTime + 0.01 + Math.max(0, quando);
      const v = abrirVoz(t, OCUPA[timbre] ?? Math.max(0.6, dur + 0.6));
      const f = (timbre === 'elefante' || timbre === 'passarinho') ? (midi ? hz(midi) : 0) : hz(midi);
      TIMBRES[timbre](v, f, t, dur, Math.max(0, Math.min(1.2, vol)));
    } catch (e) { /* nunca quebra o jogo por causa de som */ }
  }

  /** notas que esperavam o contexto retomar: toca as que ainda estão no tempo, descarta as atrasadas */
  function despejar() {
    if (!ac || ac.state !== 'running' || !pendentes.length) return;
    const agora = performance.now() / 1000;
    const lista = pendentes;
    pendentes = [];
    for (const p of lista) {
      const atraso = agora - p.quer;
      if (atraso > ATRASO_MAX) { descartadas++; continue; }
      agendar(p.timbre, p.midi, Math.max(0, -atraso), p.dur, p.vol);
    }
  }
  function retomar() {
    if (!ac || ac.state === 'closed') return;
    try { ac.resume().then(despejar, () => {}); } catch { /* ok */ }
  }

  return {
    /** cria/retoma o AudioContext (chamar no pointerdown) */
    destravar() {
      if (!garantir()) return;
      if (ac.state !== 'running') retomar();
    },

    tocar(timbre, midi = 60, { quando = 0, dur = 0.4, vol = 1 } = {}) {
      if (!garantir()) return;
      if (!TIMBRES[timbre]) return;
      if (ac.state !== 'running') {
        // contexto suspenso (ainda sem gesto, ou o sistema pausou): enquanto ele está parado o relógio
        // do áudio não anda, e notas agendadas nele sairiam todas juntas ao retomar. Então a nota espera
        // com a hora "de parede" em que deveria soar; ao retomar, só as que ainda estão no tempo tocam.
        if (pendentes.length < 64) pendentes.push({ timbre, midi, dur, vol, quer: performance.now() / 1000 + Math.max(0, quando) });
        else descartadas++;
        retomar();
        return;
      }
      agendar(timbre, midi, quando, dur, vol);
    },

    /** cala tudo (rampa curta) */
    parar() {
      descartadas += pendentes.length;
      pendentes = [];
      if (!ac) return;
      const agora = ac.currentTime;
      vozes.forEach((v) => calarVoz(v, agora));
      vozes = [];
    },

    destruir() {
      this.parar();
      fechado = true;
      const c = ac;
      ac = null;
      if (c) setTimeout(() => { c.close?.().catch(() => {}); }, 120);
    },

    /** para o teste automático */
    estatisticas() { return { criado: !!ac, estado: ac?.state ?? null, agendadas, vozes: vozes.length, pendentes: pendentes.length, descartadas, mudo: MUDO }; },
  };
}
