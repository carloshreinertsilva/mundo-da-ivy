// Figuras do Tangram, em unidades de uma grade.
//
// 1) Figuras "separadas" (`formas`, faixas de baixo): formas SEM rotação, desenhadas no lugar.
//    Formas iguais têm a mesma `chave` (cabem em qualquer um dos dois lugares).
//    Regra do desenho: as caixas das formas não se sobrepõem (o ímã fica claro para a criança).
// 2) Figuras "inteiras" (`partes`, faixa 2): peças encostadas umas nas outras formando UMA silhueta sem
//    divisões. Cada parte = { f: forma do molde, a: ângulo (graus, horário), em: [x, y] onde fica o
//    vértice 0 do molde }. Servem para montar sem giro (a peça já vem virada certo) ou com giro (a criança
//    toca na peça para girar de 90 em 90 graus).

const COR = {
  coral: '#FF7A6B', manga: '#FFC93C', anil: '#3D6FD9', rosa: '#F0508A', lilas: '#A77BCB',
  grama: '#9CD66B', mata: '#5DAA45', ceu: '#8FD8E8', marrom: '#B07A4F', creme: '#FFF1D6', laranja: '#FF9F45',
};
const ret = (x1, y1, x2, y2) => [[x1, y1], [x2, y1], [x2, y2], [x1, y2]];
const poli = (chave, pts, cor) => ({ tipo: 'poli', chave, pts, cor });
const circ = (chave, cx, cy, r, cor) => ({ tipo: 'circulo', chave, cx, cy, r, cor });

export const FIGURAS = {
  sorvete: {
    w: 3, h: 6,
    formas: [
      circ('bola', 1.5, 0.9, 0.9, COR.rosa),
      circ('bola', 1.5, 2.7, 0.9, COR.ceu),
      poli('tri-casquinha', [[0.6, 3.6], [2.4, 3.6], [1.5, 6]], COR.laranja),
    ],
  },
  pinheiro: {
    w: 4.4, h: 5.6,
    formas: [
      poli('tri-topo', [[2.2, 0], [3.3, 1.6], [1.1, 1.6]], COR.mata),
      poli('trap-meio', [[1.1, 1.6], [3.3, 1.6], [4.0, 3.3], [0.4, 3.3]], COR.grama),
      poli('trap-base', [[0.4, 3.3], [4.0, 3.3], [4.4, 4.4], [0, 4.4]], COR.mata),
      poli('ret-tronco', ret(1.8, 4.4, 2.6, 5.6), COR.marrom),
    ],
  },
  barco: {
    w: 6, h: 5.4,
    formas: [
      poli('tri-vela-esq', [[2.9, 0.4], [2.9, 3.7], [0.6, 3.7]], COR.creme),
      poli('tri-vela-dir', [[3.2, 1.2], [5.1, 3.7], [3.2, 3.7]], COR.manga),
      circ('sol', 5.3, 0.6, 0.5, COR.laranja),
      poli('trap-casco', [[0, 3.9], [6, 3.9], [5, 5.4], [1, 5.4]], COR.anil),
    ],
  },
  peixe: {
    w: 5.6, h: 4.1,
    formas: [
      circ('bolha', 0.7, 0.55, 0.35, COR.ceu),
      circ('bolha', 1.6, 0.45, 0.35, COR.ceu),
      poli('losango', [[0, 2.6], [2.1, 1.1], [4.2, 2.6], [2.1, 4.1]], COR.coral),
      poli('tri-cauda', [[4.2, 2.6], [5.6, 1.4], [5.6, 3.8]], COR.manga),
    ],
  },
  carro: {
    w: 6.4, h: 4.2,
    formas: [
      poli('trap-cabine', [[1.6, 0.2], [4.2, 0.2], [5, 1.6], [1, 1.6]], COR.ceu),
      poli('ret-corpo', ret(0, 1.6, 6.4, 2.8), COR.coral),
      circ('roda', 1.6, 3.5, 0.7, COR.lilas),
      circ('roda', 4.8, 3.5, 0.7, COR.lilas),
    ],
  },
  casa: {
    w: 7.8, h: 5.2,
    formas: [
      poli('tri-telhado', [[0.2, 2], [2.2, 0], [4.2, 2]], COR.coral),
      poli('quadrado', ret(0.6, 2, 3.8, 5.2), COR.manga),
      circ('sol', 4.8, 0.6, 0.5, COR.laranja),
      poli('tri-copa', [[5.4, 2.6], [6.6, 0.6], [7.8, 2.6]], COR.grama),
      poli('ret-tronco', ret(6.3, 2.6, 6.9, 5.2), COR.marrom),
    ],
  },
  foguete: {
    w: 5, h: 6,
    formas: [
      poli('tri-bico', [[1.6, 1.6], [2.5, 0], [3.4, 1.6]], COR.coral),
      poli('ret-corpo', ret(1.6, 1.6, 3.4, 4.8), COR.ceu),
      poli('tri-asa-esq', [[1.6, 3.4], [1.6, 5.0], [0.4, 5.0]], COR.rosa),
      poli('tri-asa-dir', [[3.4, 3.4], [4.6, 5.0], [3.4, 5.0]], COR.rosa),
      poli('tri-fogo', [[1.9, 4.8], [3.1, 4.8], [2.5, 6]], COR.manga),
    ],
  },
  robo: {
    w: 5, h: 6.2,
    formas: [
      poli('tri-antena', [[1.95, 0.9], [2.5, 0], [3.05, 0.9]], COR.coral),
      poli('ret-cabeca', ret(1.4, 0.9, 3.6, 2.5), COR.anil),
      poli('ret-corpo', ret(1, 2.5, 4, 4.9), COR.lilas),
      poli('ret-perna', ret(1.4, 4.9, 2.2, 6.2), COR.manga),
      poli('ret-perna', ret(2.8, 4.9, 3.6, 6.2), COR.manga),
    ],
  },
};

