// A Amora "viva": a ilustração WebP (não é redesenhada) animada por transformações e troca de camadas.
//
// Camadas (mesmo enquadramento 614×763): base, falando (boca aberta) e piscando (olhos fechados).
// A camada "piscando" é recortada só na faixa dos olhos, então dá para fechar os olhos E abrir a boca
// ao mesmo tempo (bocejo). Por cima ficam a sobreposição (canvas de espuma, gotas...) e os enfeites,
// tudo no mesmo sistema de coordenadas da arte, para acompanhar a respiração e os pulos.
//
//   const amora = criarAmora(escopo, { som, visual });
//   cena.append(amora.el); amora.tamanho(320);
//   await amora.pulinho(); amora.latir('Au au!'); amora.aplicarVisual({ laco: 'azul' });

import { ANCORAS, GAVETAS, desenharEnfeite } from './desenhos.js';
import { aleatorio, fim, limitar } from './utilitarios.js';

export const ARTE_W = 614;
export const ARTE_H = 763;
const ARQ = {
  base: 'assets/chars/amora.webp',
  piscando: 'assets/chars/amora_piscando.webp',
  falando: 'assets/chars/amora_falando.webp',
};
const ORDEM_ENFEITES = ['coleira', 'bandana', 'oculos', 'laco', 'chapeu'];

// máscara do corpo (canal alfa da arte, em resolução reduzida), compartilhada entre as cenas
const MW = 154, MH = 191;
let mascaraPromessa = null;
let mascara = null; // Uint8Array MW*MH (1 = corpo)
function carregarMascara() {
  if (mascaraPromessa) return mascaraPromessa;
  mascaraPromessa = new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement('canvas'); c.width = MW; c.height = MH;
        const g = c.getContext('2d', { willReadFrequently: true });
        g.drawImage(img, 0, 0, MW, MH);
        const d = g.getImageData(0, 0, MW, MH).data;
        mascara = new Uint8Array(MW * MH);
        for (let i = 0; i < MW * MH; i++) mascara[i] = d[i * 4 + 3] > 140 ? 1 : 0;
      } catch { mascara = null; }
      resolve(mascara);
    };
    img.onerror = () => resolve(null);
    img.src = ARQ.base;
  });
  return mascaraPromessa;
}
/** o ponto (em pixels da arte) cai no corpo da Amora? Sem máscara, usa uma elipse aproximada. */
export function noCorpo(x, y) {
  if (mascara) {
    const mx = Math.floor((x / ARTE_W) * MW), my = Math.floor((y / ARTE_H) * MH);
    if (mx < 0 || my < 0 || mx >= MW || my >= MH) return false;
    return mascara[my * MW + mx] === 1;
  }
  const cab = ((x - 390) / 220) ** 2 + ((y - 300) / 190) ** 2 <= 1;
  const corpo = ((x - 320) / 200) ** 2 + ((y - 600) / 160) ** 2 <= 1;
  return cab || corpo;
}
export function imagemDaArte() {
  const img = new Image();
  img.src = ARQ.base;
  return img;
}

const pct = (x, y) => ({ left: `${(x / ARTE_W) * 100}%`, top: `${(y / ARTE_H) * 100}%` });

/** acha o item do enfeite pelo id salvo */
export function itemDoEnfeite(gaveta, id) { return (GAVETAS[gaveta] || []).find((i) => i.id === id) || null; }

