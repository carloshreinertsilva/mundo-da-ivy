// Recorte das imagens em peças: retângulos de cantos redondos (níveis fáceis) ou peças de
// quebra-cabeça de verdade, com saliências e encaixes gerados por código (níveis avançados).
// Tudo em coordenadas da cena (LARGURA × ALTURA); cada peça vira um <svg> com a imagem recortada.

export const LARGURA = 1200;
export const ALTURA = 900;

// Molde do "botão" da peça, relativo ao meio da borda, em unidades do tamanho do botão:
// [t (ao longo da borda), v (para fora da peça)]. Pescoço estreito e cabeça redonda.
const MOLDE = [
  ['L', [-0.10, 0]],
  ['C', [-0.06, 0], [-0.05, 0.05], [-0.09, 0.10]],
  ['C', [-0.15, 0.18], [-0.12, 0.29], [0, 0.29]],
  ['C', [0.12, 0.29], [0.15, 0.18], [0.09, 0.10]],
  ['C', [0.05, 0.05], [0.06, 0], [0.10, 0]],
];

const r1 = (n) => Math.round(n * 10) / 10;

/** comandos de uma borda de A até B; k = +1 saliência para fora, -1 encaixe para dentro, 0 reta */
function borda(ax, ay, bx, by, k, s) {
  if (!k) return ` L${r1(bx)},${r1(by)}`;
  const L = Math.hypot(bx - ax, by - ay);
  const dx = (bx - ax) / L, dy = (by - ay) / L;
  const nx = dy, ny = -dx; // normal para fora num contorno no sentido horário (y para baixo)
  const p = ([t, v]) => {
    const u = L / 2 + t * s, w = v * s * k;
    return `${r1(ax + dx * u + nx * w)},${r1(ay + dy * u + ny * w)}`;
  };
  let d = '';
  for (const [cmd, ...pts] of MOLDE) d += ` ${cmd}${pts.map(p).join(' ')}`;
  return d + ` L${r1(bx)},${r1(by)}`;
}

function retanguloRedondo(x, y, w, h, r) {
  return `M${r1(x + r)},${r1(y)} H${r1(x + w - r)} Q${r1(x + w)},${r1(y)} ${r1(x + w)},${r1(y + r)}`
    + ` V${r1(y + h - r)} Q${r1(x + w)},${r1(y + h)} ${r1(x + w - r)},${r1(y + h)}`
    + ` H${r1(x + r)} Q${r1(x)},${r1(y + h)} ${r1(x)},${r1(y + h - r)}`
    + ` V${r1(y + r)} Q${r1(x)},${r1(y)} ${r1(x + r)},${r1(y)} Z`;
}

/**
 * Corta a cena em cols × lins. tipo: 'reto' | 'encaixe'.
 * Devolve [{ id, col, lin, caminho, caixa: {x,y,w,h}, celula: {x,y,w,h} }] em coordenadas da cena.
 */
export function recortar(cols, lins, tipo, rng) {
  const cw = LARGURA / cols, ch = ALTURA / lins;
  const s = Math.min(cw, ch);
  const encaixe = tipo === 'encaixe';
  const m = encaixe ? Math.ceil(s * 0.3) : 4;
  const sorteio = () => (rng() < 0.5 ? 1 : -1);
  // hor[l][c]: borda entre a linha l-1 e l (sinal +1 = saliência para baixo); ver[l][c]: entre colunas c-1 e c (+1 = para a direita)
  const hor = Array.from({ length: lins }, () => Array.from({ length: cols }, sorteio));
  const ver = Array.from({ length: lins }, () => Array.from({ length: cols }, sorteio));
  const pecas = [];
  for (let l = 0; l < lins; l++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cw, y = l * ch;
      let caminho;
      if (encaixe) {
        const cima = l > 0 ? -hor[l][c] : 0;
        const baixo = l < lins - 1 ? hor[l + 1][c] : 0;
        const esq = c > 0 ? -ver[l][c] : 0;
        const dir = c < cols - 1 ? ver[l][c + 1] : 0;
        caminho = `M${r1(x)},${r1(y)}`
          + borda(x, y, x + cw, y, cima, s)
          + borda(x + cw, y, x + cw, y + ch, dir, s)
          + borda(x + cw, y + ch, x, y + ch, baixo, s)
          + borda(x, y + ch, x, y, esq, s) + ' Z';
      } else {
        caminho = retanguloRedondo(x + 1.5, y + 1.5, cw - 3, ch - 3, s * 0.08);
      }
      pecas.push({
        id: `p${l}-${c}`, col: c, lin: l, caminho,
        celula: { x, y, w: cw, h: ch },
        caixa: { x: x - m, y: y - m, w: cw + 2 * m, h: ch + 2 * m },
      });
    }
  }
  return pecas;
}

let contador = 0;

/**
 * <svg> de uma peça: mostra a parte `caixa` da imagem, recortada pelo `caminho` (deslocado de dx, dy).
 * Na "peça falsa" do "Qual peça falta?", o formato é o do buraco e o conteúdo vem de outro lugar.
 */
export function svgPeca(url, { caixa, caminho, dx = 0, dy = 0, contorno = true }) {
  const id = `qc-recorte-${++contador}`;
  const tr = dx || dy ? ` transform="translate(${r1(dx)} ${r1(dy)})"` : '';
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `${r1(caixa.x)} ${r1(caixa.y)} ${r1(caixa.w)} ${r1(caixa.h)}`);
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('class', 'qc-peca-svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `<defs><clipPath id="${id}"><path d="${caminho}"${tr}/></clipPath></defs>`
    + `<g clip-path="url(#${id})"><rect x="${r1(caixa.x)}" y="${r1(caixa.y)}" width="${r1(caixa.w)}" height="${r1(caixa.h)}" fill="#FFF8EC"/>`
    + `<image href="${url}" x="0" y="0" width="${LARGURA}" height="${ALTURA}" preserveAspectRatio="none"/></g>`
    + (contorno ? `<path d="${caminho}"${tr} class="qc-peca-borda"/>` : '');
  return svg;
}

/** <svg> do tamanho da cena com os contornos de todas as peças (o "desenho" das peças no tabuleiro) */
export function svgContornos(pecas, classe = 'qc-contornos') {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `0 0 ${LARGURA} ${ALTURA}`);
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('class', classe);
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = pecas.map((p) => `<path d="${p.caminho}"/>`).join('');
  return svg;
}
