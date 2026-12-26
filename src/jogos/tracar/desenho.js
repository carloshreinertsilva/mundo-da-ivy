// Desenho de uma forma para traçar: forma "gordinha" clara ao fundo, tracejado com setas, números de ordem,
// tinta arco-íris que revela o traço até onde o dedo foi, ponto atual (anel verde + bichinho) e a mãozinha
// que demonstra. Também calcula a geometria (pontos amostrados ao longo de cada traço) usada pelo jogo.
//
//   const d = montarForma(forma, { faixa, semTracejado, bicho, folha });
//   alvo.append(d.svg);                    // o svg já vem medido (ver medir())
//   d.atual(i)                             // traço i é o atual (anteriores feitos, seguintes esmaecidos)
//   d.pintar(i, s)                         // revela o traço i até o comprimento s e leva o cursor junto
//   d.completarTudo()                      // pinta a forma inteira
//
// Coordenadas: cada letra (célula) é desenhada no seu quadro 100×100 e deslocada por (dx, dy) dentro do svg;
// os pontos de d.tracos[i].pts já estão nas coordenadas do svg (viewBox).

import { arteURL } from '../../core/recursos.js';

const NS = 'http://www.w3.org/2000/svg';
const ESPESSURA = [0.17, 0.145, 0.125]; // largura da forma clara, em fração do tamanho da forma, por faixa
const CORES_ARCO = ['#F0508A', '#FF7A6B', '#FFB020', '#7CC74A', '#3D9BE0', '#3D6FD9', '#A77BCB'];
const AMEIXA = '#3B2440';

let contador = 0;

function s(tag, atributos = {}, ...filhos) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(atributos)) if (v !== undefined && v !== null) e.setAttribute(k, String(v));
  for (const f of filhos) if (f) e.append(f);
  return e;
}

/** caminho da imagem de um bichinho/figura: chave de arte ou 'personagem:amora' */
export function urlFigura(nome) {
  if (!nome) return null;
  if (nome === 'personagem:leleco') return 'assets/chars/leleco.webp'; // o Leleco não tem "_rosto"
  if (nome.startsWith('personagem:')) return `assets/chars/${nome.slice(11)}_rosto.webp`;
  if (nome === 'amora') return 'assets/chars/amora_rosto.webp';
  return arteURL(nome);
}

/** mede os traços de todas as células num svg escondido (getTotalLength precisa do caminho no documento) */
function medir(celulas, passo) {
  const svg = s('svg', { width: 0, height: 0, style: 'position:absolute;left:-9999px;top:0;visibility:hidden' });
  document.body.append(svg);
  try {
    return celulas.map((c) => {
      const tracos = c.tracos.map((d) => {
        const p = s('path', { d });
        svg.append(p);
        const L = p.getTotalLength();
        const n = Math.max(2, Math.ceil(L / passo));
        const pts = [];
        for (let i = 0; i <= n; i++) {
          const q = p.getPointAtLength((L * i) / n);
          pts.push({ x: q.x, y: q.y, s: (L * i) / n });
        }
        return { d, L, pts };
      });
      const todos = tracos.flatMap((t) => t.pts);
      const caixa = {
        x0: Math.min(...todos.map((p) => p.x)), x1: Math.max(...todos.map((p) => p.x)),
        y0: Math.min(...todos.map((p) => p.y)), y1: Math.max(...todos.map((p) => p.y)),
      };
      return { ...c, tracos, caixa };
    });
  } finally {
    svg.remove();
  }
}

/** ponto e direção (unitária) no comprimento s de uma lista de pontos amostrados */
export function pontoNoTraco(pts, sAlvo) {
  const L = pts[pts.length - 1].s;
  const sv = Math.max(0, Math.min(L, sAlvo));
  let i = 0;
  while (i < pts.length - 2 && pts[i + 1].s < sv) i++;
  const a = pts[i], b = pts[i + 1];
  const t = b.s > a.s ? (sv - a.s) / (b.s - a.s) : 0;
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}
function direcao(pts, sAlvo, janela) {
  const a = pontoNoTraco(pts, sAlvo - janela), b = pontoNoTraco(pts, sAlvo + janela);
  const dx = b.x - a.x, dy = b.y - a.y, m = Math.hypot(dx, dy) || 1;
  return { x: dx / m, y: dy / m };
}