// ---------------- figuras inteiras (peças encostadas, com ângulo) ----------------
// moldes: o vértice 0 é o ponto de apoio (`em`); a rotação é em torno dele
const MOLDES = {
  Q: { pts: [[0, 0], [2, 0], [2, 2], [0, 2]] },          // quadrado 2 × 2
  T: { pts: [[0, 0], [2, 0], [0, 2]] },                   // triângulo retângulo grande (catetos 2)
  t: { pts: [[0, 0], [1, 0], [0, 1]] },                   // triângulo retângulo pequeno (catetos 1)
  R: { pts: [[0, 0], [2, 0], [2, 1], [0, 1]] },          // retângulo 2 × 1
  C: { r: 0.6 },                                          // círculo (roda)
};
const parte = (f, a, em, cor) => ({ f, a, em, cor });

const INTEIRAS = {
  'casa-inteira': [
    parte('Q', 0, [0, 3], COR.manga), parte('Q', 0, [2, 3], COR.laranja),
    parte('T', 180, [2, 3], COR.coral), parte('T', 270, [2, 3], COR.rosa),
  ],
  'peixe-inteiro': [
    parte('Q', 0, [1, 0], COR.coral),
    parte('t', 270, [3, 1], COR.manga), parte('t', 0, [3, 1], COR.laranja),
    parte('t', 270, [0, 1], COR.anil), parte('t', 0, [0, 1], COR.ceu),
  ],
  'gato-inteiro': [
    parte('Q', 0, [1, 1], COR.laranja), parte('t', 270, [1, 1], COR.coral), parte('t', 180, [3, 1], COR.coral),
    parte('Q', 0, [1, 3], COR.manga), parte('R', 0, [3, 4], COR.marrom),
  ],
  'foguete-inteiro': [
    parte('Q', 0, [1, 2], COR.ceu), parte('Q', 0, [1, 4], COR.anil),
    parte('t', 180, [2, 2], COR.coral), parte('t', 270, [2, 2], COR.rosa),
    parte('t', 180, [1, 6], COR.manga), parte('t', 270, [3, 6], COR.laranja),
  ],
  'barco-inteiro': [
    parte('R', 0, [1, 4], COR.anil), parte('R', 0, [3, 4], COR.lilas),
    parte('t', 90, [1, 4], COR.ceu), parte('t', 0, [5, 4], COR.ceu),
    parte('T', 180, [3, 4], COR.creme), parte('t', 270, [3, 4], COR.manga),
  ],
  'trem-inteiro': [
    parte('Q', 0, [0, 0], COR.coral), parte('R', 0, [2, 1], COR.anil), parte('R', 0, [4, 1], COR.lilas),
    parte('t', 270, [6, 2], COR.manga), parte('R', 90, [5, -1], COR.marrom),
    parte('C', 0, [1, 2.6], COR.grama), parte('C', 0, [4.5, 2.6], COR.grama),
  ],
};

const girarPt = ([x, y], graus) => {
  const r = (graus * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
  return [x * c - y * s, x * s + y * c];
};
const arred = (n) => Math.round(n * 1e6) / 1e6;

function centroide(pts) {
  let A = 0, cx = 0, cy = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
    const k = x0 * y1 - x1 * y0;
    A += k; cx += (x0 + x1) * k; cy += (y0 + y1) * k;
  }
  return [cx / (3 * A), cy / (3 * A)];
}