export function criarAmora(escopo, { som, visual = {}, enfeites = true, classe = '' } = {}) {
  const el = document.createElement('div');
  el.className = `amo-amora ${classe}`.trim();
  el.innerHTML = `
    <div class="amo-mover">
      <div class="amo-sombra"></div>
      <div class="amo-pulo">
        <div class="amo-vira">
          <div class="amo-giro">
            <div class="amo-respira">
              <img class="amo-camada base" alt="" draggable="false" src="${ARQ.base}">
              <img class="amo-camada falando" alt="" draggable="false" src="${ARQ.falando}">
              <img class="amo-camada piscando" alt="" draggable="false" src="${ARQ.piscando}">
              <div class="amo-sobre"><div class="amo-enfeites"></div></div>
            </div>
          </div>
        </div>
      </div>
      <div class="amo-fala-ancora"></div>
    </div>`;
  const $ = (s) => el.querySelector(s);
  const mover = $('.amo-mover'), pulo = $('.amo-pulo'), vira = $('.amo-vira'), giro = $('.amo-giro');
  const respira = $('.amo-respira'), sobre = $('.amo-sobre'), enfeitesEl = $('.amo-enfeites');
  const sombra = $('.amo-sombra'), falaAncora = $('.amo-fala-ancora');
  respira.style.animationDelay = `-${aleatorio(0, 3).toFixed(2)}s`;
  carregarMascara();

  let altura = 300;
  let ocupada = 0;        // contador de animações em andamento (o "ocioso" espera)
  let olhosPresos = false;
  let bocaPresa = false;
  const animAtual = new Map();

  /** anima um elemento cancelando a animação anterior dele (sem acumular) */
  function animar(alvo, quadros, opcoes) {
    animAtual.get(alvo)?.cancel();
    const a = alvo.animate(quadros, { easing: 'cubic-bezier(.34,1.3,.64,1)', ...opcoes });
    animAtual.set(alvo, a);
    return a;
  }
  async function tarefa(fn) {
    ocupada++;
    try { return await fn(); } finally { ocupada = Math.max(0, ocupada - 1); }
  }

  // ---------------- olhos e boca ----------------
  function olhos(fechados) { el.classList.toggle('olhos-fechados', !!fechados); }
  function boca(aberta) { el.classList.toggle('boca-aberta', !!aberta); }
  function piscar() {
    if (!escopo.vivo) return;
    if (!olhosPresos) {
      olhos(true);
      escopo.depois(120, () => { if (!olhosPresos) olhos(false); });
      if (Math.random() < 0.2) escopo.depois(260, () => { if (!olhosPresos) { olhos(true); escopo.depois(110, () => !olhosPresos && olhos(false)); } });
    }
    escopo.depois(aleatorio(2000, 5600), piscar);
  }
  escopo.depois(aleatorio(600, 2200), piscar);

  function segurarOlhos(fechados) { olhosPresos = !!fechados; olhos(fechados); }
  function segurarBoca(aberta) { bocaPresa = !!aberta; boca(aberta); }

  /** mexe a boca por `ms` */
  function falar(ms = 700) {
    const fimT = performance.now() + ms;
    const mexer = () => {
      if (bocaPresa) return;
      if (performance.now() > fimT) { boca(false); return; }
      el.classList.toggle('boca-aberta');
      escopo.depois(aleatorio(90, 170), mexer);
    };
    mexer();
  }

  // ---------------- balão da Amora (ícone ou "Au au!") ----------------
  let balao = null;
  function dizer(conteudo, { ms = 1800, classe: cl = '' } = {}) {
    balao?.remove();
    const b = document.createElement('div');
    b.className = `amo-fala ${cl}`.trim();
    if (typeof conteudo === 'string' && conteudo.trim().startsWith('<')) b.innerHTML = conteudo;
    else b.textContent = conteudo;
    falaAncora.style.left = '';
    falaAncora.append(b);
    balao = b;
    ajustarBalao(b);
    // de novo depois que a animação de entrada (e algum pulo dela) assentar
    escopo.depois(380, () => { if (balao === b) ajustarBalao(b, false); });
    if (ms > 0) escopo.depois(ms, () => { if (balao === b) { b.classList.add('saindo'); escopo.depois(240, () => b.remove()); balao = null; } });
    return b;
  }
  /** mantém o balão dentro do palco: vira para o outro lado da cabeça ou quebra a linha */
  function ajustarBalao(b, inicio = true) {
    const palco = el.closest('.amo-palco');
    if (!palco) return;
    const p = palco.getBoundingClientRect();
    // mede sem a animação de entrada (que encolhe o balão e engana a medida)
    if (!b.classList.contains('esq') && !b.classList.contains('quebra')) falaAncora.style.left = '';
    const anim = b.style.animation;
    if (inicio) b.style.animation = 'none';
    let r = b.getBoundingClientRect();
    if (r.right > p.right - 6) {
      falaAncora.style.left = '20%';
      b.classList.add('esq');
      r = b.getBoundingClientRect();
      if (r.left < p.left + 6) {
        b.classList.remove('esq');
        falaAncora.style.left = '';
        b.classList.add('quebra');
        b.style.maxWidth = `${Math.max(90, p.right - b.getBoundingClientRect().left - 8)}px`;
      }
    }
    r = b.getBoundingClientRect();
    if (r.top < p.top + 4) b.style.marginTop = `${p.top + 4 - r.top}px`;
    if (inicio) b.style.animation = anim;
  }
  function calar() { if (balao) { balao.remove(); balao = null; } }

  function latir(texto = 'Au au!', { ms = 1500 } = {}) {
    som?.tocar('latido');
    falar(520);
    dizer(texto, { ms });
    animar(giro, [
      { transform: 'none' },
      { transform: 'rotate(-3deg) scale(1.03, .97)', offset: 0.25 },
      { transform: 'rotate(2deg) scale(.98, 1.03)', offset: 0.55 },
      { transform: 'none' },
    ], { duration: 460 });
  }

  // ---------------- partículas presas à Amora (corações, brilhos, gotas) ----------------
  let vivas = 0;
  function particula(tipo, x, y, { dx = 0, dy = -80, dur = 1100, atraso = 0, tam = 1, girar = 0 } = {}) {
    if (vivas > 60) return;
    const p = document.createElement('div');
    p.className = `amo-particula ${tipo}`;
    Object.assign(p.style, pct(x, y));
    p.style.setProperty('--tam', String(tam));
    sobre.append(p);
    vivas++;
    const a = p.animate([
      { transform: `translate(-50%,-50%) scale(.2) rotate(0deg)`, opacity: 0 },
      { transform: `translate(calc(-50% + ${dx * 0.3}px), calc(-50% + ${dy * 0.3}px)) scale(1.1) rotate(${girar * 0.3}deg)`, opacity: 1, offset: 0.25 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.8) rotate(${girar}deg)`, opacity: 0 },
    ], { duration: dur, delay: atraso, easing: 'cubic-bezier(.22,.9,.3,1)', fill: 'both' });
    a.onfinish = () => { p.remove(); vivas--; };
    a.oncancel = () => { p.remove(); vivas--; };
  }
  function coracoes(n = 5, { x = 400, y = 200 } = {}) {
    for (let i = 0; i < n; i++) {
      particula('coracao', x + aleatorio(-90, 90), y + aleatorio(-30, 40),
        { dx: aleatorio(-40, 40), dy: -aleatorio(70, 140), dur: aleatorio(1000, 1500), atraso: i * 90, tam: aleatorio(0.8, 1.25), girar: aleatorio(-30, 30) });
    }
  }
  function brilhos(x, y, n = 2) {
    for (let i = 0; i < n; i++) {
      particula('brilho', x + aleatorio(-20, 20), y + aleatorio(-20, 20),
        { dx: aleatorio(-30, 30), dy: -aleatorio(20, 60), dur: aleatorio(600, 900), atraso: i * 60, tam: aleatorio(0.6, 1.1), girar: aleatorio(-90, 90) });
    }
  }

  // ---------------- movimentos ----------------
  const h = () => altura;

  function pulinho({ vezes = 1, alto = 0.12, dur = 520 } = {}) {
    return tarefa(async () => {
      for (let i = 0; i < vezes && escopo.vivo; i++) {
        const y = -h() * alto;
        animar(giro, [
          { transform: 'scale(1,1)' },
          { transform: 'scale(1.08,.9)', offset: 0.18 },  // antecipação (agacha)
          { transform: 'scale(.94,1.08)', offset: 0.38 },
          { transform: 'scale(1,1)', offset: 0.62 },
          { transform: 'scale(1.1,.9)', offset: 0.82 },   // aterrissa (amassa)
          { transform: 'scale(1,1)' },
        ], { duration: dur, easing: 'ease-in-out' });
        animar(sombra, [
          { transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.7)', opacity: 0.5, offset: 0.5 }, { transform: 'scale(1)', opacity: 1 },
        ], { duration: dur, easing: 'ease-in-out' });
        await fim(animar(pulo, [
          { transform: 'translateY(0)' },
          { transform: 'translateY(0)', offset: 0.18 },
          { transform: `translateY(${y}px)`, offset: 0.5, easing: 'cubic-bezier(.4,0,1,1)' },
          { transform: 'translateY(0)', offset: 0.82 },
          { transform: 'translateY(0)' },
        ], { duration: dur, easing: 'cubic-bezier(0,0,.4,1)' }));
      }
    });
  }

  function abanar(ms = 1200) {
    return tarefa(async () => {
      const rabo = document.createElement('div');
      rabo.className = 'amo-rabo-linhas';
      rabo.innerHTML = '<svg viewBox="0 0 60 60"><path d="M8 16 Q4 30 10 44 M20 8 Q14 30 22 52" fill="none" stroke="#3B2440" stroke-width="5" stroke-linecap="round"/></svg>';
      Object.assign(rabo.style, pct(4, 520));
      sobre.append(rabo);
      const n = Math.max(2, Math.round(ms / 260));
      const quadros = [{ transform: 'none' }];
      for (let i = 0; i < n; i++) quadros.push({ transform: `rotate(${i % 2 ? 2.2 : -2.2}deg) translateX(${i % 2 ? 1 : -1}%)` });
      quadros.push({ transform: 'none' });
      await fim(animar(giro, quadros, { duration: ms, easing: 'ease-in-out' }));
      rabo.remove();
    });
  }

  function festa() {
    return tarefa(async () => {
      coracoes(7);
      som?.tocar('latido');
      falar(800);
      await pulinho({ vezes: 2, alto: 0.14 });
      await girarNoLugar();
      coracoes(5);
      await pulinho({ vezes: 1, alto: 0.1 });
    });
  }

  function girarNoLugar() {
    return tarefa(async () => {
      animar(pulo, [{ transform: 'translateY(0)' }, { transform: `translateY(${-h() * 0.06}px)`, offset: 0.5 }, { transform: 'translateY(0)' }], { duration: 700, easing: 'ease-in-out' });
      await fim(animar(vira, [
        { transform: 'scaleX(1)' }, { transform: 'scaleX(-1)', offset: 0.35 }, { transform: 'scaleX(-1)', offset: 0.5 }, { transform: 'scaleX(1)', offset: 0.85 }, { transform: 'scaleX(1)' },
      ], { duration: 700, easing: 'ease-in-out' }));
    });
  }

  function eca() {
    return tarefa(async () => {
      segurarOlhos(true);
      dizer('<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="#C6E34A" stroke="#3B2440" stroke-width="4"/><path d="M18 26 L26 30 L18 34 M46 26 L38 30 L46 34" fill="none" stroke="#3B2440" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 46 Q26 40 32 46 Q38 52 44 46" fill="none" stroke="#3B2440" stroke-width="4" stroke-linecap="round"/></svg>', { ms: 1700, classe: 'icone' });
      await fim(animar(giro, [
        { transform: 'none' },
        { transform: 'translateX(-6%) rotate(-9deg) scale(1.02,.97)', offset: 0.25 },
        { transform: 'translateX(-6%) rotate(-5deg)', offset: 0.4 },
        { transform: 'translateX(-6%) rotate(-11deg)', offset: 0.52 },
        { transform: 'translateX(-6%) rotate(-5deg)', offset: 0.64 },
        { transform: 'translateX(-6%) rotate(-10deg)', offset: 0.76 },
        { transform: 'none' },
      ], { duration: 1500, easing: 'ease-in-out' }));
      segurarOlhos(false);
    });
  }

  /** come: abaixa a cabeça para a tigela (que fica à direita, no chão) várias vezes, boca abrindo */
  function comer(vezes = 4) {
    return tarefa(async () => {
      for (let i = 0; i < vezes && escopo.vivo; i++) {
        boca(true);
        escopo.depois(180, () => boca(false));
        await fim(animar(giro, [
          { transform: 'none' },
          { transform: 'translateY(5%) rotate(9deg) scale(1.03,.95)', offset: 0.45 },
          { transform: 'translateY(4%) rotate(7deg) scale(1.02,.96)', offset: 0.6 },
          { transform: 'none' },
        ], { duration: 420, easing: 'ease-in-out' }));
      }
    });
  }

  function sacudir() {
    return tarefa(async () => {
      segurarOlhos(true);
      const quadros = [];
      const n = 12;
      for (let i = 0; i <= n; i++) {
        const amp = (1 - i / n) * 11;
        quadros.push({ transform: `rotate(${i % 2 ? amp : -amp}deg) scale(${1 + (1 - i / n) * 0.03}, ${1 - (1 - i / n) * 0.03})` });
      }
      await fim(animar(giro, quadros, { duration: 1100, easing: 'linear' }));
      segurarOlhos(false);
    });
  }

  function inclinar(graus = 8, ms = 900) {
    return tarefa(() => fim(animar(giro, [
      { transform: 'none' }, { transform: `rotate(${graus}deg)`, offset: 0.3 }, { transform: `rotate(${graus}deg)`, offset: 0.7 }, { transform: 'none' },
    ], { duration: ms, easing: 'ease-in-out' })));
  }

  function carinho() {
    return tarefa(async () => {
      segurarOlhos(true);
      coracoes(4, { y: 220 });
      await fim(animar(giro, [
        { transform: 'none' },
        { transform: 'scale(1.05,.94) rotate(-3deg)', offset: 0.3 },
        { transform: 'scale(1.03,.96) rotate(3deg)', offset: 0.6 },
        { transform: 'none' },
      ], { duration: 900, easing: 'ease-in-out' }));
      segurarOlhos(false);
    });
  }

  function sentar() {
    return tarefa(async () => {
      // levanta (estica), espera um instante e senta com um amassadinho
      await fim(animar(giro, [
        { transform: 'none' },
        { transform: 'translateY(-6%) scale(.95,1.08)', offset: 0.3 },
        { transform: 'translateY(-6%) scale(.95,1.08)', offset: 0.5 },
        { transform: 'translateY(2%) scale(1.1,.88)', offset: 0.75 },
        { transform: 'none' },
      ], { duration: 1100, easing: 'ease-in-out' }));
    });
  }

  function rolar() {
    return tarefa(async () => {
      const alto = -h() * 0.08;
      animar(pulo, [
        { transform: 'translate(0,0)' }, { transform: `translate(-12%, ${alto}px)`, offset: 0.5 }, { transform: 'translate(0,0)' },
      ], { duration: 1100, easing: 'ease-in-out' });
      await fim(animar(giro, [
        { transform: 'rotate(0deg) scale(1)' },
        { transform: 'rotate(0deg) scale(1.08,.9)', offset: 0.12 },
        { transform: 'rotate(-180deg) scale(.9)', offset: 0.5 },
        { transform: 'rotate(-360deg) scale(1.08,.92)', offset: 0.88 },
        { transform: 'rotate(-360deg) scale(1)' },
      ], { duration: 1100, easing: 'ease-in-out' }));
    });
  }

  /** dá a pata: a patinha sobe da frente dela até a mão da criança */
  function pata() {
    return tarefa(async () => {
      const p = document.createElement('div');
      p.className = 'amo-patinha';
      p.innerHTML = '<svg viewBox="0 0 80 120"><path d="M16 120 Q10 80 12 46 Q14 12 40 10 Q68 10 68 46 Q70 82 64 120 Z" fill="#F7EBDD" stroke="#3B2440" stroke-width="5" stroke-linejoin="round"/><path d="M22 52 Q24 24 40 22" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/><ellipse cx="40" cy="34" rx="12" ry="9" fill="#F7A8C8"/><circle cx="24" cy="20" r="5" fill="#F7A8C8"/><circle cx="40" cy="14" r="5" fill="#F7A8C8"/><circle cx="56" cy="20" r="5" fill="#F7A8C8"/></svg>';
      Object.assign(p.style, pct(462, 700));
      sobre.append(p);
      const mao = document.createElement('div');
      mao.className = 'amo-mao';
      mao.innerHTML = '<svg viewBox="0 0 100 100"><path d="M30 92 L28 54 Q20 44 18 30 Q18 22 24 24 Q30 28 32 40 L32 14 Q32 6 39 6 Q45 6 45 14 L46 36 L47 10 Q47 2 54 3 Q60 4 60 12 L60 36 L62 16 Q63 9 69 10 Q75 11 74 19 L72 44 L74 30 Q76 24 81 26 Q86 28 84 36 L78 64 Q74 82 70 92 Z" fill="#F2C7A5" stroke="#3B2440" stroke-width="5" stroke-linejoin="round"/></svg>';
      Object.assign(mao.style, pct(600, 440));
      sobre.append(mao);
      mao.animate([
        { transform: 'translate(-50%,-50%) rotate(-10deg) scale(.3)', opacity: 0 },
        { transform: 'translate(-50%,-50%) rotate(-25deg) scale(1)', opacity: 1, offset: 0.25 },
        { transform: 'translate(-58%,-48%) rotate(-32deg) scale(1)', opacity: 1, offset: 0.55 },
        { transform: 'translate(-50%,-50%) rotate(-25deg) scale(1)', opacity: 1, offset: 0.8 },
        { transform: 'translate(-50%,-50%) rotate(-10deg) scale(.3)', opacity: 0 },
      ], { duration: 1500, easing: 'ease-in-out' }).onfinish = () => mao.remove();
      escopo.depois(700, () => { coracoes(2, { x: 540, y: 400 }); som?.tocar('pop'); });
      animar(giro, [{ transform: 'none' }, { transform: 'rotate(-6deg) translateX(-2%)', offset: 0.3 }, { transform: 'rotate(-6deg) translateX(-2%)', offset: 0.8 }, { transform: 'none' }], { duration: 1500, easing: 'ease-in-out' });
      await fim(p.animate([
        { transform: 'translate(-50%,-40%) rotate(0deg) scaleY(.4)', opacity: 0 },
        { transform: 'translate(-50%,-92%) rotate(38deg) scaleY(1)', opacity: 1, offset: 0.3 },
        { transform: 'translate(-50%,-96%) rotate(44deg) scaleY(1)', opacity: 1, offset: 0.55 },
        { transform: 'translate(-50%,-92%) rotate(38deg) scaleY(1)', opacity: 1, offset: 0.8 },
        { transform: 'translate(-50%,-40%) rotate(0deg) scaleY(.4)', opacity: 0 },
      ], { duration: 1500, easing: 'cubic-bezier(.34,1.3,.64,1)' }));
      p.remove();
    });
  }

  function cheirar() {
    return tarefa(async () => {
      for (let i = 0; i < 3; i++) particula('fungada', 470 + i * 14, 340, { dx: 40 + i * 6, dy: -10, dur: 600, atraso: i * 240, tam: 0.8 });
      await fim(animar(giro, [
        { transform: 'none' },
        { transform: 'translateY(4%) rotate(10deg)', offset: 0.25 },
        { transform: 'translateY(3%) rotate(8deg)', offset: 0.4 },
        { transform: 'translateY(4%) rotate(11deg)', offset: 0.55 },
        { transform: 'translateY(3%) rotate(8deg)', offset: 0.7 },
        { transform: 'none' },
      ], { duration: 1300, easing: 'ease-in-out' }));
    });
  }

  function bocejar() {
    return tarefa(async () => {
      som?.tocar('bocejo');
      segurarOlhos(true);
      segurarBoca(true);
      await fim(animar(giro, [
        { transform: 'none' },
        { transform: 'scale(.97,1.06) rotate(-4deg)', offset: 0.4 },
        { transform: 'scale(.97,1.06) rotate(-4deg)', offset: 0.7 },
        { transform: 'none' },
      ], { duration: 1500, easing: 'ease-in-out' }));
      segurarBoca(false);
    });
  }

  /** vira para a esquerda (-1) ou direita (1) */
  function virar(lado = 1) { vira.style.transform = lado < 0 ? 'scaleX(-1)' : ''; }

  /** anda (com pulinhos) até deslocamento dx (px) a partir da posição atual */
  let posX = 0;
  function andarAte(x, { velocidade = 0.9 } = {}) {
    return tarefa(async () => {
      const dist = x - posX;
      if (Math.abs(dist) < 2) return;
      virar(dist < 0 ? -1 : 1);
      const passos = Math.max(2, Math.round(Math.abs(dist) / (h() * 0.32)));
      const dur = Math.abs(dist) / velocidade + 200;
      // corpinho quicando a cada passo
      const quadrosPulo = [];
      for (let i = 0; i <= passos * 2; i++) quadrosPulo.push({ transform: `translateY(${i % 2 ? -h() * 0.05 : 0}px)` });
      animar(pulo, quadrosPulo, { duration: dur, easing: 'ease-in-out' });
      const quadrosGiro = [];
      for (let i = 0; i <= passos * 2; i++) quadrosGiro.push({ transform: i % 2 ? 'rotate(-3deg) scale(.97,1.03)' : 'rotate(2deg) scale(1.03,.97)' });
      quadrosGiro[quadrosGiro.length - 1] = { transform: 'none' };
      animar(giro, quadrosGiro, { duration: dur, easing: 'ease-in-out' });
      const de = posX;
      posX = x;
      await fim(animar(mover, [
        { transform: `translateX(${de}px)` },
        { transform: `translateX(${de + dist * 0.06}px)`, offset: 0.12 },
        { transform: `translateX(${x}px)` },
      ], { duration: dur, easing: 'cubic-bezier(.45,0,.3,1)', fill: 'forwards' }));
    });
  }
  /** passinhos no lugar (passeio): devolve função que para */
  function andarNoLugar() {
    el.classList.add('andando');
    return () => el.classList.remove('andando');
  }

  // ---------------- ocioso: às vezes inclina a cabeça ou abana o rabo ----------------
  function ocioso() {
    if (!escopo.vivo) return;
    if (!ocupada && !el.classList.contains('quieta') && el.isConnected) {
      const r = Math.random();
      if (r < 0.45) inclinar(aleatorio(-6, 7), 1300);
      else if (r < 0.8) abanar(900);
    }
    escopo.depois(aleatorio(4500, 8500), ocioso);
  }
  escopo.depois(aleatorio(3000, 5000), ocioso);

  // ---------------- enfeites ----------------
  let visualAtual = {};
  function aplicarVisual(v = {}, { so = null, pular = null } = {}) {
    visualAtual = { ...v };
    enfeitesEl.replaceChildren();
    if (!enfeites) return;
    for (const g of ORDEM_ENFEITES) {
      if (so && !so.includes(g)) continue;
      if (pular && pular.includes(g)) continue;
      const id = v[g];
      if (!id) continue;
      if (g === 'laco' && v.chapeu && !(so && !so.includes('chapeu'))) continue; // o chapéu cobre o laço
      const item = itemDoEnfeite(g, id);
      if (!item) continue;
      const a = item.ancora || ANCORAS[g];
      const e = document.createElement('div');
      e.className = `amo-enfeite amo-enfeite-${g}`;
      e.dataset.gaveta = g;
      Object.assign(e.style, pct(a.x, a.y));
      e.style.width = `${(a.l / ARTE_W) * 100}%`;
      e.style.setProperty('--g', `${a.g}deg`);
      e.innerHTML = desenharEnfeite(g, item);
      enfeitesEl.append(e);
    }
  }
  function enfeiteNovo(gaveta) {
    const e = enfeitesEl.querySelector(`.amo-enfeite-${gaveta}`);
    if (!e) return;
    e.animate([
      { transform: 'translate(-50%,-50%) rotate(var(--g)) scale(.2)', opacity: 0 },
      { transform: 'translate(-50%,-50%) rotate(var(--g)) scale(1.25)', opacity: 1, offset: 0.55 },
      { transform: 'translate(-50%,-50%) rotate(var(--g)) scale(.92)', offset: 0.8 },
      { transform: 'translate(-50%,-50%) rotate(var(--g)) scale(1)' },
    ], { duration: 560, easing: 'ease-out' });
    const item = itemDoEnfeite(gaveta, visualAtual[gaveta]);
    const a = item?.ancora || ANCORAS[gaveta];
    brilhos(a.x, a.y, 4);
  }
  aplicarVisual(visual);

  // ---------------- medidas ----------------
  function tamanho(px) {
    altura = Math.max(80, px);
    el.style.setProperty('--amo-h', `${altura}px`);
  }
  /** pixels da arte -> coordenadas da tela (aproximado: ignora rotações momentâneas) */
  function paraTela(x, y) {
    const r = sobre.getBoundingClientRect();
    const virada = vira.style.transform.includes('-1');
    const fx = virada ? 1 - x / ARTE_W : x / ARTE_W;
    return { x: r.left + fx * r.width, y: r.top + (y / ARTE_H) * r.height };
  }
  /** coordenadas da tela -> pixels da arte */
  function deTela(cx, cy) {
    const r = sobre.getBoundingClientRect();
    const virada = vira.style.transform.includes('-1');
    let fx = (cx - r.left) / r.width;
    if (virada) fx = 1 - fx;
    return { x: fx * ARTE_W, y: ((cy - r.top) / r.height) * ARTE_H };
  }

  return {
    el, sobre, giro, pulo, mover, respira,
    get altura() { return altura; },
    get ocupada() { return ocupada > 0; },
    tamanho, paraTela, deTela, noCorpo, pct, animar, tarefa,
    olhos: segurarOlhos, boca: segurarBoca, falar, dizer, calar, latir,
    coracoes, brilhos, particula,
    pulinho, abanar, festa, girarNoLugar, eca, comer, sacudir, inclinar, carinho, sentar, rolar, pata, cheirar, bocejar,
    virar, andarAte, andarNoLugar,
    aplicarVisual, enfeiteNovo, get visual() { return visualAtual; },
    quieta(sim) { el.classList.toggle('quieta', !!sim); },
    dormindo(sim) { el.classList.toggle('dormindo', !!sim); segurarOlhos(!!sim); },
    limitar,
  };
}
