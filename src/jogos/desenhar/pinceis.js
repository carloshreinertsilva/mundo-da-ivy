// Motor dos pincéis do Desenhar.
// Desenha direto no buffer lógico (canvas de tamanho fixo): cada evento de ponteiro vira um pedacinho
// de curva quadrática entre pontos médios (traço liso), sem nunca redesenhar a folha inteira.
// Pincéis de "carimbinho" (giz, spray, brilho, trilha) caminham pela curva com espaçamento fixo.
//
//   const motor = criarMotor(c2d, { largura, altura });
//   motor.escala = pixels do buffer por pixel de tela
//   motor.comecar(traco, x, y, t, { pincel, cor, tamanho, borracha })
//   motor.mover(traco, x, y, t)
//   motor.terminar(traco)
//   motor.aoSujar = (x0, y0, x1, y1) => {}    // caixa alterada (para o desfazer)

const AMEIXA = '#3B2440';
const ARCO = Array.from({ length: 360 }, (_, h) => `hsl(${h}, 92%, 56%)`);

/** clareia uma cor #rrggbb (mistura com branco) — com cache */
const cacheClaro = new Map();
export function clarear(hex, p = 0.55) {
  const k = hex + p;
  let r = cacheClaro.get(k);
  if (r) return r;
  const n = parseInt(hex.slice(1), 16);
  const m = (v) => Math.round(v + (255 - v) * p);
  r = `rgb(${m(n >> 16)}, ${m((n >> 8) & 255)}, ${m(n & 255)})`;
  cacheClaro.set(k, r);
  return r;
}

/** textura granulada do giz de cera (uma por cor, guardada em cache) */
const cacheGiz = new Map();
function texturaGiz(c, cor) {
  let p = cacheGiz.get(cor);
  if (p) return p;
  const T = 96;
  const tela = document.createElement('canvas');
  tela.width = tela.height = T;
  const g = tela.getContext('2d');
  const img = g.createImageData(T, T);
  const n = parseInt(cor.slice(1), 16);
  const R = n >> 16, G = (n >> 8) & 255, B = n & 255;
  let s = 1234567;
  const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
  for (let y = 0; y < T; y++) {
    // listras finas inclinadas, como a cera arrastando no papel
    for (let x = 0; x < T; x++) {
      const i = (y * T + x) * 4;
      const listra = Math.sin((x + y * 0.35) * 0.9) * 0.18;
      const v = rnd() + listra;
      const a = v < 0.16 ? 0 : v < 0.3 ? 120 : v < 0.45 ? 200 : 255;
      img.data[i] = R; img.data[i + 1] = G; img.data[i + 2] = B; img.data[i + 3] = a;
    }
  }
  g.putImageData(img, 0, 0);
  p = c.createPattern(tela, 'repeat');
  if (cacheGiz.size > 30) cacheGiz.clear();
  cacheGiz.set(cor, p);
  return p;
}

/** estado de um dedo/ponteiro (reaproveitado: sem alocar por evento) */
export function novoTraco() {
  return {
    ativo: false, id: -1,
    px: 0, py: 0, mx: 0, my: 0, t: 0,
    f: 1, dist: 0, resto: 0, passo: 0, hue: 0,
    pincel: 'lapis', cor: '#000000', base: 10, borracha: false,
  };
}

