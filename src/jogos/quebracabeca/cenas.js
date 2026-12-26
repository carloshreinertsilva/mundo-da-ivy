// Cenas do Quebra-cabeça: compostas por código com o que já existe (fundos de assets/bg, a turma de
// assets/chars e figuras de assets/art). Cada cena é desenhada UMA vez num canvas fora da tela e vira:
//   url       imagem completa (textura das peças)
//   urlFundo  só o fundo, sem os "atores" (para a cena "ganhar vida" com os atores pulando por cima)
//   atores    [{ src, x, y, w, h, anim, espelhar }] em coordenadas da cena (LARGURA × ALTURA)

import { arteURL } from '../../core/recursos.js';
import { LARGURA as W, ALTURA as H } from './pecas.js';

const PERSONAGENS = { ivy: 'assets/chars/ivy.webp', amora: 'assets/chars/amora.webp', leleco: 'assets/chars/leleco.webp' };
const FUNDOS = { campo: 'assets/bg/campo.webp', 'campo-suave': 'assets/bg/campo_suave.webp' };

const fonte = (nome) => PERSONAGENS[nome] || FUNDOS[nome] || arteURL(nome);

/** ator: figura desenhada com os pés em (x, y) e altura h; anim: como "ganha vida" no fim */
const a = (nome, x, y, h, anim = 'pular', extra = {}) => ({ nome, x, y, h, anim, ...extra });
/** enfeite: igual ao ator, mas fica no fundo (não pula) */
const e = (nome, x, y, h, extra = {}) => ({ nome, x, y, h, ...extra });

