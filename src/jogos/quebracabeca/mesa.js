// A "mesa" de um tabuleiro: tabuleiro + bandeja + peças que se arrastam com o dedo.
//
// Arrasto com Pointer Events ouvidos na JANELA pelo número do dedo (não depende de captura: no iPhone, trocar a
// captura no meio do toque avisa 'lostpointercapture' e a peça caía da mão). A peça sobe ao pegar (escala 1.08 + sombra), segue o
// dedo com `translate` (sem atraso, sem top/left), nunca sai da mesa e cada peça tem o seu ponteiro
// (multitoque não quebra). Também funciona por toque-toque: toca na peça (ela pulsa) e toca no lugar.
// Ímã generoso: encaixa se soltar perto do alvo certo (fração `ima` do tamanho da peça).
// Errou o lugar: a peça volta para a bandeja com mola (sem som de erro). Parado 8 s: uma peça pulsa
// junto com o lugar dela (essa ajuda automática NÃO conta contra as estrelas: quem para para olhar não
// é punido; só a ajuda que vem depois de dois erros conta).
//
// Área de toque: toda peça solta tem pelo menos TOQUE_MIN px de área de toque (invisível) em volta, mesmo
// que o desenho seja pequeno; se duas áreas se cruzam, ganha a peça cujo centro está mais perto do dedo.
//
// Giro (tangram da faixa 2, `mec.girar = passo em graus`): toque simples gira a peça, arrastar move.
// Peça solta no lugar certo mas virada errado fica "pousada" ali; cada toque gira e, quando o ângulo
// bate, ela encaixa.
//
// A mecânica entrega:
//   tabuleiro          elemento com o desenho do tabuleiro (a mesa só posiciona)
//   pecas  [{ id, chave, el, ang? }]      el = conteúdo visual (img, svg...); ang = ângulo inicial (giro)
//   alvos  [{ id, chave, el?, ang?, sim? }]  el = visual opcional do alvo; ang/sim = ângulo e simetria (giro)
//   extras [{ chave, el }]  elementos extras posicionados pelo layout (ex.: botão de espiar)
//   layout(W, H, sangria) -> { tab, bandeja, alvos: { id: { caixa, toque } }, pecas: { id: { w, h } }, extras? }
//   ima, tocarDireto (toque na peça já tenta o único alvo livre), aoEncaixar, aoErrar, aoGiroErrado, aoTerminar

import { el, aoTocar } from '../../core/ui.js';
import { FALAS } from '../../dados/falas.js';
import { FALAS_QUEBRACABECA as F } from './falas.js';

const LIMIAR_ARRASTO = 9;      // px até virar arrasto (antes disso é toque)
const ESCALA_PEGA = 1.08;
const ESPERA_DICA = 8000;
const FOLGA_DEDO = 26;         // px: dedo que encostou logo ao lado de uma peça da bandeja ainda pega a peça
export const TOQUE_MIN = 64;   // px: menor área de toque de uma peça solta

/** diferença de ângulo cabe na simetria da forma? (ex.: quadrado = 90°, retângulo = 180°) */
export function anguloCombina(d, sim = 360) {
  if (!sim || sim <= 1) return true;
  const r = ((d % sim) + sim) % sim;
  return r < 0.5 || r > sim - 0.5;
}