// mãozinha (ponta do dedo em 0,0)
function criarMao(escala) {
  const g = s('g', { class: 'trc-mao', opacity: 0 });
  const corpo = s('g', { transform: `scale(${escala}) rotate(-24)` },
    s('rect', { x: -9, y: 22, width: 44, height: 38, rx: 14, fill: '#FFE1C4', stroke: AMEIXA, 'stroke-width': 4 }),
    s('ellipse', { cx: -9, cy: 40, rx: 8, ry: 12, fill: '#FFE1C4', stroke: AMEIXA, 'stroke-width': 4, transform: 'rotate(-30 -9 40)' }),
    s('rect', { x: -8, y: -2, width: 16, height: 42, rx: 8, fill: '#FFE1C4', stroke: AMEIXA, 'stroke-width': 4 }),
    s('path', { d: 'M8 30 V24 M21 30 V22', stroke: AMEIXA, 'stroke-width': 3.5, 'stroke-linecap': 'round' }),
    s('rect', { x: -5, y: 1, width: 10, height: 8, rx: 4, fill: '#fff', opacity: 0.7 }),
  );
  g.append(corpo);
  return g;
}

/**
 * Monta o svg de uma forma.
 * opções: faixa (0–2), semTracejado, bicho (nome da arte do bichinho que anda junto), folha (modo folha de conferência:
 * tudo visível, ponto de partida de cada traço marcado).
 */