// ---------------- pincéis do fundo ----------------
function semente(n) {
  let s = n >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function ceu(g, cores) {
  const gr = g.createLinearGradient(0, 0, 0, H);
  cores.forEach((c, i) => gr.addColorStop(i / (cores.length - 1), c));
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
}
function colina(g, cor, y, amp, ondas = 1.5, fase = 0) {
  g.beginPath();
  g.moveTo(0, H);
  for (let x = 0; x <= W; x += 20) g.lineTo(x, y + amp * Math.sin((x / W) * Math.PI * ondas + fase));
  g.lineTo(W, H);
  g.closePath();
  g.fillStyle = cor;
  g.fill();
}
function nuvem(g, x, y, s, alfa = 0.95) {
  g.save();
  g.fillStyle = `rgba(255,255,255,${alfa})`;
  g.beginPath();
  [[0, 0, 1], [-0.9, 0.25, 0.7], [0.9, 0.25, 0.75], [-0.4, -0.35, 0.75], [0.45, -0.3, 0.7]].forEach(([dx, dy, r]) => {
    g.moveTo(x + dx * s + r * s, y + dy * s);
    g.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2);
  });
  g.fill();
  g.restore();
}
function pontinhos(g, n, cor, area, tam, rnd) {
  g.fillStyle = cor;
  for (let i = 0; i < n; i++) {
    const x = area.x + rnd() * area.w, y = area.y + rnd() * area.h;
    g.beginPath(); g.arc(x, y, tam * (0.5 + rnd() * 0.8), 0, Math.PI * 2); g.fill();
  }
}
function brilhinho(g, x, y, r, cor = '#FFF6C9') {
  g.save();
  g.fillStyle = cor;
  g.beginPath();
  g.moveTo(x, y - r);
  g.quadraticCurveTo(x, y, x + r, y);
  g.quadraticCurveTo(x, y, x, y + r);
  g.quadraticCurveTo(x, y, x - r, y);
  g.quadraticCurveTo(x, y, x, y - r);
  g.fill();
  g.restore();
}
function florzinhas(g, n, area, rnd) {
  const cores = ['#FFFFFF', '#FFE27A', '#F7A8C8', '#FFFFFF'];
  for (let i = 0; i < n; i++) {
    const x = area.x + rnd() * area.w, y = area.y + rnd() * area.h, r = 5 + rnd() * 5;
    g.fillStyle = cores[i % cores.length];
    for (let k = 0; k < 5; k++) {
      const ang = (k / 5) * Math.PI * 2;
      g.beginPath(); g.arc(x + Math.cos(ang) * r, y + Math.sin(ang) * r, r * 0.7, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = '#FFB534';
    g.beginPath(); g.arc(x, y, r * 0.6, 0, Math.PI * 2); g.fill();
  }
}
function arcoIris(g, cx, cy, rFora, largura, alfa = 1) {
  const cores = ['#FF6B6B', '#FFA94D', '#FFE066', '#8CE99A', '#74C0FC', '#B197FC'];
  g.save();
  g.globalAlpha = alfa;
  g.lineCap = 'butt';
  cores.forEach((c, i) => {
    g.strokeStyle = c;
    g.lineWidth = largura + 1;
    g.beginPath();
    g.arc(cx, cy, rFora - i * largura - largura / 2, Math.PI, 0);
    g.stroke();
  });
  g.restore();
}
function fundoImagem(g, img, focoY = 0.5) {
  const esc = Math.max(W / img.naturalWidth, H / img.naturalHeight);
  const w = img.naturalWidth * esc, h = img.naturalHeight * esc;
  g.drawImage(img, (W - w) / 2, (H - h) * focoY, w, h);
}

// ---------------- as cenas ----------------
// fundo(g, img, rnd): desenha o fundo; enfeites e atores são desenhados depois, nesta ordem.
export const CENAS = [
  {
    id: 'campo-turma', nome: 'A turma no campo', usa: ['campo'],
    fundo: (g, img) => fundoImagem(g, img('campo'), 0.55),
    enfeites: [e('flor', 1080, 880, 110), e('tulipa', 120, 880, 120)],
    atores: [a('ivy', 400, 875, 600), a('amora', 760, 870, 330), a('leleco', 950, 360, 220, 'voar')],
  },
  {
    id: 'amora-bola', nome: 'A Amora e a bola', usa: ['campo'],
    fundo: (g, img, rnd) => { fundoImagem(g, img('campo'), 0.9); florzinhas(g, 10, { x: 40, y: 760, w: 1120, h: 120 }, rnd); },
    enfeites: [e('osso', 250, 860, 150)],
    atores: [a('amora', 560, 860, 470), a('bola', 930, 860, 190, 'quicar'), a('borboleta', 230, 330, 120, 'voar')],
  },
  {
    id: 'leleco-arco-iris', nome: 'O Leleco no arco-íris',
    fundo: (g) => {
      ceu(g, ['#6EC3F0', '#A9DFF5', '#FFF3DA']);
      arcoIris(g, 600, 980, 820, 58);
      nuvem(g, 150, 760, 120); nuvem(g, 1060, 760, 120); nuvem(g, 300, 180, 60, 0.85);
      colina(g, '#A6DB7E', 850, 18, 2, 0.5);
    },
    enfeites: [e('sol', 1060, 250, 190)],
    atores: [a('leleco', 600, 610, 380, 'voar'), a('passarinho', 240, 420, 110, 'voar', { espelhar: true })],
  },
  {
    id: 'fundo-do-mar', nome: 'O fundo do mar',
    fundo: (g, img, rnd) => {
      ceu(g, ['#6FD3EE', '#2F8FCC', '#1C5D9C']);
      g.save(); g.globalAlpha = 0.12; g.fillStyle = '#fff';
      [[120, 260], [480, 640], [860, 1040]].forEach(([x1, x2]) => { g.beginPath(); g.moveTo(x1, 0); g.lineTo(x2, 0); g.lineTo(x2 + 160, H); g.lineTo(x1 + 60, H); g.fill(); });
      g.restore();
      colina(g, '#F2D49B', 800, 22, 2.2, 1);
      colina(g, '#E8C384', 850, 12, 3, 0.2);
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 4;
      for (let i = 0; i < 16; i++) { const x = 60 + rnd() * 1080, y = 80 + rnd() * 600, r = 8 + rnd() * 14; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); }
      // algas
      g.strokeStyle = '#3FA66B'; g.lineWidth = 18; g.lineCap = 'round';
      [[110, 870, 260], [170, 880, 200], [1090, 870, 280], [1140, 880, 190]].forEach(([x, y, h]) => {
        g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - 40, y - h * 0.3, x + 40, y - h * 0.6, x - 10, y - h); g.stroke();
      });
    },
    enfeites: [e('estrela', 560, 870, 80)],
    atores: [a('baleia', 380, 470, 300, 'nadar'), a('peixe', 900, 330, 160, 'nadar'), a('polvo', 830, 840, 250, 'balancar'), a('caranguejo', 330, 860, 140, 'pular')],
  },
  {
    id: 'fazenda', nome: 'A fazenda',
    fundo: (g) => {
      ceu(g, ['#86CFEF', '#CDEFF5']);
      nuvem(g, 220, 150, 60); nuvem(g, 640, 110, 45, 0.85);
      colina(g, '#B5E08C', 560, 40, 1.2, 0.4);
      colina(g, '#9CD66B', 650, 25, 2, 2);
      // cerca
      g.fillStyle = '#FFFFFF'; g.strokeStyle = '#C99B6D'; g.lineWidth = 4;
      for (let x = 20; x < W; x += 90) { g.fillRect(x, 590, 22, 110); g.strokeRect(x, 590, 22, 110); }
      g.fillRect(0, 615, W, 18); g.fillRect(0, 660, W, 18);
    },
    enfeites: [e('sol', 1060, 200, 170), e('casa', 930, 640, 270), e('arvore', 140, 650, 260)],
    atores: [a('vaca', 300, 850, 340), a('porco', 650, 860, 230), a('galinha', 900, 865, 210), a('pintinho', 1080, 870, 120)],
  },
  {
    id: 'selva', nome: 'A selva',
    fundo: (g, img, rnd) => {
      ceu(g, ['#BDE9F5', '#DDF5D0', '#9CD66B']);
      // copas das árvores ao fundo, em duas camadas
      [['#7CC35A', 520, 95], ['#5DAA45', 600, 80]].forEach(([cor, y, r]) => {
        g.fillStyle = cor;
        for (let x = -40; x < W + 80; x += r * 1.3) { g.beginPath(); g.arc(x + rnd() * 30, y + rnd() * 40, r * (0.8 + rnd() * 0.4), 0, Math.PI * 2); g.fill(); }
      });
      // cipós
      g.strokeStyle = '#3E8A35'; g.lineWidth = 9; g.lineCap = 'round';
      [[330, 260], [700, 200], [1010, 300]].forEach(([x, h]) => { g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 40, h / 2, x, h); g.stroke(); });
      nuvem(g, 560, 110, 50, 0.8);
      colina(g, '#6FB346', 700, 30, 1.6, 1);
      colina(g, '#7FC556', 790, 20, 2.5, 0);
    },
    enfeites: [e('arvore', 180, 720, 420), e('pinheiro', 1080, 720, 300)],
    atores: [a('girafa', 900, 860, 560), a('leao', 470, 860, 280), a('macaco', 175, 520, 170, 'balancar'), a('papagaio', 620, 250, 140, 'voar')],
  },
  {
    id: 'espaco', nome: 'O espaço',
    fundo: (g, img, rnd) => {
      ceu(g, ['#17123F', '#2E2470', '#5B3C99']);
      pontinhos(g, 90, 'rgba(255,255,255,.85)', { x: 0, y: 0, w: W, h: H }, 3, rnd);
      for (let i = 0; i < 10; i++) brilhinho(g, rnd() * W, rnd() * H, 12 + rnd() * 10);
      // planeta com anel
      g.fillStyle = '#FF9F45'; g.beginPath(); g.arc(230, 250, 95, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#FFC27A'; g.beginPath(); g.arc(205, 220, 40, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#FFE08A'; g.lineWidth = 14; g.beginPath(); g.ellipse(230, 250, 160, 38, -0.3, 0, Math.PI * 2); g.stroke();
      colina(g, '#B8B3D9', 850, 20, 2, 0);
    },
    enfeites: [],
    atores: [a('lua', 960, 380, 280, 'brilhar'), a('foguete', 600, 800, 420, 'subir'), a('estrela-brilhante', 330, 700, 110, 'brilhar')],
  },
  {
    id: 'festa', nome: 'A festa',
    fundo: (g) => {
      ceu(g, ['#FFD3E6', '#FFE6F1', '#FFF1D6']);
      // bandeirinhas
      const cores = ['#F0508A', '#FFC93C', '#3D6FD9', '#9CD66B', '#A77BCB'];
      g.strokeStyle = '#8A5A44'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 60); g.quadraticCurveTo(600, 170, W, 60); g.stroke();
      for (let i = 0; i < 13; i++) {
        const t = (i + 0.5) / 13, x = t * W, y = 60 + 110 * 2 * t * (1 - t) * 1;
        g.fillStyle = cores[i % cores.length];
        g.beginPath(); g.moveTo(x - 32, y); g.lineTo(x + 32, y); g.lineTo(x, y + 70); g.fill();
      }
      // mesa
      g.fillStyle = '#FFFFFF'; g.fillRect(380, 760, 440, 140);
      g.fillStyle = '#F7A8C8'; for (let x = 380; x < 820; x += 55) g.fillRect(x, 760, 27, 140);
      g.fillStyle = '#E8DCCB'; g.fillRect(0, 880, W, 20);
    },
    enfeites: [],
    atores: [a('ivy', 260, 880, 560), a('bolo', 600, 770, 250, 'pular'), a('balao', 960, 470, 250, 'flutuar'), a('balao', 1110, 400, 200, 'flutuar'), a('presente', 940, 875, 170)],
  },
  {
    id: 'praia', nome: 'A praia',
    fundo: (g) => {
      ceu(g, ['#7FD0F2', '#D8F3FA']);
      nuvem(g, 300, 140, 55); nuvem(g, 760, 200, 40, 0.8);
      g.fillStyle = '#41B5E2'; g.fillRect(0, 470, W, 220);
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 6;
      for (let y = 510; y < 680; y += 50) { g.beginPath(); for (let x = 0; x <= W; x += 20) g.lineTo(x, y + 6 * Math.sin(x / 40 + y)); g.stroke(); }
      colina(g, '#F6DDA6', 680, 22, 1.3, 0.6);
    },
    enfeites: [e('sol', 1060, 210, 190), e('barco', 840, 560, 140), e('guarda-chuva', 250, 830, 340)],
    atores: [a('amora', 560, 860, 320), a('caranguejo', 850, 860, 130), a('sorvete', 1050, 860, 190, 'balancar')],
  },
  {
    id: 'neve', nome: 'A neve',
    fundo: (g, img, rnd) => {
      ceu(g, ['#A9D8F2', '#E3F3FC']);
      colina(g, '#F3FAFF', 600, 45, 1.4, 0.8);
      colina(g, '#FFFFFF', 720, 30, 2.2, 2.5);
      pontinhos(g, 70, 'rgba(255,255,255,.95)', { x: 0, y: 0, w: W, h: 700 }, 6, rnd);
    },
    enfeites: [e('pinheiro', 130, 700, 300), e('pinheiro', 1090, 690, 260)],
    atores: [a('boneco-de-neve', 380, 840, 380), a('pinguim', 720, 850, 240), a('urso-polar', 960, 860, 230)],
  },
  {
    id: 'piquenique', nome: 'O piquenique', usa: ['campo'],
    fundo: (g, img) => {
      fundoImagem(g, img('campo'), 0.3);
      // toalha xadrez em perspectiva
      g.save();
      g.beginPath(); g.moveTo(80, 900); g.lineTo(190, 700); g.lineTo(700, 700); g.lineTo(720, 900); g.closePath();
      g.fillStyle = '#FFFFFF'; g.fill(); g.clip();
      g.fillStyle = 'rgba(240,80,100,.75)';
      for (let i = 0; i < 8; i++) { g.fillRect(60 + i * 90, 690, 45, 220); }
      for (let j = 0; j < 5; j++) { g.fillRect(60, 700 + j * 44, 700, 22); }
      g.restore();
    },
    enfeites: [],
    atores: [a('ivy', 920, 885, 580), a('melancia', 340, 850, 190, 'balancar'), a('maca', 540, 800, 140), a('banana', 220, 790, 150, 'balancar'), a('abelha', 620, 330, 120, 'voar')],
  },
  {
    id: 'dinossauros', nome: 'Os dinossauros',
    fundo: (g) => {
      ceu(g, ['#FFC98A', '#FFE7BD', '#FFF4DC']);
      // vulcão
      g.fillStyle = '#9A6A4F'; g.beginPath(); g.moveTo(560, 620); g.lineTo(760, 230); g.lineTo(860, 230); g.lineTo(1080, 620); g.fill();
      g.fillStyle = '#FF7A3D'; g.beginPath(); g.moveTo(760, 230); g.quadraticCurveTo(780, 300, 800, 260); g.quadraticCurveTo(820, 320, 860, 230); g.fill();
      nuvem(g, 810, 170, 55, 0.7);
      colina(g, '#B9C96A', 620, 30, 1.5, 0.3);
      colina(g, '#A3BD55', 760, 25, 2.2, 1.5);
    },
    enfeites: [e('cacto', 1100, 830, 180), e('cacto', 90, 820, 140)],
    atores: [a('tiranossauro', 360, 850, 400), a('dinossauro', 830, 850, 340), a('ovo', 600, 860, 110, 'balancar')],
  },
  {
    id: 'cidade', nome: 'A cidade',
    fundo: (g) => {
      ceu(g, ['#8FD8E8', '#E3F6FA']);
      nuvem(g, 540, 120, 50, 0.9);
      const predios = [[40, 360, '#F7A8C8'], [200, 300, '#FFC93C'], [360, 420, '#A77BCB'], [520, 340, '#8FD8E8'], [700, 280, '#FF9F45'], [860, 390, '#9CD66B'], [1020, 320, '#F0508A']];
      predios.forEach(([x, topo, cor]) => {
        g.fillStyle = cor; g.fillRect(x, topo, 150, 700 - topo);
        g.fillStyle = 'rgba(255,255,255,.75)';
        for (let y = topo + 30; y < 650; y += 70) for (let k = 0; k < 3; k++) g.fillRect(x + 18 + k * 44, y, 28, 36);
      });
      g.fillStyle = '#7C7A8C'; g.fillRect(0, 700, W, 200);
      g.fillStyle = '#FFFFFF'; for (let x = 20; x < W; x += 140) g.fillRect(x, 795, 80, 12);
      g.fillStyle = '#9CD66B'; g.fillRect(0, 690, W, 16);
    },
    enfeites: [],
    atores: [a('carro', 320, 860, 180, 'nadar'), a('onibus', 820, 860, 220, 'nadar'), a('aviao', 870, 230, 150, 'voar'), a('helicoptero', 240, 220, 140, 'voar')],
  },
  {
    id: 'noite', nome: 'A noite',
    fundo: (g, img, rnd) => {
      ceu(g, ['#1B2557', '#33468A', '#5A6FB0']);
      pontinhos(g, 70, 'rgba(255,255,240,.9)', { x: 0, y: 0, w: W, h: 560 }, 3, rnd);
      for (let i = 0; i < 7; i++) brilhinho(g, rnd() * W, rnd() * 450, 10 + rnd() * 10);
      colina(g, '#2F6B5A', 700, 35, 1.3, 0.2);
      colina(g, '#3E8A6A', 790, 22, 2.4, 1.3);
      // galho para a coruja
      g.strokeStyle = '#6B4A3A'; g.lineWidth = 26; g.lineCap = 'round';
      g.beginPath(); g.moveTo(0, 650); g.quadraticCurveTo(300, 610, 640, 660); g.stroke();
    },
    enfeites: [e('lua', 930, 340, 270)],
    atores: [a('coruja', 430, 650, 240, 'balancar'), a('morcego', 760, 230, 120, 'voar'), a('estrela-brilhante', 200, 250, 100, 'brilhar'), a('raposa', 900, 850, 200)],
  },
  {
    id: 'jardim', nome: 'O jardim', usa: ['campo-suave'],
    fundo: (g, img, rnd) => { fundoImagem(g, img('campo-suave'), 0.8); florzinhas(g, 14, { x: 30, y: 780, w: 1140, h: 100 }, rnd); },
    enfeites: [e('girassol', 140, 880, 380), e('tulipa', 330, 880, 200), e('rosa', 1080, 880, 230), e('flor', 920, 880, 150)],
    atores: [a('borboleta', 620, 380, 190, 'voar'), a('joaninha', 520, 865, 110, 'pular'), a('abelha', 930, 470, 130, 'voar'), a('caracol', 760, 875, 140, 'nadar')],
  },
];

