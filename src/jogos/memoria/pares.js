// Mecânica "Pares": cartas viradas para baixo; vira duas, acha os pares.
// - Faixa 0 começa com a "espiadinha" (cartas abertas por alguns segundos; um toque na mesa encerra na hora).
// - "I" maiúsculo é desenhado com serifas e o "l" minúsculo com curvinha (não se confundem).
// - Duas cartas abertas: a 3ª toque fica na fila (e apressa o fechamento das erradas), nunca abre uma 3ª.
// - Par formado: as cartas pulam, som 'certo', a Ivy diz o nome (e o porquê, nos pares "diferentes").
// - Errou: as cartas voltam depois de ~1 s (mais na faixa 0), sem som de erro.
// - Estrelas pelo número de tentativas extras (generoso).

import { el, aoTocar } from '../../core/ui.js';
import { imagemArte, rotuloArte } from '../../core/recursos.js';
import { umaDe } from '../../dados/falas.js';
import { FALAS_MEMORIA as F } from './falas.js';
import { sortearPares } from './conteudo.js';
import { gradeDeCartas, VERSOS, esperarOuToque, SVG_LETRA } from './util.js';

const CORES_TEXTO = ['#3D6FD9', '#F0508A', '#E8663A', '#8A56B4'];
const CORACAO = `<svg viewBox="0 0 40 36"><path d="M20 34 C8 25 2 18 2 11 C2 5 7 2 11.5 2 C15 2 18 4 20 7.5 C22 4 25 2 28.5 2 C33 2 38 5 38 11 C38 18 32 25 20 34 Z" fill="#F0508A" stroke="#3B2440" stroke-width="3" stroke-linejoin="round"/><ellipse cx="11" cy="10" rx="4" ry="2.6" fill="#fff" opacity=".6"/></svg>`;