export function montarForma(forma, { faixa = 0, semTracejado = false, bicho = 'abelha', folha = false } = {}) {
  const id = ++contador;
  const palavra = forma.celulas.length > 1;
  // passo de amostragem: fino o bastante para seguir curvas (≈ 1/150 do tamanho)
  const medidas0 = medir(forma.celulas, 0.6);

  // ---- posição das letras (palavras: lado a lado, mesma linha de base) ----
  const ESPACO = 20, LARGURA_MIN = 16;
  let cursor = 0;
  const celulas = medidas0.map((c) => {
    if (!palavra) return { ...c, dx: 0, dy: 0 };
    const w = c.caixa.x1 - c.caixa.x0;
    const larg = Math.max(LARGURA_MIN, w);
    const dx = cursor + (larg - w) / 2 - c.caixa.x0;
    cursor += larg + ESPACO;
    return { ...c, dx, dy: 0 };
  });

  // ---- tamanho de referência S (tolerância, espessuras) ----
  // letras, números e palavras usam a pauta comum (topo 12, altura-x 48, base 88, descendente 110) e o mesmo
  // S: assim todas as minúsculas ficam na mesma escala (o "o" não fica do tamanho do "b").
  const comPauta = !!forma.pauta;
  let S;
  if (palavra || comPauta) S = 76;
  else {
    const k = celulas[0].caixa;
    S = Math.max(24, k.x1 - k.x0, k.y1 - k.y0);
  }
  const Wf = S * ESPESSURA[faixa] * (palavra ? 0.9 : 1) * (forma.espessura || 1);
  const Wp = Wf * 0.66;
  const Wd = Math.max(0.6, S * 0.02);
  const rBadge = S * 0.06;
  const rCursor = S * 0.085;
  const tamBicho = S * 0.2;

  // ---- traços em coordenadas do svg ----
  const tracos = [];
  celulas.forEach((c, ic) => {
    c.tracos.forEach((t, it) => {
      tracos.push({
        celula: ic, noCelula: it, totalNaCelula: c.tracos.length, letra: c.letra, numeroFixo: c.numeros?.[it],
        d: t.d, L: t.L, dx: c.dx, dy: c.dy,
        pts: t.pts.map((p) => ({ x: p.x + c.dx, y: p.y + c.dy, s: p.s })),
      });
    });
  });
  const todos = tracos.flatMap((t) => t.pts);
  const caixa = {
    x0: Math.min(...todos.map((p) => p.x)), x1: Math.max(...todos.map((p) => p.x)),
    y0: Math.min(...todos.map((p) => p.y)), y1: Math.max(...todos.map((p) => p.y)),
  };

  // ---- números de ordem: ao lado do ponto de partida, para fora da letra, fugindo dos traços e dos outros números ----
  const badges = [];
  const longe = (x, y, minimo) => todos.every((p) => (p.x - x) ** 2 + (p.y - y) ** 2 >= minimo * minimo);
  tracos.forEach((t) => {
    if (t.totalNaCelula < 2) return;
    if (t.numeroFixo) { // posição escolhida à mão (no quadro 100×100 da letra)
      badges.push({ x: t.numeroFixo[0] + t.dx, y: t.numeroFixo[1] + t.dy, traco: t, n: t.noCelula + 1 });
      return;
    }
    const p0 = t.pts[0];
    const dir = direcao(t.pts, Math.min(t.L, S * 0.05), Math.min(t.L / 2, S * 0.04));
    const k = celulas[t.celula].caixa;
    const centro = { x: (k.x0 + k.x1) / 2 + t.dx, y: (k.y0 + k.y1) / 2 + t.dy };
    const fora = { x: p0.x - centro.x, y: p0.y - centro.y };
    const perp = { x: -dir.y, y: dir.x };
    const lado = perp.x * fora.x + perp.y * fora.y >= 0 ? 1 : -1;
    const rot = (v, g) => { const r = (g * Math.PI) / 180; return { x: v.x * Math.cos(r) - v.y * Math.sin(r), y: v.x * Math.sin(r) + v.y * Math.cos(r) }; };
    const atras = { x: -dir.x, y: -dir.y };
    const pFora = { x: perp.x * lado, y: perp.y * lado };
    // ordem de preferência: para fora da letra, para fora inclinado para trás, atrás, o outro lado...
    const candidatos = [pFora, rot(pFora, lado * 40), atras, rot(atras, 45), rot(atras, -45),
      { x: -pFora.x, y: -pFora.y }, rot(atras, 100), rot(atras, -100), dir];
    const dist = rCursor + rBadge * 1.2;
    let escolhido = null, reserva = null;
    for (const v of candidatos) {
      for (const fator of [1, 1.35]) {
        const x = p0.x + v.x * dist * fator, y = p0.y + v.y * dist * fator;
        const livreBadge = badges.every((b) => Math.hypot(b.x - x, b.y - y) >= rBadge * 2.3);
        if (!livreBadge) continue;
        if (!reserva) reserva = { x, y };
        if (longe(x, y, Wf * 0.5 + rBadge * 0.7)) { escolhido = { x, y }; break; }
      }
      if (escolhido) break;
    }
    const pos = escolhido || reserva || { x: p0.x - dir.x * dist, y: p0.y - dir.y * dist };
    badges.push({ ...pos, traco: t, n: t.noCelula + 1 });
  });

  // ---- caixa de visão ----
  const pad = S * 0.2;
  let vx0 = caixa.x0 - pad, vx1 = caixa.x1 + pad, vy0 = caixa.y0 - pad, vy1 = caixa.y1 + pad;
  if (comPauta) {
    // quadro fixo da pauta: todas as letras (e números) na mesma escala, a linha de base sempre no mesmo lugar
    const padP = S * 0.26;
    const yBase = forma.pauta === 'minuscula' ? 110 : 88;
    vy0 = Math.min(vy0, 12 - padP); vy1 = Math.max(vy1, yBase + padP);
    if (!palavra) { vx0 = Math.min(vx0, 10 - padP); vx1 = Math.max(vx1, 90 + padP); }
  }
  for (const b of badges) {
    vx0 = Math.min(vx0, b.x - rBadge * 1.4); vx1 = Math.max(vx1, b.x + rBadge * 1.4);
    vy0 = Math.min(vy0, b.y - rBadge * 1.4); vy1 = Math.max(vy1, b.y + rBadge * 1.4);
  }
  if (forma.tipo === 'caminho') { // espaço para a figura de chegada
    const fim = tracos[tracos.length - 1].pts.at(-1);
    const m = S * 0.17;
    vx0 = Math.min(vx0, fim.x - m); vx1 = Math.max(vx1, fim.x + m);
    vy0 = Math.min(vy0, fim.y - m); vy1 = Math.max(vy1, fim.y + m);
  }
  const vb = { x: vx0, y: vy0, w: vx1 - vx0, h: vy1 - vy0 };

  const svg = s('svg', {
    class: `trc-svg${semTracejado ? ' sem-tracejado' : ''}${folha ? ' folha' : ''}`,
    viewBox: `${vb.x.toFixed(2)} ${vb.y.toFixed(2)} ${vb.w.toFixed(2)} ${vb.h.toFixed(2)}`,
    preserveAspectRatio: 'xMidYMid meet', 'aria-hidden': 'true',
  });
  const defs = s('defs');
  svg.append(defs);

  // ---- pauta (linhas de caderno) ----
  if (forma.pauta) {
    const g = s('g', { class: 'trc-pauta' });
    const linhas = forma.pauta === 'minuscula'
      ? [[12, 'topo'], [48, 'meio'], [88, 'base'], [110, 'desc']]
      : [[12, 'topo'], [88, 'base']];
    for (const [y, tipo] of linhas) {
      if (y < vb.y || y > vb.y + vb.h) continue;
      g.append(s('line', {
        x1: vb.x, x2: vb.x + vb.w, y1: y, y2: y, class: `trc-linha ${tipo}`,
        'stroke-width': tipo === 'base' ? S * 0.014 : S * 0.01,
        'stroke-dasharray': tipo === 'base' ? null : `${S * 0.03} ${S * 0.03}`,
      }));
    }
    svg.append(g);
  }

  // ---- camadas ----
  const gForma = s('g', { class: 'trc-forma' });
  const gFundos = s('g', { class: 'trc-fundos' });
  const gTintas = s('g', { class: 'trc-tintas' });
  const gGuias = s('g', { class: 'trc-guias' });
  const gNumeros = s('g', { class: 'trc-numeros' });
  const gTopo = s('g', { class: 'trc-topo' });
  gForma.append(gFundos, gTintas, gGuias, gNumeros);
  svg.append(gForma, gTopo);

  // gradiente arco-íris por célula (no espaço da célula)
  celulas.forEach((c, ic) => {
    const k = c.caixa;
    const grad = s('linearGradient', {
      id: `trc-arco-${id}-${ic}`, gradientUnits: 'userSpaceOnUse',
      x1: k.x0, y1: k.y0, x2: k.x1 + 1, y2: k.y1 + 1,
    });
    CORES_ARCO.forEach((cor, i) => grad.append(s('stop', { offset: `${(i / (CORES_ARCO.length - 1)) * 100}%`, 'stop-color': cor })));
    defs.append(grad);
  });

  const transl = (t) => (t.dx || t.dy ? `translate(${t.dx} ${t.dy})` : null);
  const ehPonto = (t) => t.L < S * 0.08; // pingo do i e do j

  tracos.forEach((t, i) => {
    t.fundo = s('path', { d: t.d, transform: transl(t), class: 'trc-fundo', 'stroke-width': ehPonto(t) ? Wf * 1.05 : Wf });
    gFundos.append(t.fundo);
    t.tinta = s('path', {
      d: t.d, transform: transl(t), class: 'trc-tinta', stroke: `url(#trc-arco-${id}-${t.celula})`,
      'stroke-width': ehPonto(t) ? Wp * 1.2 : Wp, 'stroke-dasharray': `${t.L + 0.01} ${t.L + 10}`, 'stroke-dashoffset': t.L + 0.01,
    });
    gTintas.append(t.tinta);

    // tracejado + setas
    const g = s('g', { class: 'trc-guia-traco' });
    if (!ehPonto(t)) {
      g.append(s('path', {
        d: t.d, transform: transl(t), class: 'trc-tracejado', 'stroke-width': Wd,
        'stroke-dasharray': `${S * 0.045} ${S * 0.04}`,
      }));
      const passoSeta = S * 0.3;
      const k = Math.max(1, Math.floor(t.L / passoSeta));
      const tam = S * 0.042;
      for (let j = 0; j < k; j++) {
        const sp = (t.L * (j + 0.55)) / k;
        if (t.L > S * 0.25 && (sp < S * 0.12 || sp > t.L - S * 0.06)) continue;
        const p = pontoNoTraco(t.pts, sp);
        const dr = direcao(t.pts, sp, S * 0.025);
        const ang = (Math.atan2(dr.y, dr.x) * 180) / Math.PI;
        g.append(s('path', {
          d: `M${tam} 0 L${-tam * 0.75} ${-tam * 0.85} L${-tam * 0.35} 0 L${-tam * 0.75} ${tam * 0.85} Z`,
          transform: `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) rotate(${ang.toFixed(1)})`,
          class: 'trc-seta', 'stroke-width': tam * 0.28,
        }));
      }
    }
    t.guia = g;
    gGuias.append(g);
    if (folha) {
      const p0 = t.pts[0];
      gTopo.append(s('circle', { cx: p0.x, cy: p0.y, r: rCursor * 0.55, class: 'trc-partida-folha', 'stroke-width': S * 0.012 }));
    }
  });

  // números de ordem
  for (const b of badges) {
    const g = s('g', { class: 'trc-numero', transform: `translate(${b.x.toFixed(2)} ${b.y.toFixed(2)})` },
      s('circle', { r: rBadge, 'stroke-width': S * 0.012 }),
      s('text', { y: rBadge * 0.38, 'font-size': rBadge * 1.25, 'text-anchor': 'middle' }, document.createTextNode(String(b.n))));
    b.traco.numero = g;
    gNumeros.append(g);
  }

  // chegada do caminho (figura) e marquinha de chegada do traço atual
  if (forma.tipo === 'caminho' && forma.fim) {
    const fim = tracos[tracos.length - 1].pts.at(-1);
    const tam = S * 0.3;
    gTopo.append(s('image', {
      href: urlFigura(forma.fim), x: fim.x - tam / 2, y: fim.y - tam / 2, width: tam, height: tam, class: 'trc-chegada',
    }));
  }
  const marcaFim = s('circle', { r: rCursor * 0.42, class: 'trc-marca-fim', 'stroke-width': S * 0.014 });
  if (!folha && !semTracejado && forma.tipo !== 'caminho') gTopo.append(marcaFim);

  // cursor: anel verde pulsando + bichinho
  const anel = s('circle', { r: rCursor, class: 'trc-anel', 'stroke-width': S * 0.016 });
  const nomeBicho = forma.tipo === 'caminho' ? forma.inicio : bicho;
  const img = s('image', { href: urlFigura(nomeBicho), x: -tamBicho / 2, y: -tamBicho / 2, width: tamBicho, height: tamBicho, class: 'trc-bicho' });
  const gCursor = s('g', { class: 'trc-cursor' }, s('g', { class: 'trc-anel-pulso' }, anel), img);
  if (!folha) gTopo.append(gCursor);

  // demonstração: rastro + mãozinha
  const rastro = s('path', { class: 'trc-rastro', 'stroke-width': Wp * 0.9, opacity: 0 });
  gForma.append(rastro);
  const mao = criarMao(S * 0.0042);
  if (!folha) gTopo.append(mao);

  // ---- API ----
  let iAtual = 0;
  function moverCursor(x, y) { gCursor.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`); }
  function atual(i) {
    iAtual = i;
    tracos.forEach((t, j) => {
      const estado = j < i ? 'feito' : j === i ? 'atual' : 'futuro';
      for (const e of [t.guia, t.numero]) {
        if (!e) continue;
        e.classList.remove('feito', 'atual', 'futuro');
        e.classList.add(estado);
      }
      // em palavras, só a letra atual mostra os números
      if (t.numero) t.numero.classList.toggle('outra-letra', !folha && tracos[i] && t.celula !== tracos[i].celula);
      if (j < i) t.tinta.setAttribute('stroke-dashoffset', 0);
    });
    const t = tracos[i];
    if (!t) return;
    moverCursor(t.pts[0].x, t.pts[0].y);
    const fim = t.pts.at(-1);
    marcaFim.setAttribute('cx', fim.x); marcaFim.setAttribute('cy', fim.y);
    marcaFim.style.display = ehPonto(t) ? 'none' : '';
  }
  function pintar(i, sv) {
    const t = tracos[i];
    t.tinta.setAttribute('stroke-dashoffset', Math.max(0, t.L + 0.01 - sv));
    const p = pontoNoTraco(t.pts, sv);
    moverCursor(p.x, p.y);
  }
  function completarTudo() {
    tracos.forEach((t) => {
      t.tinta.setAttribute('stroke-dashoffset', 0);
      t.guia.classList.add('feito');
      t.numero?.classList.add('feito');
    });
    gCursor.style.display = 'none';
    marcaFim.style.display = 'none';
  }
  /** mostra o rastro de s0 até s1 do traço i e a mão no ponto s1 (opacidade a) */
  function demonstrar(i, s0, s1, a = 1) {
    const t = tracos[i];
    if (!t) return;
    rastro.setAttribute('d', t.d);
    if (t.dx || t.dy) rastro.setAttribute('transform', `translate(${t.dx} ${t.dy})`); else rastro.removeAttribute('transform');
    rastro.setAttribute('stroke-dasharray', `0 ${s0.toFixed(2)} ${Math.max(0.01, s1 - s0).toFixed(2)} ${(t.L + 10).toFixed(2)}`);
    rastro.setAttribute('opacity', (0.75 * a).toFixed(2));
    const p = pontoNoTraco(t.pts, s1);
    mao.setAttribute('transform', `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)})`);
    mao.setAttribute('opacity', a.toFixed(2));
  }
  function pararDemonstracao() { rastro.setAttribute('opacity', 0); mao.setAttribute('opacity', 0); }
  /** "a minha letra": desenha por cima do modelo o caminho que o dedo da criança fez (listas de pontos) */
  function mostrarTracoDaCrianca(listas) {
    const d = (listas || []).filter((l) => l.length > 1)
      .map((l) => l.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')).join(' ');
    if (!d) return null;
    const meu = s('path', { d, class: 'trc-meu', 'stroke-width': Math.max(Wd * 1.8, Wp * 0.3), pathLength: 1 });
    gForma.append(meu);
    return meu;
  }

  atual(0);
  if (folha) tracos.forEach((t) => { t.guia.classList.remove('futuro'); t.numero?.classList.remove('futuro', 'outra-letra'); });

  /** palavras em tela estreita: a "câmera" mostra a letra da vez (e um pedacinho das vizinhas) */
  function visaoDaCelula(ic) {
    const c = celulas[ic];
    const largura = Math.min(vb.w, c.caixa.x1 - c.caixa.x0 + 2 * pad + S * 0.5);
    const centro = (c.caixa.x0 + c.caixa.x1) / 2 + c.dx;
    const x = Math.max(vb.x, Math.min(vb.x + vb.w - largura, centro - largura / 2));
    return { x, y: vb.y, w: largura, h: vb.h };
  }
  function definirVisao(v) {
    svg.setAttribute('viewBox', `${v.x.toFixed(2)} ${v.y.toFixed(2)} ${v.w.toFixed(2)} ${v.h.toFixed(2)}`);
    visao = { ...v };
  }
  let visao = { ...vb };

  return {
    svg, tracos, celulas, S, caixa, vb, rCursor, palavra,
    get visao() { return visao; }, visaoDaCelula, definirVisao,
    get atualIndice() { return iAtual; },
    elementoCursor: gCursor, anel, marcaFim, gForma,
    atual, pintar, completarTudo, demonstrar, pararDemonstracao, mostrarTracoDaCrianca,
  };
}
