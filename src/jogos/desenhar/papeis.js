// "Papéis" de fundo do Desenhar, desenhados em código (camada separada, embaixo do desenho:
// a borracha apaga o desenho e o papel continua lá). Também prepara o "desenho pontilhado".

export const PAPEIS = [
  { id: 'branco', nome: 'Folha branca' },
  { id: 'ceu', nome: 'Céu' },
  { id: 'grama', nome: 'Grama e céu' },
  { id: 'noite', nome: 'Noite estrelada' },
  { id: 'mar', nome: 'Fundo do mar' },
  { id: 'quadriculado', nome: 'Papel quadriculado' },
];

/** gerador simples com semente (o papel sai sempre igual) */
function sementeira(s) {
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function nuvem(c, x, y, s, alfa = 0.92) {
  c.fillStyle = `rgba(255,255,255,${alfa})`;
  c.beginPath();
  c.ellipse(x, y, s * 0.9, s * 0.42, 0, 0, Math.PI * 2);
  c.ellipse(x - s * 0.45, y + s * 0.05, s * 0.45, s * 0.34, 0, 0, Math.PI * 2);
  c.ellipse(x + s * 0.1, y - s * 0.25, s * 0.5, s * 0.45, 0, 0, Math.PI * 2);
  c.ellipse(x + s * 0.55, y - s * 0.02, s * 0.4, s * 0.32, 0, 0, Math.PI * 2);
  c.fill();
}

function ceu(c, W, H, ate = H) {
  const g = c.createLinearGradient(0, 0, 0, ate);
  g.addColorStop(0, '#79CBEE');
  g.addColorStop(1, '#DDF5FC');
  c.fillStyle = g;
  c.fillRect(0, 0, W, ate);
}

const DESENHOS = {
  branco(c, W, H) {
    c.fillStyle = '#FFFFFF';
    c.fillRect(0, 0, W, H);
  },

  ceu(c, W, H, u) {
    ceu(c, W, H);
    nuvem(c, W * 0.2, H * 0.16, u * 11, 0.85);
    nuvem(c, W * 0.78, H * 0.3, u * 9, 0.8);
    nuvem(c, W * 0.42, H * 0.72, u * 12, 0.6);
    nuvem(c, W * 0.9, H * 0.86, u * 8, 0.55);
  },

  grama(c, W, H, u) {
    const chao = H * 0.7;
    ceu(c, W, H, chao + u * 6);
    nuvem(c, W * 0.22, H * 0.15, u * 10, 0.85);
    nuvem(c, W * 0.76, H * 0.25, u * 8, 0.8);
    // morrinhos
    c.fillStyle = '#B5E38C';
    c.beginPath();
    c.moveTo(0, chao);
    c.bezierCurveTo(W * 0.25, chao - u * 9, W * 0.45, chao - u * 2, W * 0.62, chao - u * 5);
    c.bezierCurveTo(W * 0.8, chao - u * 9, W * 0.92, chao - u * 3, W, chao - u * 4);
    c.lineTo(W, H); c.lineTo(0, H); c.closePath();
    c.fill();
    const g = c.createLinearGradient(0, chao, 0, H);
    g.addColorStop(0, '#93D466');
    g.addColorStop(1, '#5FAF45');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, chao + u * 4);
    c.bezierCurveTo(W * 0.3, chao - u * 1, W * 0.6, chao + u * 7, W, chao + u * 1);
    c.lineTo(W, H); c.lineTo(0, H); c.closePath();
    c.fill();
    // tufinhos de grama
    const r = sementeira(7);
    c.strokeStyle = 'rgba(60,130,45,.55)';
    c.lineWidth = Math.max(1.5, u * 0.45);
    c.lineCap = 'round';
    for (let i = 0; i < 34; i++) {
      const x = r() * W, y = chao + u * 8 + r() * (H - chao - u * 10);
      const s = u * (1.4 + r() * 1.4);
      c.beginPath();
      c.moveTo(x - s * 0.6, y - s); c.lineTo(x, y); c.lineTo(x + s * 0.6, y - s);
      c.moveTo(x, y); c.lineTo(x, y - s * 1.2);
      c.stroke();
    }
  },

  noite(c, W, H, u) {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#16204A');
    g.addColorStop(1, '#3C2C6E');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    const r = sementeira(11);
    for (let i = 0; i < 120; i++) {
      c.fillStyle = `rgba(255,255,255,${0.35 + r() * 0.6})`;
      c.beginPath();
      c.arc(r() * W, r() * H, u * (0.15 + r() * 0.35), 0, Math.PI * 2);
      c.fill();
    }
    // estrelinhas de 4 pontas
    c.fillStyle = '#FFF4B8';
    for (let i = 0; i < 10; i++) {
      const x = r() * W, y = r() * H * 0.9, s = u * (1.2 + r() * 1.3);
      c.beginPath();
      c.moveTo(x, y - s); c.quadraticCurveTo(x, y, x + s, y); c.quadraticCurveTo(x, y, x, y + s);
      c.quadraticCurveTo(x, y, x - s, y); c.quadraticCurveTo(x, y, x, y - s);
      c.fill();
    }
    // lua cheia com brilho
    const lx = W * 0.82, ly = H * 0.15, lr = u * 7;
    c.save();
    c.shadowColor = 'rgba(255,240,170,.8)'; c.shadowBlur = lr * 1.2;
    c.fillStyle = '#FFF1B8';
    c.beginPath(); c.arc(lx, ly, lr, 0, Math.PI * 2); c.fill();
    c.restore();
    c.fillStyle = 'rgba(230,205,130,.55)';
    [[-0.3, -0.2, 0.22], [0.3, 0.25, 0.16], [0.05, 0.45, 0.1]].forEach(([dx, dy, rr]) => {
      c.beginPath(); c.arc(lx + dx * lr, ly + dy * lr, rr * lr, 0, Math.PI * 2); c.fill();
    });
  },

  mar(c, W, H, u) {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#62CDEB');
    g.addColorStop(1, '#2175B8');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    // raios de luz
    c.fillStyle = 'rgba(255,255,255,.08)';
    for (let i = 0; i < 4; i++) {
      const x = W * (0.1 + i * 0.27);
      c.beginPath();
      c.moveTo(x, 0); c.lineTo(x + W * 0.1, 0); c.lineTo(x + W * 0.22, H * 0.8); c.lineTo(x + W * 0.06, H * 0.8);
      c.closePath(); c.fill();
    }
    // areia
    const fundo = H * 0.86;
    c.fillStyle = '#F2D49B';
    c.beginPath();
    c.moveTo(0, fundo);
    c.bezierCurveTo(W * 0.3, fundo - u * 4, W * 0.6, fundo + u * 3, W, fundo - u * 2);
    c.lineTo(W, H); c.lineTo(0, H); c.closePath();
    c.fill();
    // algas
    const r = sementeira(5);
    c.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const x = r() * W, alt = u * (10 + r() * 14);
      c.strokeStyle = i % 2 ? 'rgba(52,160,90,.8)' : 'rgba(40,130,80,.8)';
      c.lineWidth = u * (1 + r() * 0.8);
      c.beginPath();
      c.moveTo(x, fundo + u * 3);
      c.bezierCurveTo(x - u * 3, fundo - alt * 0.3, x + u * 3, fundo - alt * 0.6, x - u, fundo - alt);
      c.stroke();
    }
    // bolhas
    c.strokeStyle = 'rgba(255,255,255,.6)';
    c.lineWidth = Math.max(1.5, u * 0.35);
    for (let i = 0; i < 22; i++) {
      const x = r() * W, y = r() * H * 0.8, rr = u * (0.6 + r() * 1.6);
      c.beginPath(); c.arc(x, y, rr, 0, Math.PI * 2); c.stroke();
    }
  },

  quadriculado(c, W, H, u) {
    c.fillStyle = '#FFFDF5';
    c.fillRect(0, 0, W, H);
    const passo = u * 4.5;
    c.strokeStyle = 'rgba(120,170,225,.42)';
    c.lineWidth = Math.max(1, u * 0.16);
    c.beginPath();
    for (let x = passo; x < W; x += passo) { c.moveTo(x, 0); c.lineTo(x, H); }
    for (let y = passo; y < H; y += passo) { c.moveTo(0, y); c.lineTo(W, y); }
    c.stroke();
    c.strokeStyle = 'rgba(240,80,138,.45)';
    c.lineWidth = Math.max(1.5, u * 0.3);
    c.beginPath(); c.moveTo(passo * 2, 0); c.lineTo(passo * 2, H); c.stroke();
  },
};