export const CENAS_POR_ID = Object.fromEntries(CENAS.map((c) => [c.id, c]));

// ---------------- desenho ----------------
function carregar(src) {
  return new Promise((resolve) => {
    const i = new Image();
    i.decoding = 'async';
    i.onload = () => resolve(i);
    i.onerror = () => resolve(null);
    i.src = src;
  });
}
/** foto do canvas como URL: blob (leve) ou, se o navegador não der o blob (memória apertada), data: URL */
function instantanea(canvas) {
  return new Promise((resolve) => {
    let feito = false;
    const fallback = () => { if (feito) return; feito = true; resolve(canvas.toDataURL('image/jpeg', 0.85)); };
    try {
      canvas.toBlob((b) => {
        if (feito) return;
        if (!b) { fallback(); return; }
        feito = true;
        resolve(URL.createObjectURL(b));
      }, 'image/jpeg', 0.9);
    } catch { fallback(); }
  });
}
function proporcao(img) {
  const w = img?.naturalWidth || 1, h = img?.naturalHeight || 1;
  return w / h;
}
function desenharFigura(g, img, f, sombra) {
  if (!img) return;
  const h = f.h, w = h * proporcao(img);
  if (sombra) {
    g.save();
    g.fillStyle = 'rgba(59,36,64,.16)';
    g.beginPath(); g.ellipse(f.x, f.y - h * 0.02, w * 0.38, h * 0.045 + 4, 0, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  g.save();
  if (f.espelhar) { g.translate(f.x, 0); g.scale(-1, 1); g.translate(-f.x, 0); }
  g.drawImage(img, f.x - w / 2, f.y - h, w, h);
  g.restore();
}

/**
 * Desenha a cena (uma vez) e devolve { url, urlFundo, atores, liberar() }.
 * As figuras voando (anim 'voar', 'brilhar', 'flutuar', 'nadar' no alto) não ganham sombra no chão.
 */
export async function renderizarCena(cena) {
  const nomes = new Set([...cena.enfeites, ...cena.atores].map((f) => f.nome));
  (cena.usa || []).forEach((k) => nomes.add(k));
  const imgs = {};
  await Promise.all([...nomes].map(async (n) => { imgs[n] = await carregar(fonte(n)); }));

  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const g = canvas.getContext('2d');
  const rnd = semente([...cena.id].reduce((s, ch) => s * 31 + ch.charCodeAt(0), 7));
  const img = (n) => imgs[n] || { naturalWidth: W, naturalHeight: H };
  try { cena.fundo(g, (n) => imgs[n] || null, rnd); } catch { ceu(g, ['#CDEFF5', '#FFF8EC']); }
  const noChao = (f) => !['voar', 'brilhar', 'flutuar'].includes(f.anim) && f.y > H * 0.7;
  for (const f of cena.enfeites) desenharFigura(g, imgs[f.nome], f, noChao(f));
  const urlFundo = await instantanea(canvas);
  for (const f of cena.atores) desenharFigura(g, imgs[f.nome], f, noChao(f));
  const url = await instantanea(canvas);
  canvas.width = 0; canvas.height = 0; // libera a memória do canvas

  const atores = cena.atores.filter((f) => imgs[f.nome]).map((f) => {
    const w = f.h * proporcao(img(f.nome));
    return { src: fonte(f.nome), x: f.x - w / 2, y: f.y - f.h, w, h: f.h, anim: f.anim, espelhar: !!f.espelhar };
  });
  return {
    id: cena.id, url, urlFundo, atores,
    liberar() { [url, urlFundo].forEach((u) => { if (u.startsWith('blob:')) URL.revokeObjectURL(u); }); },
  };
}