export function jogarPares(ctx, relogio) {
  const { palco, nivel, faixa, rng, som, guia, fx } = ctx;
  const { depois, aguardar } = relogio;
  const pares = sortearPares(nivel, rng);
  const total = pares.length;
  const tempoVer = faixa === 0 ? 1500 : 1050;           // quanto tempo um par errado fica aberto
  const verso = ['patinha', 'laco', 'estrela'][(nivel.indice ?? 0) % 3];

  let achados = 0;
  let extras = 0;               // tentativas que não formaram par
  let travado = true;           // durante a entrada e a espiadinha
  let abertas = [];             // até 2 cartas abertas ainda não resolvidas
  let fila = null;              // carta tocada enquanto havia 2 abertas
  let timerFechar = null, abertasEm = 0;
  let falouErro = false;

  const mesa = el('div.mem-mesa', { dados: { verso, estado: 'olhando' } });
  const grade = el('div.mem-grade');
  mesa.append(grade);
  palco.append(mesa);

  // ---------- cartas ----------
  // a entrada das cartas dura no máximo ~0,6 s, qualquer que seja o tamanho do tabuleiro
  const passoEntrada = Math.min(55, Math.round(420 / (total * 2)));
  const cartas = rng.embaralhar(pares.flatMap((p) => p.frentes.map((frente, lado) => ({ par: p, frente, lado }))));
  cartas.forEach((c, i) => {
    c.aberta = false; c.achada = false;
    const frenteEl = el('div.mem-face.mem-frente', montarFrente(c.frente));
    if (c.frente.sombra) frenteEl.classList.add('sombra');
    if (c.frente.n) frenteEl.classList.add('quantidade');
    c.pulo = el('div.mem-pulo', el('div.mem-miolo', el('div.mem-face.mem-verso', { html: VERSOS[verso] }), frenteEl));
    c.el = el('button.mem-carta', { type: 'button', 'aria-label': 'carta virada' }, c.pulo);
    c.el.style.setProperty('--atraso', `${60 + i * passoEntrada}ms`);
    if (ctx.debug) c.el.dataset.par = c.par.parId;
    aoTocar(c.el, () => tocar(c), { som: null, imediato: true, intervalo: 200 });
    grade.append(c.el);
  });

  function montarFrente(f) {
    if (f.texto && SVG_LETRA[f.texto]) {
      const s = el('span.mem-texto.mem-glifo', { classe: `estilo-${f.estilo}`, html: SVG_LETRA[f.texto], dados: { letra: f.texto } });
      s.style.color = rng.escolher(CORES_TEXTO);
      return s;
    }
    if (f.texto) {
      const s = el('span.mem-texto', { classe: `estilo-${f.estilo}` }, f.texto);
      s.style.color = rng.escolher(CORES_TEXTO);
      return s;
    }
    if (f.n) {
      const q = el('div.mem-qtd', { dados: { n: String(f.n) } });
      for (let k = 0; k < f.n; k++) q.append(imagemArte(f.arte, { alt: '' }));
      return q;
    }
    return imagemArte(f.arte);
  }

  // ---------- layout: a grade se reorganiza pela orientação ----------
  function ajustar() {
    const r = mesa.getBoundingClientRect();
    const est = getComputedStyle(mesa);
    const pad = parseFloat(est.paddingLeft) + parseFloat(est.borderLeftWidth);
    const W = r.width - pad * 2, H = r.height - pad * 2;
    if (W <= 0 || H <= 0) return;
    const gap = Math.max(7, Math.min(16, Math.min(W, H) * 0.025));
    const g = gradeDeCartas(cartas.length, W, H, { gap });
    grade.style.setProperty('--cw', `${g.w}px`);
    grade.style.setProperty('--ch', `${g.h}px`);
    grade.style.setProperty('--gap', `${gap}px`);
    grade.style.gridTemplateColumns = `repeat(${g.cols}, var(--cw))`;
    grade.dataset.grade = `${g.cols}x${g.linhas}`;
  }

  // ---------- jogada ----------
  function virar(c, aberta) {
    c.aberta = aberta;
    c.el.classList.toggle('virada', aberta);
    c.el.setAttribute('aria-label', aberta ? descrever(c.frente) : 'carta virada');
  }
  function descrever(f) {
    if (f.texto) return f.texto;
    if (f.n) return `${f.n} ${rotuloArte(f.arte)}`;
    return f.sombra ? `sombra de ${rotuloArte(f.arte)}` : rotuloArte(f.arte);
  }

  function tocar(c) {
    if (travado || c.achada) return;
    if (c.aberta) { pularLeve(c); return; }
    if (abertas.length >= 2) {
      // já tem duas abertas: guarda este toque e apressa o fechamento das erradas
      if (fila && fila !== c) fila.el.classList.remove('na-fila');
      fila = c;
      c.el.classList.add('na-fila');
      apressar();
      return;
    }
    abrir(c);
  }

  function abrir(c) {
    virar(c, true);
    som.tocar('virar');
    abertas.push(c);
    if (abertas.length === 2) conferir();
  }

  function pularLeve(c) {
    c.pulo.classList.remove('pulinho'); void c.pulo.offsetWidth; c.pulo.classList.add('pulinho');
  }

  function conferir() {
    const [a, b] = abertas;
    if (a.par === b.par) {
      depois(360, () => formarPar(a, b));
    } else {
      extras++;
      abertasEm = performance.now();
      timerFechar = depois(tempoVer, fecharErradas);
      if (!falouErro || rng.chance(0.3)) { falouErro = true; ctx.voz.parar(); guia.dizer(umaDe(F.naoPar, rng)); }
    }
  }

  function apressar() {
    if (!timerFechar) return; // é um par certo comemorando: a fila anda quando acabar
    const restante = Math.max(0, 520 - (performance.now() - abertasEm));
    relogio.cancelar(timerFechar);
    timerFechar = depois(restante, fecharErradas);
  }

  function fecharErradas() {
    timerFechar = null;
    abertas.forEach((c) => virar(c, false));
    abertas = [];
    som.tocar('virar');
    depois(120, andarFila);
  }

  function andarFila() {
    const c = fila;
    fila = null;
    if (!c) return;
    c.el.classList.remove('na-fila');
    if (!c.achada && !c.aberta && abertas.length < 2) abrir(c);
  }

  function formarPar(a, b) {
    a.achada = b.achada = true;
    [a, b].forEach((c, i) => {
      c.el.classList.add('achada');
      c.el.disabled = true;
      depois(i * 90, () => { c.pulo.classList.remove('comemora'); void c.pulo.offsetWidth; c.pulo.classList.add('comemora'); });
      // animação curta do par: um anel que se espalha e um coraçãozinho que sobe
      const anel = el('span.mem-par-anel', { 'aria-hidden': 'true' });
      const cor = el('span.mem-par-coracao', { 'aria-hidden': 'true', html: CORACAO });
      cor.style.setProperty('--lado', i ? '1' : '-1');
      c.el.append(anel, cor);
      depois(900, () => { anel.remove(); cor.remove(); });
    });
    abertas = [];
    achados++;
    ctx.progresso(achados, total);
    som.tocar('certo');
    fx.estrelas(a.el, { quantidade: 4 });
    fx.estrelas(b.el, { quantidade: 4 });
    guia.comemorar();
    ctx.voz.parar();
    guia.dizer(a.par.fala);
    if (a.par.porque) mostrarPorque(a.par.porque, a, b);
    if (achados >= total) { terminar(); return; }
    depois(260, andarFila);
  }

  /** faixa com o porquê do par ("3 e três maçãs!"), por ~1 s, entre as duas cartas */
  function mostrarPorque(texto, a, b) {
    const ra = a.el.getBoundingClientRect(), rb = b.el.getBoundingClientRect(), rm = mesa.getBoundingClientRect();
    const faixaEl = el('div.mem-porque', texto);
    mesa.append(faixaEl);
    const cx = (ra.left + ra.right + rb.left + rb.right) / 4 - rm.left;
    const cy = (ra.top + ra.bottom + rb.top + rb.bottom) / 4 - rm.top;
    const w = faixaEl.offsetWidth;
    faixaEl.style.left = `${Math.max(6, Math.min(rm.width - w - 6, cx - w / 2))}px`;
    faixaEl.style.top = `${Math.max(6, Math.min(rm.height - faixaEl.offsetHeight - 6, cy - faixaEl.offsetHeight / 2))}px`;
    depois(1300, () => { faixaEl.classList.add('saindo'); depois(260, () => faixaEl.remove()); });
  }

  async function terminar() {
    travado = true;
    mesa.dataset.estado = 'fim';
    await aguardar(700);
    await ctx.voz.terminar(); // o nome do último par vai até o fim
    if (!relogio.vivo) return;
    const r = mesa.getBoundingClientRect();
    fx.confete(r.left + r.width / 2, r.top + r.height / 2);
    grade.classList.add('festa');
    ctx.voz.parar();
    await relogio.falar(guia.dizer(F.todosPares), ctx.voz.ligada ? 6000 : 2200);
    // generoso: até 1 tentativa extra por par = 3 estrelas
    const estrelas = extras <= total + 1 ? 3 : extras <= total * 2.5 ? 2 : 1;
    depois(300, () => ctx.concluir({ estrelas, extra: { extras } }));
  }

  // ---------- começo ----------
  async function comecar() {
    ctx.progresso(0, total);
    ajustar();
    relogio.quadro(ajustar);
    const instr = F.paresInstrucao[nivel.tipos.length > 1 && nivel.tipos.some((t) => t !== 'igual' && t !== 'frutas') ? 'mistura' : nivel.tipos[0]] || F.paresInstrucao.igual;
    guia.instrucao(instr);
    const entrada = 60 + cartas.length * passoEntrada + 300;
    if (nivel.espiar) {
      // espiadinha curta: as cartas abrem logo que pousam; um toque na mesa fecha na hora
      const passoVirar = Math.min(30, Math.round(180 / cartas.length));
      mesa.dataset.estado = 'espiando';
      await aguardar(Math.round(entrada * 0.6));
      cartas.forEach((c, i) => depois(i * passoVirar, () => virar(c, true)));
      som.tocar('abrir');
      guia.dizer(F.espiar);
      await esperarOuToque(relogio, cartas.length * passoVirar + nivel.espiar, mesa, { minimo: 250 });
      cartas.forEach((c, i) => depois(i * passoVirar, () => virar(c, false)));
      som.tocar('virar');
      // libera o toque já enquanto as cartas terminam de virar
      await aguardar(120);
      guia.dizer(instr); // entra na fila: não corta a frase da espiadinha
    } else {
      guia.dizer(instr);
      await aguardar(entrada);
    }
    travado = false;
    mesa.dataset.estado = 'jogando';
  }
  comecar();

  return { ajustar };
}
