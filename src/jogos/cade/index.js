// Cadê?: achar bichos e objetos espalhados (e escondidos) num cenário. Os lugares são sorteados a cada partida.
// Tocar em quem não é o procurado é explorar: a figura pula e a Ivy diz o nome dela, sem som de erro.
// Quem demora ou toca em muitos outros recebe ajuda: o procurado começa a se mexer.
import { niveisDaFaixa } from './niveis.js';
import { CENAS, PISTAS, DUVIDA } from './cenas.js';
import { FALAS_CADE as F } from './falas.js';
import { criarRelogio } from '../memoria/util.js';
import { porExtenso, umaDe } from '../../dados/falas.js';
import { el, aoTocar } from '../../core/ui.js';
import { imagemArte, rotuloArte, artigoArte } from '../../core/recursos.js';

const maiuscula = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const AJUDA_MS = [9000, 14000, 20000]; // sem achar por este tempo, o procurado se mexe
const CELULA = 82;                     // menor casa para uma figura (alvo de toque ≥ 72 px)

export default {
  falas: F,
  id: 'cade', nome: 'Cadê?', cor: '#FFB347', tipo: 'rodada',
  estilo: new URL('./estilo.css', import.meta.url).href,
  niveis: niveisDaFaixa,

  criar(ctx) {
    const { palco, nivel, faixa, rng, som, guia, fx } = ctx;
    const relogio = criarRelogio();
    const cena = CENAS[nivel.cena];
    const { modo } = nivel;
    let ajudas = 0, enganos = 0, travado = true, tAjuda = null, vez = 0;

    // ---------- quem aparece ----------
    const duvidosos = modo === 'pista' ? new Set(nivel.pistas.flatMap((p) => DUVIDA[p])) : new Set();
    const ceu = cena.ceu.filter((x) => !duvidosos.has(x));
    const chao = cena.chao.filter((x) => !duvidosos.has(x));
    const noCeu = new Set(ceu);
    const nCeu = Math.min(ceu.length, Math.round(nivel.figuras * cena.linha * 0.75));
    const itens = []; // { nome, faixaCeu, alvo, achado, el, cobre }
    const por = (nome, alvo = false) => itens.push({ nome, ceu: noCeu.has(nome), alvo });
    let ordem = []; // cade e pista: [{ item?, pista?, fala }]
    if (modo === 'todos') {
      const nome = rng.escolher(chao);
      for (let i = 0; i < nivel.alvos; i++) por(nome, true);
      [...rng.amostra(ceu, nCeu), ...rng.embaralhar(chao.filter((x) => x !== nome))].slice(0, nivel.figuras - nivel.alvos).forEach((x) => por(x));
    } else {
      let nomes = [...rng.amostra(ceu, nCeu), ...rng.embaralhar(chao)].slice(0, nivel.figuras);
      if (modo === 'pista') { // cada pista do nível precisa de alguém no cenário
        const elenco = [...ceu, ...chao];
        nivel.pistas.forEach((p) => {
          const falta = 2 - nomes.filter((x) => PISTAS[p].includes(x)).length;
          if (falta > 0) nomes.unshift(...rng.embaralhar(elenco.filter((x) => PISTAS[p].includes(x) && !nomes.includes(x))).slice(0, falta));
        });
        nomes = nomes.slice(0, nivel.figuras);
      }
      nomes.forEach((x) => por(x));
      if (modo === 'pista') {
        const conta = {};
        const lista = [];
        for (let k = 0; lista.length < nivel.alvos && k < 30; k++) {
          const p = nivel.pistas[k % nivel.pistas.length];
          if ((conta[p] || 0) < itens.filter((x) => PISTAS[p].includes(x.nome)).length) { conta[p] = (conta[p] || 0) + 1; lista.push(p); }
        }
        ordem = lista.map((p) => ({ pista: p, fala: F.pistas[p] }));
      } else {
        const alvos = rng.amostra(itens, nivel.alvos);
        alvos.forEach((x) => { x.alvo = true; });
        ordem = alvos.map((item) => ({ item, fala: `Cadê ${artigoArte(item.nome)} ${rotuloArte(item.nome)}?` }));
      }
    }
    const total = modo === 'todos' ? nivel.alvos : ordem.length;
    // escondidos: primeiro os procurados (é a graça), depois os outros
    const paraEsconder = rng.embaralhar(itens).sort((a, b) => Number(b.alvo) - Number(a.alvo)).slice(0, nivel.escondidas);

    // ---------- tela ----------
    const mundo = el('div.cade-mundo');
    const janela = el('div.cade-janela.rola-dedo', mundo);
    const bandeja = el('div.cade-bandeja');
    const setas = nivel.largo ? ['esq', 'dir'].map((l) => {
      const b = el('button.cade-seta', { type: 'button', classe: l, 'aria-label': l === 'esq' ? 'para a esquerda' : 'para a direita' }, l === 'esq' ? '‹' : '›');
      aoTocar(b, () => janela.scrollBy({ left: janela.clientWidth * 0.7 * (l === 'esq' ? -1 : 1), behavior: 'smooth' }), { imediato: true });
      return b;
    }) : [];
    const raiz = el('div.cade-raiz', { dados: { faixa: String(faixa) } }, bandeja, el('div.cade-moldura', janela, setas));
    palco.append(raiz);
    mundo.style.background = `linear-gradient(${cena.cores[0]}, ${cena.cores[1]})`;
    mundo.append(el('div.cade-fundo', { html: `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${cena.svg}</svg>` }));

    itens.forEach((x, i) => {
      const cobre = paraEsconder.includes(x) ? (x.ceu ? cena.ceuEsconde : cena.esconde[i % cena.esconde.length]) : null;
      x.coberto = !!cobre;
      x.corpo = el('span.cade-corpo', imagemArte(x.nome));
      x.el = el('button.cade-item', { type: 'button', 'aria-label': rotuloArte(x.nome), classe: cobre ? 'coberto' : '' }, x.corpo, cobre ? el('span.cade-cobre', { html: cobre }) : null);
      x.sorte = [rng(), rng(), rng()];
      aoTocar(x.el, () => tocar(x), { som: null, intervalo: 220 });
      mundo.append(x.el);
    });

    /** espalha as figuras numa grade solta que cabe em qualquer tela: ninguém fica por cima de ninguém */
    function arrumar() {
      const H = janela.clientHeight, W0 = janela.clientWidth;
      if (!H || !W0) return;
      const W = Math.round(W0 * (nivel.largo || 1));
      mundo.style.width = `${W}px`;
      const grupos = [[itens.filter((x) => x.ceu), 0, cena.linha * H], [itens.filter((x) => !x.ceu), cena.linha * H, H]];
      // o céu precisa de pelo menos uma fileira; se a tela é baixa, ele empresta espaço do chão
      if (grupos[0][0].length) { const y = Math.max(CELULA, cena.linha * H); grupos[0][2] = y; grupos[1][1] = y; }
      for (const [lista, y0, y1] of grupos) {
        if (!lista.length) continue;
        const h = y1 - y0;
        let melhor = null;
        for (let linhas = 1; linhas <= lista.length; linhas++) {
          const cols = Math.ceil(lista.length / linhas), s = Math.min(W / cols, h / linhas);
          if (!melhor || s > melhor.s) melhor = { linhas, cols, s };
        }
        const { linhas, cols } = melhor, cw = W / cols, ch = h / linhas;
        const tam = Math.max(72, Math.min(150, Math.min(cw, ch) * 0.86));
        const casas = [];
        for (let l = 0; l < linhas; l++) for (let c = 0; c < cols; c++) casas.push([c, l]);
        // a mesma ordem sorteada vale depois de girar a tela
        const sorteio = lista.map((x) => x.sorte[0]);
        const vagas = casas.map((c, i) => [c, sorteio[i % sorteio.length] * 7.31 % 1 + i * 1e-6]).sort((a, b) => a[1] - b[1]).map((v) => v[0]);
        lista.forEach((x, i) => {
          const [c, l] = vagas[i];
          const fx_ = Math.max(0, cw - tam), fy = Math.max(0, ch - tam);
          const left = c * cw + fx_ * x.sorte[1], top = y0 + l * ch + fy * (0.15 + 0.7 * x.sorte[2]);
          Object.assign(x.el.style, { left: `${Math.min(W - tam, left)}px`, top: `${Math.max(0, Math.min(H - tam - 4, top))}px`, width: `${tam}px`, height: `${tam}px`, zIndex: String(Math.round(top + tam)) });
        });
      }
      marcarSetas();
    }
    const marcarSetas = () => {
      if (!setas.length) return;
      setas[0].classList.toggle('some', janela.scrollLeft < 70);
      setas[1].classList.toggle('some', janela.scrollLeft + janela.clientWidth > mundo.clientWidth - 70);
    };
    janela.addEventListener('scroll', marcarSetas, { passive: true });
    window.addEventListener('resize', arrumar);

    // ---------- bandeja: o que procurar ----------
    const fichas = [];
    function montarBandeja() {
      const ficha = (nome, classe = '') => { const f = el('div.cade-ficha', { classe }, nome ? imagemArte(nome) : '?'); bandeja.append(f); fichas.push(f); return f; };
      if (modo === 'todos') { const nome = itens.find((x) => x.alvo).nome; for (let i = 0; i < total; i++) ficha(nome, 'falta'); }
      else ordem.forEach((o) => { o.ficha = ficha(o.item?.nome, modo === 'sombra' ? 'sombra' : modo === 'pista' ? 'pista falta' : 'falta'); });
    }

    // ---------- procurar ----------
    const servem = () => {
      if (modo === 'todos' || modo === 'sombra') return itens.filter((x) => x.alvo && !x.achado);
      const o = ordem[vez];
      if (!o) return [];
      return o.pista ? itens.filter((x) => !x.achado && PISTAS[o.pista].includes(x.nome)) : [o.item];
    };
    function marcarCertas() {
      if (!ctx.debug) return;
      itens.forEach((x) => delete x.el.dataset.certa);
      servem().forEach((x) => { x.el.dataset.certa = 'sim'; });
    }
    function contarAjuda() {
      relogio.cancelar(tAjuda);
      tAjuda = relogio.depois(AJUDA_MS[faixa], ajudar);
    }
    async function ajudar() {
      if (travado) return;
      await ctx.voz.terminar();
      const alvo = servem()[0];
      if (travado || !alvo || !relogio.vivo) return;
      ajudas++;
      enganos = 0;
      alvo.el.classList.add('mexendo');
      levarAte(alvo);
      guia.dizer(F.dica);
      contarAjuda();
    }
    /** cenário largo: traz para a tela o pedaço onde está quem se mexe */
    function levarAte(x) {
      if (!nivel.largo) return;
      janela.scrollTo({ left: x.el.offsetLeft - janela.clientWidth / 2 + x.el.offsetWidth / 2, behavior: 'smooth' });
    }

    let achados = 0;
    async function tocar(x) {
      if (travado) return;
      if (x.achado) { fx.pular(x.corpo); return; }
      if (!servem().includes(x)) {
        // não é esse: ele aparece, pula e a Ivy diz o nome (procurar também ensina)
        x.el.classList.add('espiou');
        relogio.depois(1300, () => x.el.classList.remove('espiou'));
        fx.pular(x.corpo);
        som.tocar('pop');
        ctx.voz.parar();
        guia.dizer(`${maiuscula(rotuloArte(x.nome))}!`);
        if (++enganos >= 4) ajudar();
        return;
      }
      x.achado = true;
      achados++;
      enganos = 0;
      relogio.cancelar(tAjuda);
      x.el.classList.remove('mexendo');
      x.el.classList.add('achado', 'certa');
      const ficha = modo === 'todos' ? fichas[achados - 1] : modo === 'sombra' ? ordem.find((o) => o.item === x).ficha : ordem[vez].ficha;
      if (modo === 'pista') ficha.replaceChildren(imagemArte(x.nome));
      ficha.classList.remove('falta', 'sombra', 'agora');
      ficha.classList.add('cheia');
      som.tocar('certo');
      fx.estrelas(x.el, { quantidade: 8 });
      guia.comemorar();
      ctx.progresso(achados, total);
      ctx.voz.parar();
      const livre = modo === 'todos' || modo === 'sombra'; // sem ordem: a criança segue tocando
      const acabou = achados >= total;
      if (!livre) { travado = true; vez++; }
      if (acabou) travado = true;
      marcarCertas();
      if (modo === 'todos') guia.dizer(`${maiuscula(porExtenso(achados, { feminino: artigoArte(x.nome) === 'a' }))}!`);
      else guia.dizer(`${umaDe(F.achou.slice(0, 2), rng)} ${maiuscula(rotuloArte(x.nome))}!`);
      if (livre && !acabou) { contarAjuda(); return; }
      await relogio.aguardar(650);
      if (ctx.voz.ligada) await ctx.voz.terminar(); else await relogio.aguardar(350);
      if (!relogio.vivo) return;
      if (acabou) { terminar(); return; }
      perguntar();
    }

    function perguntar() {
      const o = ordem[vez];
      // a mesma figura serve a duas pistas (a coruja voa e tem penas): se acabaram as desta, troca a pista
      if (o.pista && !servem().length) {
        const outra = nivel.pistas.find((p) => itens.some((x) => !x.achado && PISTAS[p].includes(x.nome)));
        if (!outra) { ctx.progresso(total, total); return terminar(); }
        o.pista = outra;
        o.fala = F.pistas[outra];
      }
      o.ficha.classList.add('agora');
      travado = false;
      marcarCertas();
      guia.instrucao(o.fala, o.item ? { figura: o.item.nome } : {});
      contarAjuda();
      return guia.dizer(o.fala, o.item ? { figura: o.item.nome } : {});
    }

    async function terminar() {
      fx.confete();
      itens.filter((x) => x.achado).forEach((x, i) => relogio.depois(i * 90, () => fx.pular(x.corpo)));
      await relogio.falar(guia.dizer(F.achouTodos), ctx.voz.ligada ? 6000 : 1300);
      ctx.concluir({ estrelas: ajudas <= 1 ? 3 : ajudas <= 3 ? 2 : 1, extra: { ajudas } });
    }

    async function comecar() {
      ctx.progresso(0, total);
      montarBandeja();
      arrumar();
      relogio.quadro(arrumar);
      itens.forEach((x, i) => { x.corpo.style.animationDelay = `${i * 35}ms`; });
      const antes = nivel.largo ? F.largo : F.comeco;
      if (modo === 'todos' || modo === 'sombra') {
        const f = modo === 'todos' ? F.mais : F.sombra;
        travado = false;
        marcarCertas();
        contarAjuda();
        guia.instrucao(f);
        guia.dizer(nivel.largo ? `${antes} ${f}` : f);
        return;
      }
      await relogio.falar(guia.dizer(antes), ctx.voz.ligada ? 8000 : 1500);
      if (relogio.vivo) perguntar();
    }
    relogio.depois(30, comecar);
    relogio.depois(700, arrumar); // depois da entrada da tela (que anima com escala)

    return { destruir() { relogio.limpar(); window.removeEventListener('resize', arrumar); } };
  },
};
