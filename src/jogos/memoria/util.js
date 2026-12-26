// Utilidades do jogo Memória: relógio (timers que somem no destruir), grades que cabem na tela
// e os desenhos em SVG (verso das cartas, cortina, casinha).

/** timers e rAF agrupados: tudo é limpo de uma vez em `limpar()` */
export function criarRelogio() {
  const timers = new Set();
  const quadros = new Set();
  const aoLimparFns = new Set();
  let vivo = true;
  const r = {
    get vivo() { return vivo; },
    depois(ms, fn) {
      const t = setTimeout(() => { timers.delete(t); if (vivo) fn(); }, ms);
      timers.add(t);
      return t;
    },
    cancelar(t) { clearTimeout(t); timers.delete(t); },
    aguardar(ms) { return new Promise((res) => r.depois(ms, res)); },
    quadro(fn) {
      const q = requestAnimationFrame(() => { quadros.delete(q); if (vivo) fn(); });
      quadros.add(q);
      return q;
    },
    /** espera a fala terminar, mas nunca mais que `maximo` ms */
    falar(promessa, maximo = 2600) { return Promise.race([promessa, r.aguardar(maximo)]); },
    aoLimpar(fn) { aoLimparFns.add(fn); return () => aoLimparFns.delete(fn); },
    limpar() {
      vivo = false;
      aoLimparFns.forEach((fn) => { try { fn(); } catch { /* nada */ } }); aoLimparFns.clear();
      timers.forEach(clearTimeout); timers.clear();
      quadros.forEach(cancelAnimationFrame); quadros.clear();
    },
  };
  return r;
}

/**
 * melhor grade de cartas (cols × linhas = n) numa área W×H, com cartas de proporção entre aspMin e aspMax
 * (largura/altura). Maximiza o menor lado da carta. Nunca usa fileiras muito compridas (razão ≤ 4).
 */
export function gradeDeCartas(n, W, H, { gap = 10, aspMin = 0.74, aspMax = 1.3, maxW = 190, alvo = 72 } = {}) {
  const g = melhorGrade(n, W, H, { gap, aspMin, aspMax, maxW, razao: 4 });
  // se nenhuma grade "equilibrada" chega ao alvo de toque (ex.: 20 cartas em paisagem baixa),
  // aceita fileiras mais compridas (10×2) quando elas dão cartas maiores
  if (g && Math.min(g.w, g.h) < alvo) {
    const g2 = melhorGrade(n, W, H, { gap, aspMin, aspMax, maxW, razao: 6 });
    if (g2 && Math.min(g2.w, g2.h) > Math.min(g.w, g.h)) return g2;
  }
  return g;
}

function melhorGrade(n, W, H, { gap, aspMin, aspMax, maxW, razao }) {
  let melhor = null;
  for (let cols = 1; cols <= n; cols++) {
    if (n % cols) continue;
    const linhas = n / cols;
    if (Math.max(cols, linhas) / Math.min(cols, linhas) > razao) continue;
    let w = (W - gap * (cols - 1)) / cols;
    let h = (H - gap * (linhas - 1)) / linhas;
    if (w / h > aspMax) w = h * aspMax;
    if (w / h < aspMin) h = w / aspMin;
    if (w > maxW) { h = h * (maxW / w); w = maxW; }
    // cartas "em pé" parecem mais com cartas: ganham um bônus pequeno; desempate pela maior área
    const nota = Math.min(w, h) * (w <= h * 1.02 ? 1.08 : 1) + w * h / 100000;
    if (!melhor || nota > melhor.nota) melhor = { cols, linhas, w: Math.floor(w), h: Math.floor(h), nota };
  }
  return melhor;
}

/** melhor grade de n quadrados numa área W×H (para figuras e casinhas); `proporcao` = altura/largura */
export function caber(n, W, H, { max = 170, min = 56, folga = 0.2, proporcao = 1, minCols = 1 } = {}) {
  let melhor = { s: 0, cols: n };
  for (let cols = Math.min(n, minCols); cols <= n; cols++) {
    const linhas = Math.ceil(n / cols);
    // evita fileira final muito vazia (ex.: 4 + 1)
    if (linhas > 1 && n % cols && n % cols < cols / 2) continue;
    const s = Math.min(W / (cols * (1 + folga)), H / (linhas * proporcao * (1 + folga)));
    if (s > melhor.s) melhor = { s, cols };
  }
  return { s: Math.max(min, Math.min(max, Math.floor(melhor.s))), cols: melhor.cols };
}

/**
 * espera `ms` ou um toque em algum dos `alvos` (o que vier primeiro). Toques nos primeiros `minimo` ms são
 * ignorados (para o mesmo toque que respondeu não pular a comemoração). Devolve 'tempo' ou 'toque'.
 */
export function esperarOuToque(relogio, ms, alvos, { minimo = 150 } = {}) {
  const lista = (Array.isArray(alvos) ? alvos : [alvos]).filter(Boolean);
  const inicio = performance.now();
  return new Promise((res) => {
    let feito = false;
    const fim = (motivo) => {
      if (feito) return;
      feito = true;
      relogio.cancelar(t);
      tirar?.();
      lista.forEach((a) => a.removeEventListener('pointerdown', aoToque, true));
      if (motivo !== 'limpo') res(motivo); // destruído: a espera fica pendente para nada continuar

    };
    const aoToque = (ev) => { if (ev.button > 0 || performance.now() - inicio < minimo) return; fim('toque'); };
    let tirar = null;
    const t = relogio.depois(ms, () => fim('tempo'));
    lista.forEach((a) => a.addEventListener('pointerdown', aoToque, true));
    tirar = relogio.aoLimpar(() => fim('limpo'));
  });
}