export function criarMesa(ctx, raiz, mec) {
  const { fx, som, guia, rng } = ctx;
  const mesaEl = el('div.qc-mesa');
  const bandejaEl = el('div.qc-bandeja');
  const camadaAlvos = el('div.qc-camada-alvos');
  mesaEl.append(bandejaEl, mec.tabuleiro, camadaAlvos);
  mec.tabuleiro.classList.add('qc-tabuleiro');
  const extras = mec.extras || [];
  extras.forEach((x) => mesaEl.append(x.el));
  raiz.append(mesaEl);

  const passoGiro = mec.girar || 0;
  let vivo = true;
  let L = null;          // último layout
  let W = 0, H = 0;
  let selecionada = null;
  let terminou = false;
  let dicaFalada = false;
  let giroFalado = false;
  let timerDica = 0;
  let pararDicas = [];
  const timers = new Set();
  const depois = (ms, fn) => { const t = setTimeout(() => { timers.delete(t); if (vivo) fn(); }, ms); timers.add(t); return t; };
  const api = { ajudas: 0, erros: 0 };

  // ---------------- alvos ----------------
  const alvos = mec.alvos.map((a) => {
    const alvoEl = el('div.qc-alvo', { 'aria-hidden': 'true' });
    if (a.el) alvoEl.append(a.el);
    if (ctx.debug) {
      alvoEl.dataset.alvo = a.chave;
      if (passoGiro) { alvoEl.dataset.ang = String(a.ang || 0); alvoEl.dataset.sim = String(a.sim ?? 360); }
    }
    camadaAlvos.append(alvoEl);
    const alvo = { ...a, el: alvoEl, ocupado: null };
    aoTocar(alvoEl, () => tocarAlvo(alvo), { som: null, imediato: true });
    return alvo;
  });

  /** a peça serve neste alvo? (mesma forma e, no giro, o mesmo ângulo a menos da simetria) */
  function combina(p, a) {
    if (a.chave !== p.chave) return false;
    return !passoGiro || anguloCombina(p.ang - (a.ang || 0), a.sim);
  }

  // ---------------- peças ----------------
  const ordem = rng.embaralhar(mec.pecas.map((_, i) => i));
  const pecas = mec.pecas.map((p, i) => {
    const pecaEl = el('div.qc-peca', { role: 'button', 'aria-label': p.rotulo || 'peça' }, el('div.qc-peca-dentro', p.el));
    if (ctx.debug) pecaEl.dataset.peca = p.chave;
    mesaEl.append(pecaEl);
    const peca = {
      ...p, el: pecaEl, slot: ordem.indexOf(i), estado: 'bandeja', cx: 0, cy: 0, escala: 1, w: 0, h: 0,
      ang: p.ang || 0, ponteiro: null, erros: 0, jit: { x: rng() - 0.5, y: rng() - 0.5 },
    };
    return peca;
  });

  /** meia-largura e meia-altura da área de toque (nunca menor que TOQUE_MIN) */
  function meiaArea(p) {
    let w = p.w * p.escala, h = p.h * p.escala;
    if (passoGiro && p.ang % 180) [w, h] = [h, w];
    return { x: Math.max(w, TOQUE_MIN) / 2, y: Math.max(h, TOQUE_MIN) / 2 };
  }

  function aplicar(p) {
    p.el.style.translate = `${Math.round(p.cx - p.w / 2)}px ${Math.round(p.cy - p.h / 2)}px`;
    p.el.style.scale = String(p.escala);
    if (passoGiro) p.el.style.rotate = `${p.ang}deg`;
    if (ctx.debug) {
      const m = meiaArea(p);
      p.el.dataset.toque = `${Math.round(m.x * 2)}x${Math.round(m.y * 2)}`;
      if (passoGiro) p.el.dataset.ang = String(((p.ang % 360) + 360) % 360);
    }
  }

  // ---------------- layout ----------------
  let slots = { pos: [], s: 1 };
  function calcularSlots() {
    const b = L.bandeja;
    const n = pecas.length;
    const pw = Math.max(...pecas.map((p) => p.w)), ph = Math.max(...pecas.map((p) => p.h));
    const pad = 8;
    const bw = Math.max(40, b.w - pad * 2), bh = Math.max(40, b.h - pad * 2);
    let melhor = { s: 0, cols: 1 };
    for (let cols = 1; cols <= n; cols++) {
      const lins = Math.ceil(n / cols);
      const s = Math.min(bw / (cols * pw * 1.04), bh / (lins * ph * 1.04));
      if (s > melhor.s + 1e-6) melhor = { s, cols };
    }
    const s = Math.min(mec.escalaMaxBandeja ?? 1, melhor.s);
    const cols = melhor.cols, lins = Math.ceil(n / cols);
    const cw = bw / cols, ch = bh / lins;
    const pos = [];
    for (let i = 0; i < n; i++) {
      const c = i % cols, l = Math.floor(i / cols);
      // a última linha incompleta fica centralizada
      const naLinha = l === lins - 1 ? n - l * cols : cols;
      const desloc = (cols - naLinha) * cw / 2;
      pos.push({ x: b.x + pad + desloc + cw * (c + 0.5), y: b.y + pad + ch * (l + 0.5), folgaX: Math.max(0, cw - pw * s) / 2, folgaY: Math.max(0, ch - ph * s) / 2 });
    }
    slots = { pos, s };
  }
  function posBandeja(p) {
    const q = slots.pos[p.slot];
    return { x: q.x + p.jit.x * q.folgaX * 0.8, y: q.y + p.jit.y * q.folgaY * 0.8 };
  }

  /** quanto a mesa pode passar da borda do palco até a borda da tela (para aproveitar a largura no retrato) */
  function sangria() {
    // margem do palco (não a posição na tela: durante a animação de entrada da tela ela ainda está mudando)
    let esq = 0, dir = 0;
    for (let e = raiz; e && e !== document.body; e = e.parentElement) {
      const cs = getComputedStyle(e);
      esq += (parseFloat(cs.marginLeft) || 0) + (e === raiz ? 0 : parseFloat(cs.paddingLeft) || 0);
      dir += (parseFloat(cs.marginRight) || 0) + (e === raiz ? 0 : parseFloat(cs.paddingRight) || 0);
      if (e.classList.contains('palco')) break;
    }
    return { esq: Math.max(0, Math.min(16, esq)), dir: Math.max(0, Math.min(16, dir)) };
  }

  function relayout() {
    if (!vivo) return;
    caixaMesa = null;
    W = raiz.clientWidth; H = raiz.clientHeight;
    if (W < 10 || H < 10) return;
    L = mec.layout(W, H, sangria());
    const pos = (e, r) => { Object.assign(e.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px` }); };
    pos(mec.tabuleiro, L.tab);
    pos(bandejaEl, L.bandeja);
    for (const x of extras) {
      const r = L.extras?.[x.chave];
      x.el.hidden = !r;
      if (r) pos(x.el, r);
    }
    for (const a of alvos) {
      const r = L.alvos[a.id];
      a.caixa = r.caixa; a.toque = r.toque || r.caixa;
      pos(a.el, a.toque);
    }
    for (const p of pecas) {
      const t = L.pecas[p.id];
      p.w = t.w; p.h = t.h;
      p.el.style.width = `${p.w}px`; p.el.style.height = `${p.h}px`;
    }
    calcularSlots();
    mesaEl.classList.add('qc-sem-anim');
    for (const p of pecas) {
      if (p.ponteiro !== null) continue;
      if (p.estado === 'encaixada' || p.estado === 'pousada') {
        const c = (p.estado === 'encaixada' ? p.alvo : p.pouso).caixa;
        p.cx = c.x + c.w / 2; p.cy = c.y + c.h / 2; p.escala = 1;
      } else {
        const q = posBandeja(p);
        p.cx = q.x; p.cy = q.y; p.escala = slots.s;
        if (p.estado !== 'bandeja') p.estado = 'bandeja';
      }
      aplicar(p);
    }
    void mesaEl.offsetWidth;
    requestAnimationFrame(() => mesaEl.classList.remove('qc-sem-anim'));
  }

  // ---------------- arrasto ----------------
  let caixaMesa = null; // medida ao encostar o dedo: medir a cada movimento atrasa o arrasto
  function coords(ev) {
    const r = caixaMesa || (caixaMesa = mesaEl.getBoundingClientRect());
    return { x: ev.clientX - r.left, y: ev.clientY - r.top };
  }

  /** onde a peça está NA TELA: voltando para a bandeja, ela ainda não chegou em cx/cy */
  function centroVisivel(p) {
    if (!p.el.classList.contains('qc-voltando')) return { x: p.cx, y: p.cy };
    const r = p.el.getBoundingClientRect();
    return { x: r.left + r.width / 2 - caixaMesa.left, y: r.top + r.height / 2 - caixaMesa.top };
  }

  /** a peça "pegável" mais perto do dedo, dentro da área de toque dela (no caminho de volta também vale) */
  function pecaNoPonto(c, folga = 0) {
    let melhor = null, dmin = Infinity;
    for (const p of pecas) {
      if (p.estado === 'encaixada' || p.ponteiro !== null) continue;
      const m = meiaArea(p);
      const q = centroVisivel(p);
      const f = p.el.classList.contains('qc-voltando') ? FOLGA_DEDO : folga; // peça andando é mais difícil de acertar
      if (Math.abs(c.x - q.x) > m.x + f || Math.abs(c.y - q.y) > m.y + f) continue;
      const d = Math.hypot(c.x - q.x, c.y - q.y);
      if (d < dmin) { dmin = d; melhor = p; }
    }
    return melhor;
  }

  /** peça que acabou de ser solta e passou por aqui voltando: a criança encostou nela, mas ela já tinha andado */
  function pecaNoCaminho(c) {
    const agora = performance.now();
    return pecas.find((p) => {
      if (p.estado !== 'bandeja' || p.ponteiro !== null || !p.solta || agora - p.solta.t > 500) return false;
      const dx = p.cx - p.solta.x, dy = p.cy - p.solta.y;
      const k = Math.max(0, Math.min(1, ((c.x - p.solta.x) * dx + (c.y - p.solta.y) * dy) / (dx * dx + dy * dy || 1)));
      return Math.hypot(c.x - p.solta.x - dx * k, c.y - p.solta.y - dy * k) <= meiaArea(p).x;
    });
  }

  // um só ouvinte na mesa decide qual peça o dedo pegou (área de toque mínima; a mais perto ganha)
  function aoApertarMesa(ev) {
    reiniciarDica();
    if (!vivo || terminou || (ev.button !== undefined && ev.button > 0)) return;
    if (ev.target.closest?.('[data-qc-botao]')) return; // botões da mesa (espiar) não pegam peça
    caixaMesa = null;
    // dedo novo e sozinho: se alguma peça ficou presa a um dedo que o aparelho não avisou que saiu, solta
    if (ev.isPrimary) pecas.forEach((q) => { if (q.ponteiro !== null) largar(q, { pointerId: q.ponteiro }, true); });
    const c = coords(ev);
    const p = pecaNoPonto(c) || pecaNoCaminho(c) || (dentro(c.x, c.y, L.bandeja) ? pecaNoPonto(c, FOLGA_DEDO) : null);
    if (!p) return;
    ev.stopPropagation();
    apertar(p, ev);
  }
  mesaEl.addEventListener('pointerdown', aoApertarMesa, true);
  const doDedo = (ev) => pecas.find((p) => p.ponteiro === ev.pointerId);
  const aoMoverDedo = (ev) => { const p = doDedo(ev); if (p) mover(p, ev); };
  const aoSairDedo = (ev) => { const p = doDedo(ev); if (p) largar(p, ev, ev.type === 'pointercancel'); };
  window.addEventListener('pointermove', aoMoverDedo, true);
  window.addEventListener('pointerup', aoSairDedo, true);
  window.addEventListener('pointercancel', aoSairDedo, true);

  function apertar(p, ev) {
    ev.preventDefault();
    // só o mouse precisa de captura (para continuar o arrasto fora da janela); o dedo já é sempre seguido
    if (ev.pointerType === 'mouse') { try { mesaEl.setPointerCapture(ev.pointerId); } catch { /* segue sem ela */ } }
    let visivel = centroVisivel(p); // pega onde ela está, mesmo no meio do caminho de volta
    { // pega pelo lugar de onde ela acabou de sair: ela pula de volta para baixo do dedo
      const c = coords(ev), m = meiaArea(p);
      if (p.solta && (Math.abs(c.x - visivel.x) > m.x + FOLGA_DEDO || Math.abs(c.y - visivel.y) > m.y + FOLGA_DEDO)) visivel = c;
      p.solta = null;
    }
    p.cx = visivel.x; p.cy = visivel.y;
    if (p.estado === 'voando') p.estado = 'bandeja';
    p.ponteiro = ev.pointerId;
    const c = coords(ev);
    p.inicio = { x: ev.clientX, y: ev.clientY };
    p.desloc = { x: c.x - p.cx, y: c.y - p.cy };
    p.moveu = false;
    p.el.classList.remove('qc-voltando');
    p.el.classList.add('qc-pegando');
    p.escalaAntes = p.escala;
    p.escala = p.escala * 1.06;
    aplicar(p);
  }

  function mover(p, ev) {
    if (p.ponteiro !== ev.pointerId) return;
    if (!p.moveu) {
      const dx = ev.clientX - p.inicio.x, dy = ev.clientY - p.inicio.y;
      if (dx * dx + dy * dy < LIMIAR_ARRASTO * LIMIAR_ARRASTO) return;
      p.moveu = true;
      p.estado = 'arrastando';
      p.pouso = null;
      pararDicaDe(p);
      if (selecionada && selecionada !== p) desselecionar();
      if (selecionada === p) desselecionar();
      p.el.classList.add('qc-arrastando');
      p.escala = ESCALA_PEGA;
      som.tocar('toque');
    }
    const c = coords(ev);
    // o centro da peça nunca sai da mesa (sempre dá para pegar de novo)
    p.cx = Math.max(4, Math.min(W - 4, c.x - p.desloc.x));
    p.cy = Math.max(4, Math.min(H - 4, c.y - p.desloc.y));
    aplicar(p);
    marcarPerto(p);
  }

  /** o lugar certo acende quando a peça chega perto (dentro do ímã) */
  let perto = null;
  function raioIma(p) { return Math.max(34, (mec.ima ?? 0.35) * Math.sqrt(p.w * p.h)); }
  function marcarPerto(p) {
    let achou = null;
    if (p && p.estado === 'arrastando') {
      const raio = raioIma(p);
      for (const a of alvos) {
        if (a.ocupado || a.chave !== p.chave) continue;
        const c = centro(a.caixa);
        if (Math.hypot(c.x - p.cx, c.y - p.cy) <= raio) { achou = a; break; }
      }
    }
    if (achou === perto) return;
    perto?.el.classList.remove('qc-perto');
    perto = achou;
    perto?.el.classList.add('qc-perto');
  }

  function largar(p, ev, cancelou) {
    if (p.ponteiro === null || p.ponteiro !== ev.pointerId) return;
    // dedo rápido: o último pedaço do caminho só vem no aviso de soltar; sem ele a peça cai antes do lugar
    if (!cancelou && vivo && !terminou) mover(p, ev);
    p.ponteiro = null;
    p.el.classList.remove('qc-pegando', 'qc-arrastando');
    marcarPerto(null);
    if (!vivo || terminou) return;
    if (!p.moveu) {
      p.escala = p.escalaAntes ?? slots.s;
      if (p.estado === 'bandeja') { const q = posBandeja(p); p.cx = q.x; p.cy = q.y; p.escala = slots.s; }
      else if (p.pouso) { const q = centro(p.pouso.caixa); p.cx = q.x; p.cy = q.y; }
      aplicar(p);
      if (!cancelou) tocarPeca(p);
      return;
    }
    if (cancelou) { voltar(p); return; }
    soltar(p);
  }

  function centro(r) { return { x: r.x + r.w / 2, y: r.y + r.h / 2 }; }
  function dentro(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }

  /** alvo livre mais perto da peça entre os que passam no filtro */
  function maisPerto(p, filtro) {
    let melhor = null, dmin = Infinity;
    for (const a of alvos) {
      if (a.ocupado || !filtro(a)) continue;
      const c = centro(a.caixa);
      const d = Math.hypot(c.x - p.cx, c.y - p.cy);
      if (d < dmin) { dmin = d; melhor = a; }
    }
    return { a: melhor, d: dmin };
  }

  function soltar(p) {
    const raio = raioIma(p);
    const certo = maisPerto(p, (a) => combina(p, a));
    if (certo.a && certo.d <= raio) { encaixar(p, certo.a); return; }
    if (passoGiro) {
      // lugar certo, mas virada errado: fica pousada ali esperando os toques de girar
      const forma = maisPerto(p, (a) => a.chave === p.chave);
      if (forma.a && forma.d <= raio) { pousar(p, forma.a); return; }
    }
    const noTabuleiro = dentro(p.cx, p.cy, L.tab) || alvos.some((a) => !a.ocupado && dentro(p.cx, p.cy, a.toque));
    voltar(p);
    if (noTabuleiro) errou(p);
  }

  function pousar(p, a) {
    p.estado = 'pousada';
    p.pouso = a;
    const c = centro(a.caixa);
    p.cx = c.x; p.cy = c.y; p.escala = 1;
    p.el.classList.add('qc-voltando', 'qc-pousada');
    aplicar(p);
    depois(560, () => p.el.classList.remove('qc-voltando'));
    som.tocar('pop');
    if (!giroFalado) { giroFalado = true; mec.aoGiroErrado?.(p); }
  }

  function voltar(p) {
    p.estado = 'bandeja';
    p.pouso = null;
    p.solta = { x: p.cx, y: p.cy, t: performance.now() };
    p.el.classList.remove('qc-pousada');
    const q = posBandeja(p);
    p.cx = q.x; p.cy = q.y; p.escala = slots.s;
    p.el.classList.add('qc-voltando');
    aplicar(p);
    depois(560, () => p.el.classList.remove('qc-voltando'));
  }

  function encaixar(p, a) {
    p.estado = 'encaixada';
    p.alvo = a;
    p.pouso = null;
    a.ocupado = p;
    if (selecionada === p) desselecionar();
    pararDicaDe(p);
    // alguma peça pousada (virada errado) neste lugar volta para a bandeja
    pecas.forEach((q) => { if (q !== p && q.estado === 'pousada' && q.pouso === a) voltar(q); });
    const c = centro(a.caixa);
    p.cx = c.x; p.cy = c.y; p.escala = 1;
    p.el.classList.remove('qc-pousada');
    p.el.classList.add('qc-voltando', 'qc-encaixada');
    a.el.classList.add('qc-ocupado');
    delete p.el.dataset.peca;
    delete a.el.dataset.alvo;
    aplicar(p);
    som.tocar('certo');
    depois(260, () => { fx.estrelas(p.el, { quantidade: 5 }); p.el.classList.add('qc-brilho'); });
    depois(560, () => p.el.classList.remove('qc-voltando'));
    reiniciarDica();
    mec.aoEncaixar?.(p, a);
    if (alvos.every((x) => x.ocupado)) {
      terminou = true;
      bandejaEl.classList.add('qc-vazia');
      clearTimeout(timerDica);
      pararTodasDicas();
      depois(250, () => mec.aoTerminar?.());
    }
  }

  function errou(p) {
    p.erros++;
    api.erros++;
    if (mec.aoErrar) mec.aoErrar(p);
    // 2º erro: a resposta pulsa. "Qual peça falta?" conta os erros do tabuleiro; os outros, os da peça.
    if (mec.dicaPorTotal ? api.erros === 2 : p.erros === 2) {
      const certa = mec.dicaPorTotal ? pecas.find((q) => q.estado !== 'encaixada' && alvos.some((a) => !a.ocupado && a.chave === q.chave)) : p;
      if (certa) mostrarDica(certa, true);
    }
  }

  // ---------------- toque-toque (ou girar) ----------------
  function selecionar(p) {
    desselecionar();
    selecionada = p;
    p.el.classList.add('qc-selecionada');
    som.tocar('pop');
  }
  function desselecionar() {
    if (!selecionada) return;
    selecionada.el.classList.remove('qc-selecionada');
    selecionada = null;
  }

  function girar(p) {
    p.ang += passoGiro;
    som.tocar('virar');
    aplicar(p);
    if (p.estado === 'pousada' && p.pouso && !p.pouso.ocupado && combina(p, p.pouso)) {
      const a = p.pouso;
      depois(200, () => { if (p.estado === 'pousada' && p.ponteiro === null && !a.ocupado && combina(p, a)) encaixar(p, a); });
    }
  }

  function tocarPeca(p) {
    reiniciarDica();
    if (passoGiro) { girar(p); return; }
    if (mec.tocarDireto) {
      const livre = alvos.find((a) => !a.ocupado);
      if (livre) tentar(p, livre);
      return;
    }
    if (selecionada === p) { desselecionar(); return; }
    selecionar(p);
  }

  function tocarAlvo(a) {
    if (!vivo || terminou || a.ocupado) return;
    reiniciarDica();
    if (!selecionada) { fx.pular(a.el); return; }
    const p = selecionada;
    desselecionar();
    tentar(p, a);
  }

  /** leva a peça voando até o alvo; se não for o lugar dela, ela volta para a bandeja */
  function tentar(p, a) {
    pararDicaDe(p);
    if (combina(p, a) && !a.ocupado) { encaixar(p, a); return; }
    p.estado = 'voando';
    const c = centro(a.caixa);
    p.cx = c.x; p.cy = c.y; p.escala = Math.max(slots.s, 0.9);
    p.el.classList.add('qc-voltando');
    aplicar(p);
    depois(380, () => { if (p.estado !== 'voando') return; fx.balancar(p.el.firstChild); voltar(p); errou(p); });
  }

  // ---------------- ajuda ----------------
  function pararDicaDe(p) {
    pararDicas = pararDicas.filter((d) => { if (d.peca === p) { d.parar(); return false; } return true; });
  }
  function pararTodasDicas() { pararDicas.forEach((d) => d.parar()); pararDicas = []; }

  function mostrarDica(p, porErro = false) {
    const a = alvos.find((x) => !x.ocupado && combina(p, x)) || alvos.find((x) => !x.ocupado && x.chave === p.chave);
    if (!a) return;
    pararTodasDicas();
    const pararP = fx.pulsar(p.el);
    a.el.classList.add('qc-alvo-dica');
    pararDicas.push({ peca: p, parar: () => { pararP(); a.el.classList.remove('qc-alvo-dica'); } });
    // só a ajuda que vem depois de dois erros conta; a ajuda de quem parou para olhar é de graça
    if (porErro) { api.ajudas++; guia.dizer(FALAS.dica); } else if (!dicaFalada) { dicaFalada = true; guia.dizer(F.dicaParada); }
  }

  function reiniciarDica() {
    clearTimeout(timerDica);
    if (!vivo || terminou) return;
    timerDica = setTimeout(() => {
      if (!vivo || terminou) return;
      if (pecas.some((p) => p.ponteiro !== null)) { reiniciarDica(); return; }
      const soltas = pecas.filter((p) => (p.estado === 'bandeja' || p.estado === 'pousada') && alvos.some((a) => !a.ocupado && a.chave === p.chave));
      if (soltas.length) mostrarDica(rng.escolher(soltas));
      reiniciarDica();
    }, ESPERA_DICA);
  }

  relayout();
  // entrada: peças surgem da bandeja com mola, uma a uma
  pecas.forEach((p) => fx.entrar(p.el.firstChild, 120 + p.slot * 70));
  reiniciarDica();

  Object.assign(api, {
    el: mesaEl,
    relayout,
    pecas, alvos,
    get layout() { return L; },
    /** pausa/retoma a ajuda automática (ex.: enquanto a criança espia a figura) */
    reiniciarDica,
    destruir() {
      vivo = false;
      clearTimeout(timerDica);
      timers.forEach(clearTimeout); timers.clear();
      pararTodasDicas();
      mesaEl.removeEventListener('pointerdown', aoApertarMesa, true);
      window.removeEventListener('pointermove', aoMoverDedo, true);
      window.removeEventListener('pointerup', aoSairDedo, true);
      window.removeEventListener('pointercancel', aoSairDedo, true);
      mesaEl.remove();
    },
  });
  return api;
}

/** divide a área em tabuleiro (com a proporção pedida) e bandeja; retrato: em cima/embaixo; paisagem: lado a lado */
export function dividir(W, H, aspecto, { fracRetrato = 0.56, fracPaisagem = 0.58, gap = 12 } = {}) {
  const paisagem = W > H * 1.12;
  if (paisagem) {
    const tw = Math.min(H * aspecto, W * fracPaisagem), th = tw / aspecto;
    return { paisagem, tab: { x: 0, y: (H - th) / 2, w: tw, h: th }, bandeja: { x: tw + gap, y: 0, w: W - tw - gap, h: H } };
  }
  const th = Math.min(W / aspecto, H * fracRetrato), tw = th * aspecto;
  return { paisagem, tab: { x: (W - tw) / 2, y: 0, w: tw, h: th }, bandeja: { x: 0, y: th + gap, w: W, h: H - th - gap } };
}

/**
 * Como `dividir`, mas no retrato estreito deixa o tabuleiro passar a margem do palco até a borda da tela
 * quando isso faz a menor célula (altura `fracCelula` do tabuleiro) chegar a `alvoPx`.
 */
export function dividirLargo(W, H, aspecto, opcoes, sangria, fracCelula, alvoPx = 72) {
  const d = dividir(W, H, aspecto, opcoes);
  const extra = (sangria?.esq || 0) + (sangria?.dir || 0);
  if (d.paisagem || !extra || d.tab.h * fracCelula >= alvoPx) return { ...d, sangrou: false };
  // pode também crescer um pouco para baixo (a bandeja continua com pelo menos 38% da altura)
  const frac = Math.min(0.62, Math.max(opcoes?.fracRetrato ?? 0.56, alvoPx / fracCelula / H));
  const d2 = dividir(W + extra, H, aspecto, { ...opcoes, fracRetrato: frac });
  if (d2.tab.h <= d.tab.h + 0.5) return { ...d, sangrou: false };
  const tab = { ...d2.tab, x: d2.tab.x - sangria.esq };
  const gap = d.bandeja.y - d.tab.h;
  return { ...d, sangrou: true, tab, bandeja: { x: 0, y: tab.h + gap, w: W, h: H - tab.h - gap } };
}

/** melhor grade para n itens de proporção (w/h) = asp numa área; devolve { cols, lins, s } com s = altura do item */
export function grade(n, area, asp = 1, folga = 1.2) {
  let melhor = { cols: 1, lins: n, s: 0 };
  for (let cols = 1; cols <= n; cols++) {
    const lins = Math.ceil(n / cols);
    const s = Math.min(area.w / (cols * asp * folga), area.h / (lins * folga));
    if (s > melhor.s) melhor = { cols, lins, s };
  }
  return melhor;
}