/** menor giro (45, 90, 180) que deixa a forma igual; 360 se nenhum */
function simetria(local) {
  const chave = (pts) => pts.map(([x, y]) => `${arred(x).toFixed(3)},${arred(y).toFixed(3)}`).sort().join(' ');
  const base = chave(local);
  for (const g of [45, 90, 180]) if (chave(local.map((p) => girarPt(p, g))) === base) return g;
  return 360;
}

// monta a figura inteira: caixa normalizada (começa em 0,0) e `formas` (só para contar peças)
for (const [nome, partes] of Object.entries(INTEIRAS)) {
  const absolutas = partes.map((p) => {
    const m = MOLDES[p.f];
    if (m.r) return { tipo: 'circulo', cx: p.em[0], cy: p.em[1], r: m.r };
    return { tipo: 'poli', pts: m.pts.map((q) => { const [x, y] = girarPt(q, p.a); return [x + p.em[0], y + p.em[1]]; }) };
  });
  const xs = [], ys = [];
  absolutas.forEach((f) => {
    if (f.tipo === 'circulo') { xs.push(f.cx - f.r, f.cx + f.r); ys.push(f.cy - f.r, f.cy + f.r); } else f.pts.forEach(([x, y]) => { xs.push(x); ys.push(y); });
  });
  const x0 = Math.min(...xs), y0 = Math.min(...ys);
  FIGURAS[nome] = {
    inteira: true,
    w: arred(Math.max(...xs) - x0), h: arred(Math.max(...ys) - y0),
    partes: partes.map((p) => ({ ...p, em: [p.em[0] - x0, p.em[1] - y0] })),
  };
  FIGURAS[nome].formas = FIGURAS[nome].partes; // quantas peças (o index conta por aqui)
}

/**
 * Formas prontas para o tabuleiro, nas coordenadas da figura:
 *   { chave, cor, abs (desenho na silhueta), centro [x, y], caixa { w, h }, toque? { w, h },
 *     local (desenho da peça, centrado em 0,0 e sem giro quando `giro`), ang, sim }
 * Sem giro, a peça já vem desenhada no ângulo certo e a chave inclui o ângulo (só serve no lugar igual).
 */
export function formasDaFigura(fig, { giro = false } = {}) {
  if (!fig.partes) {
    return fig.formas.map((f) => {
      const bb = f.tipo === 'circulo'
        ? { x: f.cx - f.r, y: f.cy - f.r, w: f.r * 2, h: f.r * 2 }
        : (() => { const xs = f.pts.map((p) => p[0]), ys = f.pts.map((p) => p[1]); const x = Math.min(...xs), y = Math.min(...ys); return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y }; })();
      const c = [bb.x + bb.w / 2, bb.y + bb.h / 2];
      const local = f.tipo === 'circulo' ? { tipo: 'circulo', cx: 0, cy: 0, r: f.r } : { tipo: 'poli', pts: f.pts.map(([x, y]) => [x - c[0], y - c[1]]) };
      return { chave: f.chave, cor: f.cor, abs: f, centro: c, caixa: { w: bb.w, h: bb.h }, local, ang: 0, sim: 360 };
    });
  }
  return fig.partes.map((p) => {
    const m = MOLDES[p.f];
    if (m.r) {
      const abs = { tipo: 'circulo', cx: p.em[0], cy: p.em[1], r: m.r };
      return { chave: p.f, cor: p.cor, abs, centro: [...p.em], caixa: { w: m.r * 2, h: m.r * 2 }, local: { tipo: 'circulo', cx: 0, cy: 0, r: m.r }, ang: 0, sim: 1 };
    }
    const c0 = centroide(m.pts);
    const canon = m.pts.map(([x, y]) => [x - c0[0], y - c0[1]]);
    const R = Math.max(...canon.map(([x, y]) => Math.hypot(x, y)));
    const sim = simetria(canon);
    const [ccx, ccy] = girarPt(c0, p.a);
    const centro = [ccx + p.em[0], ccy + p.em[1]];
    const abs = { tipo: 'poli', pts: m.pts.map((q) => { const [x, y] = girarPt(q, p.a); return [x + p.em[0], y + p.em[1]]; }) };
    const angNorm = ((p.a % sim) + sim) % sim;
    // com giro: a peça é o molde "deitado" e o CSS gira; sem giro: já desenhada virada
    const local = { tipo: 'poli', pts: giro ? canon : canon.map((q) => girarPt(q, p.a)) };
    // caixa quadrada (o giro não muda o tamanho); o lugar de toque é menor (peças encostadas)
    return {
      chave: giro ? p.f : `${p.f}@${angNorm}`, cor: p.cor, abs, centro,
      caixa: { w: R * 2, h: R * 2 }, toque: { w: R * 1.1, h: R * 1.1 }, local, ang: p.a, sim,
    };
  });
}
