// Efeitos visuais: confete, estrelas voando, balançar, pulsar, pular, entrar com mola.
//
//   fx.confete(x?, y?, { quantidade })   -> explosão de confete (padrão: centro da tela)
//   fx.estrelas(el, { quantidade, para })-> estrelinhas saem do elemento (e voam até `para`, se dado)
//   fx.balancar(el)                       -> "não é esse" (suave)
//   fx.pulsar(el)                         -> pulsa até chamar a função devolvida (dica)
//   fx.pular(el), fx.entrar(el, atrasoMs)
//   fx.pararTudo()                        -> limpa (o núcleo chama ao trocar de tela)

import { icone } from './icones.js';

const CORES = ['#F0508A', '#FFC93C', '#3D6FD9', '#9CD66B', '#FF7A6B', '#A77BCB', '#8FD8E8'];
let canvas = null, c2d = null, particulas = [], raf = 0;
const elementosVivos = new Set();

function garantirCanvas() {
  if (canvas && canvas.isConnected) return;
  canvas = document.createElement('canvas');
  canvas.className = 'fx-canvas';
  document.body.append(canvas);
  c2d = canvas.getContext('2d');
  redimensionar();
}
function redimensionar() {
  if (!canvas) return;
  const dpr = Math.min(1.5, window.devicePixelRatio || 1); // confete não precisa de mais nitidez que isso
  canvas.width = window.innerWidth * dpr; canvas.height = window.innerHeight * dpr;
  c2d.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', redimensionar);

function animar() {
  c2d.clearRect(0, 0, canvas.width, canvas.height);
  const H = window.innerHeight;
  particulas = particulas.filter((p) => p.y < H + 40 && p.vida > 0);
  for (const p of particulas) {
    p.vx *= 0.985; p.vy = p.vy * 0.985 + 0.32; p.x += p.vx; p.y += p.vy;
    p.rot += p.vr; p.vida -= 1;
    const balanco = Math.cos(p.rot * 1.7);
    c2d.save();
    c2d.translate(p.x, p.y); c2d.rotate(p.rot);
    c2d.globalAlpha = Math.min(1, p.vida / 30);
    c2d.fillStyle = p.cor;
    if (p.forma === 0) c2d.fillRect(-p.t / 2, -p.t / 4 * balanco, p.t, p.t / 2 * balanco);
    else { c2d.beginPath(); c2d.ellipse(0, 0, p.t / 2.4, p.t / 2.4 * Math.abs(balanco) + 0.5, 0, 0, Math.PI * 2); c2d.fill(); }
    c2d.restore();
  }
  if (particulas.length) raf = requestAnimationFrame(animar);
  else { raf = 0; canvas.remove(); } // uma tela transparente por cima de tudo custa caro no celular, mesmo vazia
}

export const fx = {
  confete(x = window.innerWidth / 2, y = window.innerHeight / 3, { quantidade = 90 } = {}) {
    garantirCanvas();
    for (let i = 0; i < quantidade; i++) {
      const ang = Math.random() * Math.PI * 2;
      const vel = 5 + Math.random() * 10;
      particulas.push({
        x, y, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel - 7,
        rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
        t: 9 + Math.random() * 9, cor: CORES[i % CORES.length], forma: i % 3 === 0 ? 1 : 0,
        vida: 140 + Math.random() * 80,
      });
    }
    if (!raf) raf = requestAnimationFrame(animar);
  },

  /** chuva de confete vinda de cima */
  chuva({ quantidade = 120 } = {}) {
    garantirCanvas();
    const W = window.innerWidth;
    for (let i = 0; i < quantidade; i++) {
      particulas.push({
        x: Math.random() * W, y: -20 - Math.random() * 300, vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 3,
        rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.25, t: 9 + Math.random() * 8,
        cor: CORES[i % CORES.length], forma: i % 3 === 0 ? 1 : 0, vida: 400,
      });
    }
    if (!raf) raf = requestAnimationFrame(animar);
  },

  estrelas(alvo, { quantidade = 6, para = null } = {}) {
    if (!alvo) return;
    const r = alvo.getBoundingClientRect();
    const x0 = r.left + r.width / 2, y0 = r.top + r.height / 2;
    const destino = para ? (() => { const d = para.getBoundingClientRect(); return { x: d.left + d.width / 2, y: d.top + d.height / 2 }; })() : null;
    for (let i = 0; i < quantidade; i++) {
      const s = document.createElement('div');
      s.className = 'fx-estrela';
      s.innerHTML = icone('estrela');
      s.style.left = `${x0}px`; s.style.top = `${y0}px`;
      document.body.append(s);
      elementosVivos.add(s);
      const ang = (i / quantidade) * Math.PI * 2 + Math.random() * 0.5;
      const dist = 60 + Math.random() * 50;
      const meio = { x: Math.cos(ang) * dist, y: Math.sin(ang) * dist - 30 };
      const quadros = destino
        ? [
            { transform: 'translate(0,0) scale(.3) rotate(0deg)', opacity: 1 },
            { transform: `translate(${meio.x}px,${meio.y}px) scale(1) rotate(120deg)`, opacity: 1, offset: 0.4 },
            { transform: `translate(${destino.x - x0}px,${destino.y - y0}px) scale(.5) rotate(300deg)`, opacity: 0.9 },
          ]
        : [
            { transform: 'translate(0,0) scale(.3) rotate(0deg)', opacity: 1 },
            { transform: `translate(${meio.x}px,${meio.y}px) scale(1.05) rotate(140deg)`, opacity: 1, offset: 0.55 },
            { transform: `translate(${meio.x * 1.25}px,${meio.y * 1.25 + 40}px) scale(.4) rotate(220deg)`, opacity: 0 },
          ];
      const a = s.animate(quadros, { duration: destino ? 900 + i * 40 : 800, easing: 'cubic-bezier(.22,.9,.3,1)', fill: 'forwards', delay: i * 25 });
      a.onfinish = () => { s.remove(); elementosVivos.delete(s); };
    }
  },

  balancar(e) {
    if (!e) return;
    e.classList.remove('fx-balancar'); void e.offsetWidth; e.classList.add('fx-balancar');
    setTimeout(() => e.classList.remove('fx-balancar'), 520);
  },

  pulsar(e) {
    if (!e) return () => {};
    e.classList.add('fx-pulsar');
    return () => e.classList.remove('fx-pulsar');
  },

  pular(e) {
    if (!e) return;
    e.classList.remove('fx-pular'); void e.offsetWidth; e.classList.add('fx-pular');
    setTimeout(() => e.classList.remove('fx-pular'), 580);
  },

  entrar(e, atraso = 0) {
    if (!e) return;
    if (atraso <= 900) atraso = Math.min(220, atraso * 0.4); // a entrada é enfeite: nunca segura o toque
    e.style.animationDelay = `${atraso}ms`;
    e.classList.add('fx-entrar');
    setTimeout(() => { e.classList.remove('fx-entrar'); e.style.animationDelay = ''; }, 360 + atraso);
  },

  pararTudo() {
    particulas = [];
    for (const s of elementosVivos) s.remove();
    elementosVivos.clear();
  },
};
