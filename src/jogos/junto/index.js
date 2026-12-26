// Jogar junto (duas pessoas, um aparelho). Rosa e azul são cores de cada jogador, não de menino ou menina:
// cada um tem um bichinho (Amora e Leleco) para saber de quem é a vez sem precisar ler.
import { niveisDaFaixa } from './niveis.js';
import { FALAS_JUNTO as F } from './falas.js';
import { criarRelogio, gradeDeCartas, caber, VERSOS } from '../memoria/util.js';
import { umaDe } from '../../dados/falas.js';
import { ANIMAIS, COMIDAS, OBJETOS } from '../../dados/arte.js';
import { el, aoTocar } from '../../core/ui.js';
import { imagemArte, rotuloArte } from '../../core/recursos.js';

const QUEM = { rosa: 'amora_rosto.webp', azul: 'leleco.webp' };
const foto = (cor) => el('div.jun-foto', { classe: cor }, el('img', { src: new URL(`../../../assets/chars/${QUEM[cor]}`, import.meta.url).href, alt: cor, draggable: 'false' }));
// figuras parecidas demais num tamanho pequeno ficam de fora
const FIGURAS = [...ANIMAIS.slice(0, 60), ...COMIDAS, ...OBJETOS.slice(0, 40)].filter((x) => !['boi', 'ganso', 'galo', 'lula', 'camarao', 'urso-polar', 'gorila', 'texugo', 'navio', 'estrela-brilhante', 'pinheiro', 'limao', 'bolinho', 'yoga', 'ilha', 'onca', 'pessego', 'lobo'].includes(x));

export default {
  falas: F,
  id: 'junto', nome: 'Jogar junto', cor: '#F78FB3', tipo: 'rodada',
  aDois: true, // precisa de duas pessoas: fica fora da aventura do dia
  estilo: new URL('./estilo.css', import.meta.url).href,
  niveis: niveisDaFaixa,

  criar(ctx) {
    const relogio = criarRelogio();
    const jogo = (ctx.nivel.modo === 'igual' ? jogarIgual : jogarPares)(ctx, relogio);
    window.addEventListener('resize', jogo.ajustar);
    relogio.depois(700, jogo.ajustar);
    return { destruir() { relogio.limpar(); window.removeEventListener('resize', jogo.ajustar); } };
  },
};

async function abrir(ctx, relogio, regra) {
  const { guia } = ctx;
  const primeira = ctx.nivel.indice === 0;
  if (primeira) await relogio.falar(guia.dizer(F.chama), ctx.voz.ligada ? 9000 : 1300);
  guia.instrucao(regra);
  await relogio.falar(guia.dizer(regra), ctx.voz.ligada ? 9000 : 1300);
}
async function encerrar(ctx, relogio) {
  ctx.fx.confete();
  await relogio.falar(ctx.guia.dizer(F.fim), ctx.voz.ligada ? 7000 : 1400);
  ctx.concluir({ estrelas: 3 }); // jogar junto não tem nota
}

