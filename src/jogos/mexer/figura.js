// A figura que mostra o movimento: Ivy ou Amora na pose (assets/chars/mexer/<quem>_<pose>.webp).
// Enquanto a arte da pose não existir, usa o personagem parado (assets/chars/<quem>.webp) com o emoji da
// pose num selo e uma animação CSS que sugere o movimento. Quando os arquivos chegarem, entram sozinhos.
//
//   const f = criarFigura();  area.append(f.el);
//   await f.mostrar(def)      def = { quem, poses: ['polichinelo_a', 'polichinelo_b'], anim, emoji }
//   f.passo(i)                alterna a pose (duas poses) ou o "lado" da animação substituta, a cada batida
//   f.ritmo(ms)               duração de uma batida (anima no compasso da contagem)

import { el } from '../../core/ui.js';

const BASE = { ivy: 'assets/chars/ivy.webp', amora: 'assets/chars/amora.webp' };
const existe = new Map(); // url -> Promise<boolean>

export const urlPose = (quem, pose) => `assets/chars/mexer/${quem}_${pose}.webp`;

/** confere (uma vez por arquivo) se a arte existe; no máximo ~1,5 s de espera */
export function temPose(quem, pose) {
  const url = urlPose(quem, pose);
  if (!existe.has(url)) {
    existe.set(url, new Promise((ok) => {
      const i = new Image();
      const t = setTimeout(() => ok(false), 1500);
      i.onload = () => { clearTimeout(t); ok(i.naturalWidth > 0); };
      i.onerror = () => { clearTimeout(t); ok(false); };
      i.src = url;
    }));
  }
  return existe.get(url);
}

/** começa a conferir as poses de uma lista de definições (para não piscar ao trocar de movimento) */
export function precarregar(defs) {
  for (const d of defs) for (const p of d?.poses || []) temPose(d.quem, p);
}

export function criarFigura() {
  const img = el('img.mex-fig-img', { alt: '', draggable: 'false', decoding: 'async' });
  const emoji = el('div.mex-fig-emoji');
  const corpo = el('div.mex-fig-corpo', img);
  const raiz = el('div.mex-fig', corpo, emoji);
  let urls = [];       // poses de verdade (quando existem)
  let geracao = 0;

  return {
    el: raiz,
    async mostrar(def) {
      const g = ++geracao;
      const quem = def.quem || 'ivy';
      const poses = def.poses?.length ? def.poses : [];
      const ok = await Promise.all(poses.map((p) => temPose(quem, p)));
      if (g !== geracao) return;
      const real = poses.length > 0 && ok.every(Boolean);
      urls = real ? poses.map((p) => urlPose(quem, p)) : [];
      raiz.className = `mex-fig mex-anim-${def.anim || 'parado'} ${real ? 'pose-real' : 'substituto'}`;
      raiz.dataset.quem = quem;
      raiz.dataset.pose = poses.join(' ');
      emoji.textContent = def.emoji || '';
      img.src = real ? urls[0] : BASE[quem] || BASE.ivy;
      // reinicia a entrada com mola
      raiz.classList.remove('entra');
      void raiz.offsetWidth;
      raiz.classList.add('entra');
    },
    passo(i) {
      const b = i % 2 === 1;
      raiz.classList.toggle('lado-b', b);
      if (urls.length > 1) img.src = urls[i % urls.length];
    },
    ritmo(ms) { raiz.style.setProperty('--ritmo', `${Math.max(300, ms)}ms`); },
    pular() { raiz.classList.remove('festa'); void raiz.offsetWidth; raiz.classList.add('festa'); },
  };
}