/** pinta o papel `id` no contexto (W×H) e, se houver, o guia pontilhado por cima */
export function desenharPapel(c, id, W, H, guia = null) {
  const u = Math.min(W, H) / 100;
  c.save();
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
  (DESENHOS[id] || DESENHOS.branco)(c, W, H, u);
  c.restore();
  if (guia) {
    const iw = guia.naturalWidth || guia.width, ih = guia.naturalHeight || guia.height;
    if (iw && ih) {
      const s = Math.min(W, H) * 0.8;
      const k = s / Math.max(iw, ih);
      const w = iw * k, h = ih * k;
      c.save();
      c.globalAlpha = id === 'noite' || id === 'mar' ? 0.75 : 0.6;
      c.drawImage(guia, (W - w) / 2, (H - h) / 2, w, h);
      c.restore();
    }
  }
}

/** miniatura de um papel (para o seletor) */
export function miniaturaPapel(id, w = 96, h = 72) {
  const t = document.createElement('canvas');
  t.width = w; t.height = h;
  desenharPapel(t.getContext('2d'), id, w, h);
  return t;
}

/**
 * Carrega uma página de assets/colorir e a transforma em contorno pontilhado claro.
 * Devolve uma Promise<HTMLImageElement> (ou null se falhar).
 */
const cacheGuias = new Map();
export function carregarGuia(arquivo, { escuro = false } = {}) {
  const chave = arquivo + (escuro ? ':escuro' : '');
  if (cacheGuias.has(chave)) return cacheGuias.get(chave);
  const p = fetch(arquivo)
    .then((r) => (r.ok ? r.text() : Promise.reject(new Error('sem arquivo'))))
    .then((texto) => {
      const doc = new DOMParser().parseFromString(texto, 'image/svg+xml');
      const svg = doc.documentElement;
      if (!svg || svg.nodeName.toLowerCase() !== 'svg') throw new Error('svg inválido');
      const vb = (svg.getAttribute('viewBox') || '0 0 100 100').split(/[\s,]+/).map(Number);
      const vw = vb[2] || 100, vh = vb[3] || 100;
      const lado = Math.max(vw, vh);
      const traco = lado * 0.012;
      const cor = escuro ? '#E8F1FF' : '#7F8DA6';
      svg.querySelectorAll('path, circle, ellipse, rect, polygon, polyline, line').forEach((e) => {
        e.setAttribute('fill', 'none');
        e.setAttribute('stroke', cor);
        e.setAttribute('stroke-width', String(traco));
        e.setAttribute('stroke-dasharray', `${traco * 0.1} ${traco * 2.1}`);
        e.setAttribute('stroke-linecap', 'round');
        e.removeAttribute('style');
      });
      svg.setAttribute('width', String(Math.round(800 * vw / lado)));
      svg.setAttribute('height', String(Math.round(800 * vh / lado)));
      const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' }));
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
        img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
        img.src = url;
      });
    })
    .catch(() => null);
  cacheGuias.set(chave, p);
  return p;
}