// ---------------- memória com a vez de cada um ----------------
function jogarPares(ctx, relogio) {
  const { palco, nivel, rng, som, guia, fx } = ctx;
  const total = nivel.pares;
  let vez = 'rosa', abertas = [], achados = 0, travado = true;
  const fotos = { rosa: foto('rosa'), azul: foto('azul') };
  const cesta = el('div.jun-cesta');
  const grade = el('div.jun-grade');
  const mesa = el('div.jun-mesa', grade);
  palco.append(el('div.jun', el('div.jun-topo', fotos.rosa, cesta, fotos.azul), mesa));
  for (let i = 0; i < total; i++) cesta.append(el('span.jun-ponto'));

  const cartas = rng.embaralhar(rng.amostra(FIGURAS, total).flatMap((nome) => [{ nome }, { nome }]));
  cartas.forEach((c, i) => {
    c.el = el('button.jun-carta', { type: 'button', 'aria-label': 'carta virada', estilo: { '--atraso': `${i * 25}ms` } },
      el('span.jun-miolo', el('span.jun-face.jun-verso', { html: VERSOS.estrela }), el('span.jun-face.jun-frente', imagemArte(c.nome))));
    aoTocar(c.el, () => virar(c), { som: null, imediato: true, intervalo: 200 });
    grade.append(c.el);
  });

  const marcar = () => {
    if (!ctx.debug) return;
    const fech = cartas.filter((c) => !c.achada && !abertas.includes(c));
    const alvo = travado ? null : abertas.length ? fech.find((c) => c.nome === abertas[0].nome) : fech[0];
    cartas.forEach((c) => { if (c === alvo) c.el.dataset.certa = 'sim'; else delete c.el.dataset.certa; });
  };
  function mostrarVez() {
    for (const cor of ['rosa', 'azul']) fotos[cor].classList.toggle('vez', cor === vez);
    mesa.dataset.vez = vez;
    fx.pular(fotos[vez]);
    guia.instrucao(F.vez[vez]);
  }
  async function virar(c) {
    if (travado || c.achada || abertas.includes(c)) return;
    som.tocar('virar');
    c.el.classList.add('aberta');
    c.el.setAttribute('aria-label', rotuloArte(c.nome));
    abertas.push(c);
    marcar();
    if (abertas.length < 2) return;
    travado = true;
    marcar();
    const [a, b] = abertas;
    await relogio.aguardar(420);
    if (a.nome === b.nome) {
      a.achada = b.achada = true;
      [a, b].forEach((x) => { x.el.classList.add('achada', vez); fx.pular(x.el); });
      const ponto = cesta.children[achados++];
      ponto.replaceChildren(imagemArte(a.nome));
      ponto.classList.add('cheio');
      som.tocar('certo');
      fx.estrelas(ponto, { quantidade: 6 });
      guia.comemorar();
      ctx.progresso(achados, total);
      const nome = rotuloArte(a.nome);
      ctx.voz.parar();
      await relogio.falar(guia.dizer(`${nome.charAt(0).toUpperCase()}${nome.slice(1)}! ${umaDe(F.par, rng)}`), ctx.voz.ligada ? 6000 : 900);
      if (achados === total) { encerrar(ctx, relogio); return; }
    } else {
      await relogio.aguardar(ctx.faixa === 0 ? 1500 : 1100);
      [a, b].forEach((x) => { x.el.classList.remove('aberta'); x.el.setAttribute('aria-label', 'carta virada'); });
      await relogio.aguardar(260);
    }
    abertas = [];
    vez = vez === 'rosa' ? 'azul' : 'rosa';
    mostrarVez();
    travado = false;
    marcar();
    guia.dizer(F.vez[vez]);
  }

  function ajustar() {
    const W = mesa.clientWidth - 16, H = mesa.clientHeight - 16;
    if (W < 10 || H < 10) return;
    const g = gradeDeCartas(total * 2, W, H, { gap: 8 });
    grade.style.gridTemplateColumns = `repeat(${g.cols}, ${g.w}px)`;
    grade.style.gridAutoRows = `${g.h}px`;
  }
  relogio.depois(30, async () => {
    ctx.progresso(0, total);
    ajustar();
    await abrir(ctx, relogio, F.pares);
    mostrarVez();
    travado = false;
    marcar();
    guia.dizer(F.vez[vez]);
  });
  return { ajustar };
}