export function criarMotor(c, { largura, altura }) {
  const motor = {
    c, W: largura, H: altura,
    escala: 1,
    aoSujar: null,
    comecar, mover, terminar, desenharCarimbo, desenharForma,
  };

  function sujar(x0, y0, x1, y1, m) {
    if (!motor.aoSujar) return;
    motor.aoSujar(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m);
  }
  function sujarCurva(ax, ay, cx, cy, bx, by, m, espelho) {
    const x0 = Math.min(ax, cx, bx), x1 = Math.max(ax, cx, bx);
    const y0 = Math.min(ay, cy, by), y1 = Math.max(ay, cy, by);
    sujar(x0, y0, x1, y1, m);
    if (espelho) sujar(motor.W - x1, y0, motor.W - x0, y1, m);
  }

  // ---------- formas (trilha de carimbos e brilho) ----------
  function coracao(x, y, s) {
    c.beginPath();
    c.moveTo(x, y + s * 0.38);
    c.bezierCurveTo(x - s * 0.62, y - s * 0.02, x - s * 0.42, y - s * 0.56, x, y - s * 0.24);
    c.bezierCurveTo(x + s * 0.42, y - s * 0.56, x + s * 0.62, y - s * 0.02, x, y + s * 0.38);
    c.closePath();
  }
  function estrela(x, y, s, pontas = 5, dentro = 0.46) {
    c.beginPath();
    for (let i = 0; i < pontas * 2; i++) {
      const r = i % 2 ? s * dentro * 0.5 : s * 0.5;
      const a = -Math.PI / 2 + (i * Math.PI) / pontas;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      if (i) c.lineTo(px, py); else c.moveTo(px, py);
    }
    c.closePath();
  }
  /** desenha coração/estrela preenchido com contorno (usado pela trilha de carimbos) */
  function desenharForma(tipo, x, y, s, cor, giro = 0) {
    c.save();
    c.translate(x, y);
    c.rotate(giro);
    if (tipo === 'coracao') coracao(0, 0, s); else estrela(0, 0, s);
    c.fillStyle = cor;
    c.fill();
    c.lineWidth = Math.max(1.5, s * 0.07);
    c.lineJoin = 'round';
    c.strokeStyle = AMEIXA;
    c.stroke();
    // brilhinho
    c.fillStyle = 'rgba(255,255,255,.75)';
    c.beginPath();
    c.ellipse(-s * 0.16, -s * 0.16, s * 0.09, s * 0.055, -0.6, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  // ---------- estilos de cada pincel ----------
  function larguraDe(tr) {
    const p = tr.pincel;
    if (tr.borracha) return tr.base * 2.2;
    if (p === 'canetinha') return tr.base * 1.45;
    if (p === 'giz') return tr.base * 1.3;
    if (p === 'arco') return tr.base * 1.15 * tr.f;
    return tr.base * tr.f;
  }

  function prepararLinha(tr, w) {
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.lineWidth = w;
    c.shadowBlur = 0;
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    if (tr.borracha) {
      c.globalCompositeOperation = 'destination-out';
      c.strokeStyle = c.fillStyle = '#000';
      return;
    }
    switch (tr.pincel) {
      case 'lapis':
        c.strokeStyle = c.fillStyle = tr.cor;
        c.shadowColor = tr.cor; c.shadowBlur = w * 0.16; // borda macia
        break;
      case 'canetinha':
        c.strokeStyle = c.fillStyle = tr.cor;
        break;
      case 'giz': {
        const p = texturaGiz(c, tr.cor);
        c.strokeStyle = c.fillStyle = p;
        break;
      }
      case 'arco':
        c.strokeStyle = c.fillStyle = ARCO[((tr.hue % 360) + 360) % 360 | 0];
        break;
      case 'brilho':
        c.strokeStyle = c.fillStyle = tr.cor;
        c.globalAlpha = 0.55;
        c.shadowColor = tr.cor; c.shadowBlur = w * 0.9;
        break;
      case 'espelho':
        c.strokeStyle = c.fillStyle = tr.cor;
        break;
      default:
        c.strokeStyle = c.fillStyle = tr.cor;
    }
  }

  function linhaQuadratica(ax, ay, cx, cy, bx, by) {
    c.beginPath();
    c.moveTo(ax, ay);
    c.quadraticCurveTo(cx, cy, bx, by);
    c.stroke();
  }
  function bolinha(x, y, r) {
    c.beginPath();
    c.arc(x, y, Math.max(0.5, r), 0, Math.PI * 2);
    c.fill();
  }

  const PINCEL_DE_LINHA = { lapis: 1, canetinha: 1, giz: 1, arco: 1, brilho: 1, espelho: 1 };

  // "carimbinhos" ao longo do caminho (spray, brilho, trilha)
  function carimbinho(tr, x, y) {
    const w = tr.base;
    switch (tr.pincel) {
      case 'spray': {
        c.globalCompositeOperation = 'source-over';
        c.shadowBlur = 0;
        c.globalAlpha = 0.85;
        c.fillStyle = tr.cor;
        const R = w * 1.25;
        const pontos = 9 + (w * 0.5 | 0);
        const d = Math.max(1.4, w * 0.075);
        for (let i = 0; i < pontos; i++) {
          const a = Math.random() * Math.PI * 2;
          const r = R * Math.sqrt(Math.random()) * (0.35 + Math.random() * 0.65);
          c.fillRect(x + Math.cos(a) * r, y + Math.sin(a) * r, d, d);
        }
        c.globalAlpha = 1;
        sujar(x, y, x, y, R + d);
        break;
      }
      case 'brilho': {
        c.globalCompositeOperation = 'source-over';
        c.shadowBlur = 0;
        c.globalAlpha = 1;
        const R = w * 0.85;
        for (let i = 0; i < 3; i++) {
          const a = Math.random() * Math.PI * 2;
          const r = R * Math.random();
          const k = Math.random();
          c.fillStyle = k < 0.34 ? '#FFFFFF' : k < 0.67 ? clarear(tr.cor, 0.5) : '#FFE27A';
          const d = Math.max(1.5, w * (0.07 + Math.random() * 0.1));
          c.fillRect(x + Math.cos(a) * r - d / 2, y + Math.sin(a) * r - d / 2, d, d);
        }
        tr.passo++;
        if (tr.passo % 6 === 0) {
          // estrelinha de 4 pontas
          const s = w * (0.9 + Math.random() * 0.7);
          const ox = x + (Math.random() - 0.5) * w, oy = y + (Math.random() - 0.5) * w;
          c.shadowColor = '#FFF6B0'; c.shadowBlur = s * 0.5;
          c.fillStyle = '#FFFFFF';
          c.save(); c.translate(ox, oy); c.rotate(Math.random() * 0.6);
          estrela(0, 0, s, 4, 0.32); c.fill(); c.restore();
          c.shadowBlur = 0;
        }
        sujar(x, y, x, y, w * 2);
        break;
      }
      case 'carimbador': {
        const s = w * 1.7;
        const tipo = tr.passo++ % 2 ? 'estrela' : 'coracao';
        c.globalAlpha = 1; c.shadowBlur = 0; c.globalCompositeOperation = 'source-over';
        desenharForma(tipo, x, y, s, tr.cor, (Math.random() - 0.5) * 0.8);
        sujar(x, y, x, y, s);
        break;
      }
      default: break;
    }
  }

  function espacamento(tr) {
    const w = tr.base;
    if (tr.pincel === 'spray') return Math.max(2, w * 0.28);
    if (tr.pincel === 'brilho') return Math.max(2, w * 0.45);
    if (tr.pincel === 'carimbador') return w * 2.3;
    return 0;
  }

  /** caminha pela quadrática a→(c)→b emitindo carimbinhos a cada `esp` */
  function percorrer(tr, ax, ay, cx, cy, bx, by, esp) {
    const comp = Math.hypot(cx - ax, cy - ay) + Math.hypot(bx - cx, by - cy);
    const n = Math.max(1, Math.ceil(comp / 2));
    let lx = ax, ly = ay;
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const x = u * u * ax + 2 * u * t * cx + t * t * bx;
      const y = u * u * ay + 2 * u * t * cy + t * t * by;
      tr.resto += Math.hypot(x - lx, y - ly);
      lx = x; ly = y;
      if (tr.resto >= esp) {
        tr.resto -= esp;
        if (tr.resto > esp) tr.resto = 0;
        carimbinho(tr, x, y);
      }
    }
  }

  function segmento(tr, ax, ay, cx, cy, bx, by) {
    const p = tr.pincel;
    const w = larguraDe(tr);
    if (tr.borracha || PINCEL_DE_LINHA[p]) {
      if (p === 'arco' && !tr.borracha) tr.hue += (Math.hypot(bx - ax, by - ay) / motor.escala) * 0.9;
      prepararLinha(tr, w);
      linhaQuadratica(ax, ay, cx, cy, bx, by);
      const espelho = p === 'espelho' && !tr.borracha;
      if (espelho) {
        const W = motor.W;
        linhaQuadratica(W - ax, ay, W - cx, cy, W - bx, by);
        // "tinta mágica": um fio de luz no meio do traço (dos dois lados)
        c.globalAlpha = 0.75;
        c.lineWidth = w * 0.32;
        c.strokeStyle = clarear(tr.cor, 0.62);
        linhaQuadratica(ax, ay, cx, cy, bx, by);
        linhaQuadratica(W - ax, ay, W - cx, cy, W - bx, by);
      }
      if (p === 'brilho' && !tr.borracha) {
        c.globalAlpha = 1; c.shadowBlur = 0;
        percorrer(tr, ax, ay, cx, cy, bx, by, espacamento(tr));
      }
      c.globalAlpha = 1; c.shadowBlur = 0;
      c.globalCompositeOperation = 'source-over';
      sujarCurva(ax, ay, cx, cy, bx, by, w * (p === 'brilho' ? 2 : 1) + 4, espelho);
    } else {
      percorrer(tr, ax, ay, cx, cy, bx, by, espacamento(tr));
    }
  }

  function comecar(tr, x, y, t, { pincel, cor, tamanho, borracha }) {
    tr.ativo = true;
    tr.pincel = pincel; tr.cor = cor; tr.borracha = !!borracha;
    tr.base = tamanho * motor.escala;
    tr.px = tr.mx = x; tr.py = tr.my = y; tr.t = t;
    tr.f = 1; tr.dist = 0; tr.passo = 0;
    tr.hue = (tr.hue + 40) % 360;
    // um toque já deixa marca
    if (tr.borracha || PINCEL_DE_LINHA[pincel]) {
      const w = larguraDe(tr);
      prepararLinha(tr, w);
      bolinha(x, y, w / 2);
      if (pincel === 'espelho' && !tr.borracha) bolinha(motor.W - x, y, w / 2);
      c.globalAlpha = 1; c.shadowBlur = 0; c.globalCompositeOperation = 'source-over';
      sujar(x, y, x, y, w + 4);
      if (pincel === 'espelho' && !tr.borracha) sujar(motor.W - x, y, motor.W - x, y, w + 4);
      tr.resto = 0;
    } else {
      tr.resto = 0;
      carimbinho(tr, x, y);
    }
  }

  function mover(tr, x, y, t) {
    if (!tr.ativo) return;
    const dx = x - tr.px, dy = y - tr.py;
    const d = Math.hypot(dx, dy);
    if (d < 0.9 * motor.escala) return;
    // espessura levemente sensível à velocidade (mais rápido = mais fino)
    const dt = Math.max(1, t - tr.t);
    const v = Math.min(3, d / motor.escala / dt);
    const alvo = 1.22 - v * 0.17;
    tr.f += (alvo - tr.f) * 0.22;
    tr.t = t;
    const nmx = (tr.px + x) / 2, nmy = (tr.py + y) / 2;
    segmento(tr, tr.mx, tr.my, tr.px, tr.py, nmx, nmy);
    tr.mx = nmx; tr.my = nmy;
    tr.px = x; tr.py = y;
    tr.dist += d;
  }

  function terminar(tr) {
    if (!tr.ativo) return;
    if (tr.mx !== tr.px || tr.my !== tr.py) {
      segmento(tr, tr.mx, tr.my, (tr.mx + tr.px) / 2, (tr.my + tr.py) / 2, tr.px, tr.py);
    }
    tr.ativo = false;
    c.globalAlpha = 1; c.shadowBlur = 0; c.globalCompositeOperation = 'source-over';
  }

  /** carimbo de figura (imagem já carregada), centrado em x,y com lado máximo s */
  function desenharCarimbo(img, x, y, s) {
    const iw = img.naturalWidth || img.width || 1, ih = img.naturalHeight || img.height || 1;
    const k = s / Math.max(iw, ih);
    const w = iw * k, h = ih * k;
    c.globalAlpha = 1; c.shadowBlur = 0; c.globalCompositeOperation = 'source-over';
    c.drawImage(img, x - w / 2, y - h / 2, w, h);
    sujar(x - w / 2, y - h / 2, x + w / 2, y + h / 2, 2);
  }

  return motor;
}