/**
 * comemoração de um acerto: com a voz ligada, pelo menos `ms` e até a Ivy terminar a frase (um toque não corta);
 * sem voz, `ms` ou um toque na tela.
 */
export async function comemorarFala(ctx, relogio, ms, alvos) {
  if (!ctx.voz.ligada) { await esperarOuToque(relogio, ms, alvos); return; }
  await relogio.aguardar(ms);
  await ctx.voz.terminar();
  if (!relogio.vivo) await new Promise(() => {}); // destruído: nada continua
}

/** sinal que pode ser disparado por fora (ex.: o botão "pronto!") ou pelo tempo */
export function criarSinal() {
  let resolver = null;
  let disparado = false;
  return {
    esperar(relogio, ms) {
      if (disparado) return Promise.resolve('toque');
      return new Promise((res) => {
        const t = relogio.depois(ms, () => { resolver = null; res('tempo'); });
        resolver = () => { relogio.cancelar(t); resolver = null; res('toque'); };
      });
    },
    disparar() { disparado = true; resolver?.(); },
  };
}

// ---------------- desenhos ----------------

/** desenho do centro do verso das cartas: 'patinha' (da Amora), 'laco' ou 'estrela' */
export const VERSOS = {
  patinha: `<svg viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="44" fill="#fff" stroke="#3B2440" stroke-width="5"/>
    <ellipse cx="50" cy="63" rx="19" ry="16" fill="#F0508A"/>
    <ellipse cx="27" cy="44" rx="8" ry="10" transform="rotate(-20 27 44)" fill="#F0508A"/>
    <ellipse cx="41" cy="30" rx="8" ry="10" transform="rotate(-6 41 30)" fill="#F0508A"/>
    <ellipse cx="59" cy="30" rx="8" ry="10" transform="rotate(6 59 30)" fill="#F0508A"/>
    <ellipse cx="73" cy="44" rx="8" ry="10" transform="rotate(20 73 44)" fill="#F0508A"/>
    <ellipse cx="44" cy="58" rx="5" ry="3" fill="#fff" opacity=".45"/>
  </svg>`,
  laco: `<svg viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="44" fill="#fff" stroke="#3B2440" stroke-width="5"/>
    <path d="M46 52 L40 78 L48 72 L52 80 L54 54 Z" fill="#E04480" stroke="#3B2440" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M50 48 C38 30 18 28 18 44 C18 60 38 60 50 50 Z" fill="#F0508A" stroke="#3B2440" stroke-width="4" stroke-linejoin="round"/>
    <path d="M50 48 C62 30 82 28 82 44 C82 60 62 60 50 50 Z" fill="#F0508A" stroke="#3B2440" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="50" cy="49" r="8" fill="#FF8DB5" stroke="#3B2440" stroke-width="4"/>
    <path d="M26 42 Q30 36 37 38" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>
  </svg>`,
  estrela: `<svg viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="44" fill="#fff" stroke="#3B2440" stroke-width="5"/>
    <path d="M50 17 L59.5 38 L82 40.5 L65 56 L70 78.5 L50 67 L30 78.5 L35 56 L18 40.5 L40.5 38 Z"
      fill="#FFC93C" stroke="#3B2440" stroke-width="4.5" stroke-linejoin="round"/>
    <circle cx="43" cy="51" r="3.2" fill="#3B2440"/><circle cx="57" cy="51" r="3.2" fill="#3B2440"/>
    <path d="M45 58 Q50 62 55 58" fill="none" stroke="#3B2440" stroke-width="3" stroke-linecap="round"/>
  </svg>`,
};

/** ícone do botão "pronto!" (um visto) */
export const SVG_PRONTO = `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="#fff" stroke="#3B2440" stroke-width="4"/><path d="M13 25 L21 33 L36 16" fill="none" stroke="#3B2440" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/**
 * letras que se confundem em muitas fontes: "I" maiúsculo com serifas (barrinhas em cima e embaixo)
 * e "l" minúsculo com a curvinha no pé — igual ao jogo Letras.
 */
export const SVG_LETRA = {
  I: `<svg viewBox="0 0 60 100" aria-hidden="true"><path d="M10 9 H50 M30 9 V91 M10 91 H50" fill="none" stroke="currentColor" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  l: `<svg viewBox="0 0 50 100" aria-hidden="true"><path d="M20 7 V74 Q20 92 38 90" fill="none" stroke="currentColor" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

/** casinha com porta (a porta é um elemento à parte, por cima do vão) */
export function svgCasinha(cor) {
  return `<svg viewBox="0 0 100 115" class="mem-casa-svg" aria-hidden="true">
    <rect x="7" y="42" width="86" height="70" rx="8" fill="${cor}" stroke="#3B2440" stroke-width="4.5"/>
    <rect x="68" y="12" width="11" height="22" rx="2" fill="#B98A5A" stroke="#3B2440" stroke-width="3.5"/>
    <path d="M2 48 L50 6 L98 48 Z" fill="#FF7A6B" stroke="#3B2440" stroke-width="4.5" stroke-linejoin="round"/>
    <circle cx="50" cy="31" r="7" fill="#FFF3B0" stroke="#3B2440" stroke-width="3"/>
    <path d="M20 108 V72 A30 22 0 0 1 80 72 V108 Z" fill="#FFF8EC" stroke="#3B2440" stroke-width="4"/>
  </svg>`;
}