// ---------------- a figura que aparece dos dois lados ----------------
function jogarIgual(ctx, relogio) {
  const { palco, nivel, rng, som, guia, fx } = ctx;
  let rodada = 0, travado = true, tAjuda = null, usadas = [];
  const lados = {};
  const raiz = el('div.jun.jun-igual');
  for (const cor of ['rosa', 'azul']) {
    const dentro = el('div.jun-dentro'), area = el('div.jun-figs', dentro);
    lados[cor] = { area, dentro, foto: foto(cor), pronto: false, botoes: [] };
    raiz.append(el('div.jun-lado', { classe: cor }, lados[cor].foto, area));
  }
  palco.append(raiz);

  function montar() {
    let livres = FIGURAS.filter((x) => !usadas.includes(x));
    if (livres.length < nivel.figuras * 2) { usadas = []; livres = FIGURAS; }
    const s = rng.amostra(livres, nivel.figuras * 2 - 1);
    usadas.push(...s);
    const igual = s[0], n = nivel.figuras - 1;
    const conjuntos = { rosa: [igual, ...s.slice(1, 1 + n)], azul: [igual, ...s.slice(1 + n)] };
    for (const cor of ['rosa', 'azul']) {
      const L = lados[cor];
      L.pronto = false;
      L.foto.classList.remove('vez');
      L.dentro.replaceChildren();
      L.botoes = rng.embaralhar(conjuntos[cor]).map((nome, i) => {
        const b = el('button.jun-fig', { type: 'button', 'aria-label': rotuloArte(nome) }, imagemArte(nome));
        b._certa = nome === igual;
        if (ctx.debug && b._certa) b.dataset.certa = 'sim';
        // imediato: os dois podem tocar ao mesmo tempo, cada um com o seu dedo
        aoTocar(b, () => tocar(cor, b, nome), { som: null, imediato: true, intervalo: 200 });
        L.dentro.append(b);
        fx.entrar(b, i * 60);
        return b;
      });
    }
    ajustar();
    travado = false;
    ajudaDepois();
  }
  function ajudaDepois() {
    relogio.cancelar(tAjuda);
    tAjuda = relogio.depois([12000, 18000, 25000][ctx.faixa], async () => {
      await ctx.voz.terminar();
      if (travado || !relogio.vivo) return;
      for (const cor of ['rosa', 'azul']) if (!lados[cor].pronto) lados[cor].botoes.filter((b) => b._certa).forEach((b) => { b.classList.add('dica'); fx.pulsar(b); });
      guia.dizer(F.dica);
    });
  }
  async function tocar(cor, b, nome) {
    const L = lados[cor];
    if (travado || L.pronto) return;
    if (!b._certa) { fx.balancar(b); som.tocar('pop'); return; }
    L.pronto = true;
    delete b.dataset.certa;
    b.classList.add('certa');
    L.foto.classList.add('vez');
    som.tocar('certo');
    fx.estrelas(b, { quantidade: 6 });
    const outro = lados[cor === 'rosa' ? 'azul' : 'rosa'];
    if (!outro.pronto) { ctx.voz.parar(); guia.dizer(F.espera); return; }
    travado = true;
    relogio.cancelar(tAjuda);
    rodada++;
    ctx.progresso(rodada, nivel.rodadas);
    guia.comemorar();
    fx.confete(undefined, undefined, { quantidade: 40 });
    ctx.voz.parar();
    const r = rotuloArte(nome);
    await relogio.falar(guia.dizer(`${r.charAt(0).toUpperCase()}${r.slice(1)}! ${umaDe(F.achou, rng)}`), ctx.voz.ligada ? 6000 : 1100);
    await relogio.aguardar(250);
    if (rodada >= nivel.rodadas) encerrar(ctx, relogio); else montar();
  }
  function ajustar() {
    for (const cor of ['rosa', 'azul']) {
      const a = lados[cor].area;
      const { s, cols } = caber(nivel.figuras, a.clientWidth, a.clientHeight, { max: 150, min: 60, folga: 0.12 });
      a.style.setProperty('--s', `${s}px`);
      lados[cor].dentro.style.width = `${Math.ceil(cols * s * 1.1)}px`;
    }
  }
  relogio.depois(30, async () => {
    ctx.progresso(0, nivel.rodadas);
    await abrir(ctx, relogio, F.igual);
    montar();
  });
  return { ajustar };
}
