// Colorir (jogo livre): estante de páginas → mesa de pintura.
// Estante: miniaturas grandes (com a pintura salva da criança, se houver), as grátis primeiro, as do Clube
// com cadeado (toque → pedirAdulto). Mesa: desenho grande (SVG inline, só arquivos locais e limpos),
// paleta grande e ferramentas: balde, arco-íris mágico, varinha (cor sugerida), estampas, borracha,
// desfazer, limpar (com "tem certeza?"), estante e "Pronto!" (comemora, salva na Galeria, ctx.concluir).
// Progresso de cada página salvo sozinho em ctx.salvar('pagina/<id>', { cores, em, concluida }).

import { el, aoTocar } from '../../core/ui.js';
import { liberado, pedirAdulto, clubeAtivo } from '../../core/clube.js';
import { ir } from '../../core/navegacao.js';
import { store } from '../../core/store.js';
import { icone } from '../../core/icones.js';
import { umaDe } from '../../dados/falas.js';
import { FALAS_COLORIR as F } from './falas.js';
import { CORES, ARCO_IRIS, BRANCO } from './paleta.js';
import { ESTAMPAS, valorEstampa, valorParaFill, amostraEstampa } from './estampas.js';
import { carregarIndice, carregarSvg, prepararSvg, aplicarPintura, SVGNS } from './paginas.js';
import { rasterizar, revogarTudo } from './rasterizar.js';
import { criarTransbordo } from '../../core/transbordo.js';
import { ICONES } from './icones.js';

const MAX_DESFAZER = 80;
const MAX_OBRAS = 24;      // obras do Colorir na Galeria (uma por página; passando disso, sai a mais antiga)
const RAIO_TOQUE = 20;     // px de tela: toque fora de região (contorno, vão, região minúscula) pega a mais próxima
const ZOOM_MAX = 4;
const NOME_FERRAMENTA = { balde: 'Balde de tinta', arco: 'Arco-íris mágico', varinha: 'Varinha mágica', estampa: 'Estampas', borracha: 'Borracha' };
const HEX = /^#[0-9a-f]{6}$/i;

export default {
  falas: F, // frases fixas: baixadas ao abrir, para soarem na hora (voz.adiantar)
  id: 'colorir',
  nome: 'Colorir',
  cor: '#F0508A',
  tipo: 'livre',
  estilo: new URL('./estilo.css', import.meta.url).href,

  // jogo livre: a ilha abre direto o primeiro (e único) "nível"; as páginas e o Clube são tratados aqui dentro
  niveis() { return [{ id: 'livre', nome: 'Colorir livre' }]; },
  /** 'pagina-<id>': abre direto uma página (convite do Cineminha; sempre grátis, mesmo se for do Clube na estante) */
  nivelAvulso(id) { return /^pagina-/.test(id) ? { id, nome: 'Colorir', pagina: id.slice(7), avulso: true, indice: -1 } : null; },

  criar(ctx) { return criarColorir(ctx); },
};

function criarColorir(ctx) {
  const { palco, som, guia, fx } = ctx;
  const faixa = ctx.faixa ?? 0;
  const avancado = faixa >= 1;
  let vivo = true;
  const timers = new Set();
  const rafs = new Set();
  const depois = (ms, fn) => { const t = setTimeout(() => { timers.delete(t); if (vivo) fn(); }, ms); timers.add(t); return t; };
  const cancelar = (t) => { if (t) { clearTimeout(t); timers.delete(t); } };
  const aguardar = (ms) => new Promise((r) => depois(ms, r));

  let ultimaFala = 0;
  function falar(texto, { interromper = true } = {}) {
    if (!vivo || !texto) return Promise.resolve();
    if (interromper) ctx.voz.parar();
    ultimaFala = Date.now();
    return guia.dizer(texto);
  }

  const raiz = el('div.cl-raiz', { dados: { faixa: String(faixa) } });
  palco.append(raiz);

  let paginas = [];
  let vista = null;          // 'estante' | 'mesa'
  let mesa = null;           // estado da página aberta
  let fecharPergunta = null; // fecha a pergunta "continuar / de novo", se aberta
  let concluido = false;
  const ferr = { modo: 'balde', cor: CORES[0].hex.toLowerCase(), estampa: 'bolinhas', arco: 0 };

  // ---------------- dados salvos ----------------
  // (uma leitura só de tudo o que o jogo salvou: as imagens da galeria moram no mesmo lugar)
  const lerTudo = () => { try { return store.todosDoJogo(ctx.jogoId) || {}; } catch { return {}; } };
  const pinturaValida = (v) => (v && typeof v === 'object' && v.cores && typeof v.cores === 'object' ? v : null);
  const lerPintura = (id) => pinturaValida(ctx.ler('pagina/' + id));
  const qtdCores = (v) => (v ? Object.keys(v.cores).length : 0);

  // ================= ESTANTE =================
  let estanteGrade = null;
  let direta = ctx.nivel?.pagina || null; // página para abrir assim que a lista chegar

  function abrirEstante({ voltando = false } = {}) {
    fecharMesa();
    vista = 'estante';
    ctx.progresso(0, 1);
    estanteGrade = el('div.cl-estante-conteudo');
    const area = el('div.cl-estante.rolavel', estanteGrade);
    raiz.replaceChildren(area);
    guia.instrucao(F.estante);
    if (!direta) falar(voltando ? F.estanteVolta : F.estante);
    carregarIndice()
      .then((lista) => { paginas = lista; if (!vivo || vista !== 'estante') return; const p = direta && lista.find((x) => x.id === direta); direta = null; montarCartoes(); if (p) abrirPagina(p); })
      .catch((e) => {
        console.warn('[colorir] não consegui carregar o índice de páginas', e);
        if (vivo) estanteGrade.append(el('div.cl-aviso', 'Ops! Os desenhos não abriram.'));
      });
  }

  function montarCartoes() {
    if (!estanteGrade) return;
    const tudo = lerTudo();
    const pintura = (id) => pinturaValida(tudo['pagina/' + id]);
    const facil = (a, b) => (faixa === 0 ? a.dificuldade - b.dificuldade : faixa === 2 ? b.dificuldade - a.dificuldade : 0) || a.indice - b.indice;
    const minhas = paginas.filter((p) => qtdCores(pintura(p.id)) > 0 && liberado('colorir', p.indice))
      .sort((a, b) => (pintura(b.id).em || 0) - (pintura(a.id).em || 0));
    // (uma página do Clube pintada quando o Clube estava ativo volta para as "Novas", com cadeado)
    const resto = paginas.filter((p) => !minhas.includes(p));
    const abertas = resto.filter((p) => liberado('colorir', p.indice)).sort(facil);
    const fechadas = resto.filter((p) => !liberado('colorir', p.indice)).sort(facil);

    estanteGrade.replaceChildren();
    let n = 0;
    const secao = (titulo, ic, lista, classe) => {
      if (!lista.length) return;
      const grade = el('div.cl-grade');
      lista.forEach((p) => grade.append(cartao(p, pintura(p.id), n++)));
      estanteGrade.append(el(`div.cl-secao.${classe}`, el('div.cl-secao-titulo', el('span.cl-secao-icone', { html: ic }), titulo), grade));
    };
    secao('Minhas pinturas', ICONES.pincel, minhas, 'cl-minhas');
    secao(minhas.length ? 'Novas' : 'Desenhos', ICONES.brilho, [...abertas, ...fechadas], 'cl-novas');
  }

  function cartao(p, salvo, i) {
    const bloqueada = !liberado('colorir', p.indice);
    const fig = el('div.cl-cartao-fig');
    const b = el('button.cl-cartao', { type: 'button', 'aria-label': p.nome, dados: { pagina: p.id, bloqueada: bloqueada ? 'sim' : 'nao' } }, fig);
    if (bloqueada) {
      b.classList.add('bloqueada');
      b.append(el('span.cl-selo.cl-selo-cadeado', { html: icone('cadeado') }));
    } else if (salvo?.concluida) {
      b.append(el('span.cl-selo.cl-selo-estrela', { html: icone('estrela') }));
    } else if (qtdCores(salvo) > 0) {
      b.append(el('span.cl-selo.cl-selo-pincel', { html: ICONES.pincel }));
    }
    carregarSvg(p).then((svg) => {
      if (!vivo) return;
      const prep = prepararSvg(svg, { nome: p.nome, classe: 'cl-mini' });
      if (!bloqueada) aplicarPintura(prep, salvo?.cores);
      fig.append(svg);
      b.classList.add('carregada');
    }).catch((e) => {
      console.warn('[colorir] página não carregou:', p.id, e?.message);
      fig.append(el('span.cl-cartao-erro', '?'));
    });
    aoTocar(b, () => tocarCartao(p, b), { som: null });
    fx.entrar(b, Math.min(i, 16) * 35);
    return b;
  }

  function tocarCartao(p, b) {
    if (vista !== 'estante' || fecharPergunta) return;
    if (!liberado('colorir', p.indice)) {
      fx.balancar(b);
      ultimaFala = Date.now();
      pedirAdulto(guia, { aoLiberar: () => ir('pais', { secao: 'clube' }) });
      return;
    }
    som.tocar('pop');
    fx.pular(b);
    abrirPagina(p);
  }

  // o Clube foi liberado (ou acabou) com a estante aberta: refaz os cadeados
  const pararOuvir = store.ouvir((_e, motivo) => {
    if (!vivo || motivo !== 'clube') return;
    if (vista === 'estante' && paginas.length) montarCartoes();
    if (vista === 'mesa') { conferirEstampa(); atualizarEstampas(); }
  });

  // o app pode ser fechado/morto logo depois de pintar: salva já ao sair de cena (além do salvar com atraso)
  const aoEsconder = () => { if (document.visibilityState === 'hidden') salvarAgora(); };
  const aoSairDaPagina = () => salvarAgora();
  document.addEventListener('visibilitychange', aoEsconder);
  window.addEventListener('pagehide', aoSairDaPagina);

  // ================= ABRIR UMA PÁGINA =================
  async function abrirPagina(p) {
    const salvo = lerPintura(p.id);
    if (qtdCores(salvo) > 0) {
      const escolha = await perguntarContinuar(p, salvo);
      if (!vivo || !escolha || vista !== 'estante') return;
      if (escolha === 'novo') {
        ctx.salvar('pagina/' + p.id, null);
        await montarMesa(p, {}, { fala: F.comecarDeNovo });
      } else {
        await montarMesa(p, salvo.cores, { fala: F.continuar, concluida: !!salvo.concluida });
      }
    } else {
      await montarMesa(p, {});
    }
  }

  function perguntarContinuar(p, salvo) {
    return new Promise((resolve) => {
      const fig = el('div.cl-pergunta-fig');
      const bNovo = el('button.botao.grande.redondo.ceu.cl-bt-novo', { type: 'button', 'aria-label': 'Começar de novo', dados: { escolha: 'novo' }, html: ICONES.folhaNova });
      const bCont = el('button.botao.enorme.redondo.grama.cl-bt-continuar', { type: 'button', 'aria-label': 'Continuar', dados: { escolha: 'continuar' }, html: ICONES.continuar });
      const bFechar = el('button.botao.redondo.pequeno.branco.cl-pergunta-fechar', { type: 'button', 'aria-label': 'Fechar', html: icone('fechar') });
      const cartaoEl = el('div.cl-pergunta-cartao', bFechar, fig, el('div.cl-pergunta-botoes', bNovo, bCont));
      const caixa = el('div.cl-pergunta', cartaoEl);
      let feito = false;
      const fim = (v) => {
        if (feito) return;
        feito = true;
        fecharPergunta = null;
        caixa.classList.add('saindo');
        setTimeout(() => caixa.remove(), 220);
        guia.instrucao(F.estante);
        resolve(v);
      };
      fecharPergunta = () => fim(null);
      aoTocar(bCont, () => fim('continuar'), { som: 'pop' });
      aoTocar(bNovo, () => fim('novo'), { som: 'pop' });
      aoTocar(bFechar, () => fim(null));
      caixa.addEventListener('pointerdown', (ev) => { if (ev.target === caixa) fim(null); });
      raiz.append(caixa);
      fx.entrar(bCont, 250);
      fx.entrar(bNovo, 150);
      carregarSvg(p).then((svg) => {
        if (feito || !vivo) return;
        const prep = prepararSvg(svg, { nome: p.nome, classe: 'cl-mini' });
        aplicarPintura(prep, salvo.cores);
        fig.append(svg);
      }).catch(() => {});
      guia.instrucao(F.continuarOuNovo);
      falar(F.continuarOuNovo);
    });
  }

  // ================= MESA DE PINTURA =================
  async function montarMesa(p, cores, { fala = null, concluida = false } = {}) {
    vista = 'mesa';
    const carregando = el('div.cl-carregando', el('span.cl-carregando-pingo'), el('span.cl-carregando-pingo'), el('span.cl-carregando-pingo'));
    const tCarregando = depois(250, () => raiz.replaceChildren(carregando));
    let svg;
    try {
      svg = await carregarSvg(p);
    } catch (e) {
      cancelar(tCarregando);
      console.warn('[colorir] não consegui abrir a página', p.id, e);
      if (!vivo) return;
      abrirEstante();
      falar(F.erroPagina);
      return;
    }
    cancelar(tCarregando);
    if (!vivo || vista !== 'mesa') return;
    const prep = prepararSvg(svg, { nome: p.nome });
    // só guarda valores de regiões que existem
    const limpas = {};
    for (const [id, v] of Object.entries(cores || {})) if (prep.regioes.has(id) && typeof v === 'string') limpas[id] = v;
    aplicarPintura(prep, limpas);

    mesa = {
      pagina: p, prep, cores: limpas, pilha: [], anim: new Map(), seq: 0,
      timerSalvar: 0, pinturas: 0, avisouTudo: qtdCores({ cores: limpas }) >= prep.regioes.size,
      limparArmado: 0, ocupado: false, concluida, pararPulsoPronto: null, ui: null,
      vbAtributo: svg.getAttribute('viewBox'), zoom: null, observador: null,
    };
    mesa.ui = construirMesa(p, prep);
    raiz.replaceChildren(mesa.ui.mesaEl);
    if (typeof ResizeObserver === 'function') {
      mesa.observador = new ResizeObserver(() => ajustarPaleta());
      mesa.observador.observe(mesa.ui.paleta);
    }
    atualizarVisual();
    atualizarProgresso();
    const instr = faixa === 0 ? F.mesaPequenos : F.mesa;
    guia.instrucao(instr);
    falar(fala || instr);
  }

  function botaoIcone(acao, svg, rotulo, classe, fn, { somNome = 'toque', imediato = true } = {}) {
    const b = el(`button.botao.redondo.${classe}.cl-bt`, { type: 'button', 'aria-label': rotulo, dados: { acao }, html: svg });
    aoTocar(b, fn, { som: somNome, imediato });
    return b;
  }

  function construirMesa(p, prep) {
    const quadro = el('div.cl-quadro', prep.svg);
    // depois do zoom de pinça: botão grande para voltar ao tamanho normal (fora do quadro: não pinta)
    const bZoom = el('button.botao.redondo.branco.cl-bt.cl-bt-zoom', { type: 'button', 'aria-label': 'Voltar ao tamanho normal', dados: { acao: 'tamanho-normal' }, html: ICONES.tamanhoNormal });
    aoTocar(bZoom, () => {
      if (!mesa) return;
      definirZoom(null);
      fx.pular(mesa.ui.quadro);
      falar(F.tamanhoNormal);
    }, { som: 'virar', imediato: true });
    const cena = el('div.cl-cena', quadro, bZoom);
    quadro.addEventListener('pointerdown', aoDedoDescer);
    quadro.addEventListener('pointermove', aoDedoMover);
    quadro.addEventListener('pointerup', aoDedoSubir);
    quadro.addEventListener('pointercancel', aoDedoSubir);
    // a captura que o próprio toque deu a um pedaço do desenho se perde ao passar para cá: isso não é soltar o dedo
    quadro.addEventListener('lostpointercapture', (ev) => { if (ev.target === quadro) aoDedoSubir(ev); });
    quadro.addEventListener('contextmenu', (ev) => ev.preventDefault());

    // ações
    const bEstante = botaoIcone('estante', ICONES.estante, 'Escolher outro desenho', 'creme', () => {
      if (mesa?.ocupado) return;
      salvarAgora();
      abrirEstante({ voltando: true });
    });
    const bDesfazer = botaoIcone('desfazer', ICONES.desfazer, 'Desfazer', 'branco', desfazer, { somNome: null });
    const bLimpar = avancado ? botaoIcone('limpar', ICONES.limpar, 'Limpar tudo', 'branco', limparTudo, { somNome: null }) : null;
    if (bLimpar) bLimpar.append(el('span.cl-certeza', 'Tem certeza?'));
    const bPronto = el('button.botao.grama.cl-pronto', { type: 'button', 'aria-label': 'Pronto!', dados: { acao: 'pronto' }, html: ICONES.pronto });
    aoTocar(bPronto, pronto, { som: null, imediato: true });
    const acoes = el('div.cl-acoes', bEstante, bDesfazer, bLimpar, el('div.cl-espaco'), bPronto);

    // ferramentas (faixa 0: só balde e varinha)
    const lista = avancado ? ['balde', 'arco', 'varinha', 'estampa', 'borracha'] : ['balde', 'varinha'];
    const botoesFerr = new Map();
    for (const modo of lista) {
      const b = el('button.cl-ferr', { type: 'button', 'aria-label': NOME_FERRAMENTA[modo], dados: { ferramenta: modo }, html: ICONES[modo] });
      aoTocar(b, () => escolherFerramenta(modo, b), { som: null, imediato: true });
      botoesFerr.set(modo, b);
    }
    const ferramentas = el('div.cl-ferramentas', { dados: { n: String(lista.length) } }, [...botoesFerr.values()]);

    // paleta (com as estampas no começo, visíveis só no modo estampa)
    const botoesEstampa = new Map();
    if (avancado) {
      for (const e of ESTAMPAS) {
        const b = el('button.cl-cor.cl-chip-estampa', { type: 'button', 'aria-label': F.estampaNome[e.id].replace('!', ''), dados: { estampa: e.id } });
        aoTocar(b, () => escolherEstampa(e, b), { som: null });
        botoesEstampa.set(e.id, b);
      }
    }
    const botoesCor = CORES.map((c) => {
      const b = el('button.cl-cor', { type: 'button', 'aria-label': c.fala.replace('!', ''), dados: { cor: c.hex.toLowerCase() } });
      b.style.setProperty('--c', c.hex); // (variável CSS não entra por Object.assign em style)
      if (c.hex.toLowerCase() === BRANCO) b.classList.add('cl-cor-branco');
      aoTocar(b, () => escolherCor(c, b), { som: null });
      return b;
    });
    const paleta = el('div.cl-paleta', [...botoesEstampa.values()], botoesCor);
    const caixaPaleta = el('div.cl-paleta-caixa', paleta);
    const painel = el('div.cl-painel', acoes, ferramentas, caixaPaleta);
    const mesaEl = el('div.cl-mesa', { dados: { pagina: p.id } }, cena, painel);
    // nada rola com o dedo: o que não couber vai para trás de um botão "mais" (janelinha com o resto)
    const transFerr = criarTransbordo(ferramentas, { onde: mesaEl, rotulo: 'Mais ferramentas', classe: 'cl-ferr cl-mais' });
    const transPaleta = criarTransbordo(paleta, { onde: mesaEl, rotulo: 'Mais cores', classe: 'cl-cor cl-mais cl-mais-cores' });
    return { mesaEl, quadro, cena, bZoom, paleta, caixaPaleta, bEstante, bDesfazer, bLimpar, bPronto, botoesFerr, botoesEstampa, botoesCor, transFerr, transPaleta };
  }

  // ---------------- paleta e ferramentas sem rolagem: o que não cabe fica atrás do botão "mais" ----------------
  function ajustarPaleta() {
    if (!mesa) return;
    const { transFerr, transPaleta } = mesa.ui;
    transFerr.encaixar();
    transPaleta.encaixar();
  }

  // ---------------- zoom de pinça (troca o viewBox: toques, getScreenCTM e animações continuam certos) ----------------
  function definirZoom(v) {
    if (!mesa) return;
    const svg = mesa.prep.svg;
    mesa.zoom = v;
    if (v) svg.setAttribute('viewBox', `${v.x} ${v.y} ${v.w} ${v.h}`);
    else if (mesa.vbAtributo) svg.setAttribute('viewBox', mesa.vbAtributo);
    else svg.removeAttribute('viewBox');
    mesa.ui.quadro.classList.toggle('cl-zoom', !!v);
    mesa.ui.cena.classList.toggle('cl-com-zoom', !!v);
  }

  function fecharMesa() {
    if (!mesa) return;
    for (const fim of [...mesa.anim.values()]) fim();
    salvarAgora();
    mesa.observador?.disconnect();
    gesto = null; pinca = null; dedos.clear();
    cancelar(mesa.limparArmado);
    mesa.pararPulsoPronto?.();
    mesa = null;
  }

  // ---------------- escolhas ----------------
  function atualizarVisual() {
    if (!mesa) return;
    const ui = mesa.ui;
    ui.mesaEl.dataset.modo = ferr.modo;
    ui.mesaEl.style.setProperty('--cl-cor', ferr.cor);
    for (const [modo, b] of ui.botoesFerr) b.classList.toggle('escolhida', modo === ferr.modo);
    const comCor = ferr.modo === 'balde' || ferr.modo === 'estampa';
    for (const b of ui.botoesCor) b.classList.toggle('escolhida', comCor && b.dataset.cor === ferr.cor);
    atualizarEstampas();
    ajustarPaleta();
  }

  const estampaLiberada = (e) => !!e && (e.gratis || clubeAtivo());

  /** a estampa escolhida pode ter sido do Clube, que acabou: volta para uma grátis */
  function conferirEstampa() {
    if (estampaLiberada(ESTAMPAS.find((e) => e.id === ferr.estampa))) return;
    ferr.estampa = (ESTAMPAS.find((e) => e.gratis) || ESTAMPAS[0]).id;
  }

  function atualizarEstampas() {
    if (!mesa) return;
    for (const e of ESTAMPAS) {
      const b = mesa.ui.botoesEstampa.get(e.id);
      if (!b) continue;
      const chave = `${e.id}:${ferr.cor}:${estampaLiberada(e)}`;
      if (b.dataset.desenho !== chave) {
        b.dataset.desenho = chave;
        b.replaceChildren(amostraEstampa(e.id, ferr.cor));
        if (!estampaLiberada(e)) b.append(el('span.cl-selo.cl-selo-cadeado', { html: icone('cadeado') }));
      }
      b.classList.toggle('bloqueada', !estampaLiberada(e));
      b.classList.toggle('escolhida', ferr.modo === 'estampa' && ferr.estampa === e.id);
    }
  }

  function desarmarLimpar() {
    if (!mesa?.limparArmado) return;
    cancelar(mesa.limparArmado);
    mesa.limparArmado = 0;
    mesa.ui.bLimpar?.classList.remove('armado');
  }

  function escolherFerramenta(modo, b) {
    if (!mesa || mesa.ocupado) return;
    desarmarLimpar();
    som.tocar(modo === 'varinha' || modo === 'arco' ? 'brilho' : 'toque');
    fx.pular(b);
    const mudou = ferr.modo !== modo;
    ferr.modo = modo;
    atualizarVisual();
    if (modo === 'estampa') mesa.ui.paleta.scrollTo({ left: 0, top: 0, behavior: 'smooth' });
    if (mudou || Date.now() - ultimaFala > 2500) {
      falar({ balde: F.balde, arco: F.arcoIris, varinha: F.varinha, estampa: F.estampas, borracha: F.borracha }[modo]);
    }
  }

  function escolherCor(c, b) {
    if (!mesa || mesa.ocupado) return;
    desarmarLimpar();
    som.tocar('pop');
    fx.pular(b);
    ferr.cor = c.hex.toLowerCase();
    if (ferr.modo !== 'estampa') ferr.modo = 'balde';
    atualizarVisual();
    falar(c.fala); // a Ivy diz o nome da cor: ensina as cores
  }

  function escolherEstampa(e, b) {
    if (!mesa || mesa.ocupado) return;
    desarmarLimpar();
    if (!estampaLiberada(e)) {
      fx.balancar(b);
      ultimaFala = Date.now();
      pedirAdulto(guia, { aoLiberar: () => ir('pais', { secao: 'clube' }) });
      return;
    }
    som.tocar('pincel');
    fx.pular(b);
    ferr.estampa = e.id;
    ferr.modo = 'estampa';
    atualizarVisual();
    falar(F.estampaNome[e.id]);
  }

  // ---------------- pintar ----------------
  // Um gesto = do dedo descer até subir. Toque pinta a região (com tolerância de RAIO_TOQUE px); arrastar pinta
  // todas as regiões por onde o dedo passa. O gesto inteiro é um passo só de desfazer. Dois dedos = zoom.
  let gesto = null;            // { id, itens, feitas, x, y, inicio, ultimoSom }
  let pinca = null;            // { d0, esc0, u0 }
  let esperarSoltar = false;   // depois da pinça, o dedo que sobrou não pinta até soltar
  const dedos = new Map();     // pointerId -> { x, y }

  function regiaoNoPonto(x, y) {
    const svg = mesa.prep.svg;
    for (const e of document.elementsFromPoint(x, y)) {
      if (!svg.contains(e)) continue;
      const r = e.closest?.('[data-regiao]');
      if (r && svg.contains(r)) return r;
    }
    return null;
  }

  /** região sob o dedo; se caiu num contorno, detalhe fixo, vãozinho ou fora do desenho, a mais próxima até `raio` px */
  function acharRegiao(x, y, raio = RAIO_TOQUE) {
    const direto = regiaoNoPonto(x, y);
    if (direto || raio <= 0) return direto;
    for (let d = 3; d <= raio + 1; d += 3) {
      const n = Math.max(8, Math.round((2 * Math.PI * d) / 5));
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const r = regiaoNoPonto(x + Math.cos(a) * d, y + Math.sin(a) * d);
        if (r) return r;
      }
    }
    return null;
  }

  function valorDaFerramenta(r) {
    switch (ferr.modo) {
      case 'arco': {
        const valor = ARCO_IRIS[ferr.arco % ARCO_IRIS.length].toLowerCase();
        ferr.arco++;
        return { valor, somNome: 'brilho', brilho: true };
      }
      case 'varinha': {
        const original = String(r.getAttribute('data-cor-original') || '').toLowerCase();
        return { valor: HEX.test(original) ? original : ferr.cor, somNome: 'brilho', brilho: true };
      }
      case 'estampa':
        // revalida a cada uso: a estampa do Clube não pinta depois que o Clube acaba
        if (!estampaLiberada(ESTAMPAS.find((e) => e.id === ferr.estampa))) { conferirEstampa(); atualizarEstampas(); }
        return { valor: valorEstampa(ferr.estampa, ferr.cor), somNome: 'pincel', brilho: false };
      case 'borracha': return { valor: null, somNome: 'pincel', brilho: false };
      default: return { valor: ferr.cor, somNome: 'pop', brilho: false };
    }
  }

  function aoDedoDescer(ev) {
    if (!mesa || mesa.ocupado) return;
    if (ev.pointerType === 'mouse' && ev.button > 0) return;
    ev.preventDefault();
    dedos.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    try { mesa.ui.quadro.setPointerCapture(ev.pointerId); } catch { /* ponteiro sintético */ }
    if (dedos.size >= 2) { comecarPinca(); return; }
    if (pinca || esperarSoltar) return;
    som.destravar?.();
    desarmarLimpar();
    gesto = { id: ev.pointerId, itens: [], feitas: new Set(), x: ev.clientX, y: ev.clientY, inicio: performance.now(), ultimoSom: 0 };
    const r = acharRegiao(ev.clientX, ev.clientY);
    if (r) pintarNoGesto(r, ev.clientX, ev.clientY, true);
  }

  function aoDedoMover(ev) {
    const d = dedos.get(ev.pointerId);
    if (!d) return;
    d.x = ev.clientX; d.y = ev.clientY;
    if (!mesa) return;
    if (pinca) { moverPinca(); return; }
    if (!gesto || gesto.id !== ev.pointerId || mesa.ocupado) return;
    // percorre o caminho em passinhos: dedo rápido não pula regiões
    const dx = ev.clientX - gesto.x, dy = ev.clientY - gesto.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 4) return;
    const n = Math.min(40, Math.ceil(dist / 8));
    for (let i = 1; i <= n; i++) {
      const x = gesto.x + (dx * i) / n, y = gesto.y + (dy * i) / n;
      const r = regiaoNoPonto(x, y);
      if (r) pintarNoGesto(r, x, y, false);
    }
    gesto.x = ev.clientX; gesto.y = ev.clientY;
  }

  function aoDedoSubir(ev) {
    if (!dedos.has(ev.pointerId)) return;
    if (ev.type === 'pointerup') aoDedoMover(ev); // dedo rápido: o último pedaço do caminho só vem ao soltar
    dedos.delete(ev.pointerId);
    if (gesto && gesto.id === ev.pointerId) gesto = null;
    if (pinca && dedos.size < 2) { pinca = null; esperarSoltar = dedos.size > 0; }
    if (!dedos.size) esperarSoltar = false;
  }

  function pintarNoGesto(r, x, y, toque) {
    const id = String(r.getAttribute('data-regiao'));
    if (gesto.feitas.has(id)) return;
    gesto.feitas.add(id);
    const { valor, somNome, brilho } = valorDaFerramenta(r);
    const antes = mesa.cores[id] ?? null;
    if (antes === valor) {
      if (toque) { pulso(r); som.tocar('toque'); }
      return;
    }
    if (!gesto.itens.length) {
      mesa.pilha.push({ tipo: 'gesto', itens: gesto.itens });
      if (mesa.pilha.length > MAX_DESFAZER) mesa.pilha.shift();
    }
    gesto.itens.push({ id, antes, depois: valor });
    pintar(r, id, valor, x, y);
    const agora = performance.now();
    if (toque || agora - gesto.ultimoSom > 90) {
      gesto.ultimoSom = agora;
      som.tocar(somNome);
      if (toque && somNome !== 'pincel') som.tocar('pincel', 0.05);
    }
    if (brilho) fx.estrelas(r, { quantidade: toque ? 4 : 2 });
    if (valor !== null) depoisDePintar();
  }

  // ---------------- pinça ----------------
  const meio = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const limitar = (v, a, b) => Math.max(a, Math.min(b, v));

  function comecarPinca() {
    // o 2º dedo chegou logo depois do 1º: era zoom, não pintura → tira o que o 1º dedo acabou de pintar
    if (gesto) {
      if (gesto.itens.length && performance.now() - gesto.inicio < 450) {
        if (mesa.pilha[mesa.pilha.length - 1]?.itens === gesto.itens) mesa.pilha.pop();
        for (const it of [...gesto.itens].reverse()) {
          const r = mesa.prep.regioes.get(it.id);
          if (r) pintar(r, it.id, it.antes);
        }
      }
      gesto = null;
    }
    const [a, b] = [...dedos.values()];
    const vb = mesa.zoom || mesa.prep.vb;
    const ctm = mesa.prep.svg.getScreenCTM?.();
    if (!ctm) return;
    const m = meio(a, b);
    const u0 = new DOMPoint(m.x, m.y).matrixTransform(ctm.inverse());
    pinca = { d0: Math.max(12, Math.hypot(a.x - b.x, a.y - b.y)), esc0: mesa.prep.vb.w / vb.w, u0 };
  }

  function moverPinca() {
    const [a, b] = [...dedos.values()];
    if (!a || !b) return;
    const o = mesa.prep.vb;
    const esc = limitar((pinca.esc0 * Math.hypot(a.x - b.x, a.y - b.y)) / pinca.d0, 1, ZOOM_MAX);
    if (esc <= 1.02) { definirZoom(null); return; }
    const w = o.w / esc, h = o.h / esc;
    const caixa = mesa.prep.svg.getBoundingClientRect();
    if (!caixa.width || !caixa.height) return;
    const k = Math.min(caixa.width / w, caixa.height / h); // preserveAspectRatio "meet"
    const m = meio(a, b);
    const x = pinca.u0.x - (m.x - caixa.left - (caixa.width - w * k) / 2) / k;
    const y = pinca.u0.y - (m.y - caixa.top - (caixa.height - h * k) / 2) / k;
    definirZoom({ x: limitar(x, o.x, o.x + o.w - w), y: limitar(y, o.y, o.y + o.h - h), w, h });
  }

  function pintar(r, id, valor, x, y) {
    if (valor === null) delete mesa.cores[id]; else mesa.cores[id] = valor;
    const fill = valor === null ? BRANCO : valorParaFill(mesa.prep, valor);
    espalhar(r, fill, x, y);
    agendarSalvar();
    atualizarProgresso();
  }

  /** a cor "espalha" a partir do toque: um círculo recortado pela própria região cresce até cobrir tudo */
  function espalhar(r, fill, x, y) {
    mesa.anim.get(r)?.();
    const m = mesa;
    const pai = r.parentNode;
    let cx, cy, rMax;
    try {
      const bb = r.getBBox();
      const ctm = pai.getScreenCTM?.();
      if (x != null && ctm) {
        const pt = new DOMPoint(x, y).matrixTransform(ctm.inverse());
        cx = pt.x; cy = pt.y;
      } else { cx = bb.x + bb.width / 2; cy = bb.y + bb.height / 2; }
      rMax = r.hasAttribute('transform')
        ? Math.hypot(m.prep.vb.w, m.prep.vb.h)
        : Math.hypot(Math.max(Math.abs(cx - bb.x), Math.abs(bb.x + bb.width - cx)), Math.max(Math.abs(cy - bb.y), Math.abs(bb.y + bb.height - cy))) * 1.04 + 1;
    } catch {
      r.setAttribute('fill', fill);
      return;
    }
    const idClip = `${m.prep.prefixo}clip${++m.seq}`;
    const clip = document.createElementNS(SVGNS, 'clipPath');
    clip.setAttribute('id', idClip);
    const forma = copiaLimpa(r);
    clip.append(forma);
    m.prep.svg.querySelector('defs.cl-defs').append(clip);
    const g = document.createElementNS(SVGNS, 'g');
    g.setAttribute('class', 'cl-anim');
    g.setAttribute('pointer-events', 'none');
    const c = document.createElementNS(SVGNS, 'circle');
    c.setAttribute('cx', String(cx)); c.setAttribute('cy', String(cy)); c.setAttribute('r', '0');
    c.setAttribute('fill', fill);
    c.setAttribute('clip-path', `url(#${idClip})`);
    const contorno = copiaLimpa(r);
    contorno.setAttribute('fill', 'none');
    g.append(c, contorno);
    r.after(g);
    const dur = 430;
    const t0 = performance.now();
    let raf = 0;
    let acabou = false;
    const fim = () => {
      if (acabou) return;
      acabou = true;
      cancelAnimationFrame(raf); rafs.delete(raf);
      r.setAttribute('fill', fill);
      g.remove(); clip.remove();
      m.anim.delete(r);
      if (vivo) pulso(r);
    };
    const passo = (t) => {
      rafs.delete(raf);
      if (!vivo) return;
      const k = Math.max(0, Math.min(1, (t - t0) / dur)); // o rAF pode trazer um tempo anterior a t0
      c.setAttribute('r', String(rMax * (1 - Math.pow(1 - k, 3))));
      if (k >= 1) { fim(); return; }
      raf = requestAnimationFrame(passo); rafs.add(raf);
    };
    raf = requestAnimationFrame(passo); rafs.add(raf);
    m.anim.set(r, fim);
  }

  function copiaLimpa(r) {
    const c = r.cloneNode(false);
    for (const a of ['data-regiao', 'data-cor-original', 'class', 'id']) c.removeAttribute(a);
    c.setAttribute('pointer-events', 'none');
    return c;
  }

  function pulso(r) {
    if (r.hasAttribute('transform')) return; // o pulso usa transform de CSS e apagaria o do desenho
    r.classList.remove('cl-pulso');
    void r.getBBox();
    r.classList.add('cl-pulso');
    depois(420, () => r.classList.remove('cl-pulso'));
  }

  function depoisDePintar() {
    mesa.pinturas++;
    const total = mesa.prep.regioes.size;
    if (!mesa.avisouTudo && Object.keys(mesa.cores).length >= total) {
      mesa.avisouTudo = true;
      depois(600, () => {
        if (!mesa) return;
        falar(F.tudoPintado, { interromper: false });
        mesa.pararPulsoPronto = fx.pulsar(mesa.ui.bPronto);
      });
      return;
    }
    // elogio de vez em quando, sem cortar o que a Ivy está dizendo
    if (mesa.pinturas % 6 === 0 && Date.now() - ultimaFala > 9000) falar(umaDe(F.elogios, ctx.rng), { interromper: false });
  }

  function atualizarProgresso() {
    if (!mesa) return;
    ctx.progresso(Object.keys(mesa.cores).length, mesa.prep.regioes.size);
  }

  // ---------------- desfazer, limpar ----------------
  function desfazer() {
    if (!mesa || mesa.ocupado) return;
    desarmarLimpar();
    const b = mesa.ui.bDesfazer;
    const ult = mesa.pilha.pop();
    if (!ult) {
      fx.balancar(b);
      som.tocar('erro');
      falar(F.nadaParaDesfazer);
      return;
    }
    som.tocar('virar');
    fx.pular(b);
    if (ult.tipo === 'tudo') {
      mesa.cores = { ...ult.antes };
      for (const [id, r] of mesa.prep.regioes) {
        const v = mesa.cores[id];
        if (v) espalhar(r, valorParaFill(mesa.prep, v));
      }
      agendarSalvar();
      atualizarProgresso();
      return;
    }
    if (ult.tipo === 'gesto') {
      // um gesto (toque ou arrasto) volta inteiro
      for (const it of [...ult.itens].reverse()) {
        const r = mesa.prep.regioes.get(it.id);
        if (r) pintar(r, it.id, it.antes);
      }
      return;
    }
    const r = mesa.prep.regioes.get(ult.id);
    if (r) pintar(r, ult.id, ult.antes);
  }

  function limparTudo() {
    if (!mesa || mesa.ocupado) return;
    const b = mesa.ui.bLimpar;
    if (!Object.keys(mesa.cores).length) { fx.balancar(b); som.tocar('toque'); return; }
    if (!mesa.limparArmado) {
      // 1º toque: o botão vira "tem certeza?"
      som.tocar('toque');
      b.classList.add('armado');
      fx.pular(b);
      mesa.limparArmado = depois(6000, () => desarmarLimpar());
      falar(F.limparPergunta);
      return;
    }
    desarmarLimpar();
    som.tocar('sair');
    mesa.pilha.push({ tipo: 'tudo', antes: { ...mesa.cores } });
    const pintadas = Object.keys(mesa.cores);
    mesa.cores = {};
    pintadas.forEach((id, i) => {
      const r = mesa.prep.regioes.get(id);
      // desfez ou pintou enquanto a limpeza ainda passava: esta parte já tem cor de novo, não apaga
      if (r) depois(i * 35, () => mesa && !(id in mesa.cores) && espalhar(r, BRANCO));
    });
    mesa.avisouTudo = false;
    mesa.pararPulsoPronto?.();
    agendarSalvar();
    atualizarProgresso();
    falar(F.limpou);
  }

  // ---------------- salvar progresso ----------------
  function agendarSalvar() {
    if (!mesa) return;
    cancelar(mesa.timerSalvar);
    mesa.timerSalvar = depois(600, salvarAgora);
  }

  function salvarAgora() {
    if (!mesa) return true;
    cancelar(mesa.timerSalvar);
    mesa.timerSalvar = 0;
    const chave = 'pagina/' + mesa.pagina.id;
    if (!Object.keys(mesa.cores).length) { ctx.salvar(chave, null); return true; }
    const valor = { cores: { ...mesa.cores }, em: Date.now(), concluida: !!mesa.concluida };
    // a pintura da página nunca se perde: sem espaço, sai a obra mais antiga do Colorir na Galeria
    for (let i = 0; i <= MAX_OBRAS + 8; i++) {
      if (ctx.salvar(chave, valor)) return true;
      if (!descartarObraMaisAntiga()) return false;
    }
    return false;
  }

  // ---------------- galeria: uma obra por página, no máximo MAX_OBRAS ----------------
  // `obras` = [{ chave: 'galeria/<ms>', pagina: '<id>', em }] — o mapa página → imagem na Galeria.
  function lerObras(tudo = lerTudo()) {
    const vistas = new Set();
    const obras = [];
    for (const o of Array.isArray(tudo.obras) ? tudo.obras : []) {
      // (a Galeria pode ter apagado a imagem: só conta o que ainda existe)
      if (!o || typeof o.chave !== 'string' || !o.chave.startsWith('galeria/') || !(o.chave in tudo) || vistas.has(o.chave)) continue;
      vistas.add(o.chave);
      obras.push({ chave: o.chave, pagina: typeof o.pagina === 'string' ? o.pagina : null, em: Number(o.em) || 0 });
    }
    // imagens sem registro (versões antigas, gravação interrompida) entram pela data da chave
    for (const k of Object.keys(tudo)) {
      if (k.startsWith('galeria/') && !vistas.has(k)) obras.push({ chave: k, pagina: null, em: Number(k.slice(8)) || 0 });
    }
    return obras.sort((a, b) => a.em - b.em);
  }

  function descartarObraMaisAntiga() {
    const obras = lerObras();
    const velha = obras.shift();
    if (!velha) return false;
    ctx.salvar(velha.chave, null);
    ctx.salvar('obras', obras);
    return true;
  }

  function guardarNaGaleria(dados, paginaId) {
    const tudo = lerTudo();
    let n = Date.now();
    while (('galeria/' + n) in tudo) n++;
    const chave = 'galeria/' + n;
    let salvou = false;
    for (let i = 0; i <= MAX_OBRAS + 8; i++) {
      if ((salvou = ctx.salvar(chave, dados))) break;
      // sem espaço: sai primeiro a obra antiga desta mesma página, depois a mais antiga do Colorir
      const obras = lerObras();
      const velha = obras.find((o) => o.pagina === paginaId) || obras[0];
      if (!velha) break;
      ctx.salvar(velha.chave, null);
      ctx.salvar('obras', obras.filter((o) => o !== velha));
    }
    if (!salvou) return false;
    // a obra nova substitui a anterior da mesma página; passando do teto, sai a mais antiga
    let obras = lerObras().filter((o) => o.chave !== chave);
    for (const o of obras) if (o.pagina === paginaId) ctx.salvar(o.chave, null);
    obras = obras.filter((o) => o.pagina !== paginaId);
    while (obras.length >= MAX_OBRAS) ctx.salvar(obras.shift().chave, null);
    obras.push({ chave, pagina: paginaId, em: n });
    ctx.salvar('obras', obras);
    return true;
  }

  async function pronto() {
    if (!mesa || mesa.ocupado || concluido) return;
    desarmarLimpar();
    const ui = mesa.ui;
    if (!Object.keys(mesa.cores).length) {
      fx.balancar(ui.bPronto);
      som.tocar('toque');
      falar(F.pintaPrimeiro);
      return;
    }
    const m = mesa;
    m.ocupado = true;
    gesto = null; pinca = null;
    definirZoom(null); // a imagem da Galeria (e a festa) usam o desenho inteiro
    m.pararPulsoPronto?.();
    for (const fim of [...m.anim.values()]) fim();
    m.concluida = true;
    const paginaSalva = salvarAgora();
    ui.mesaEl.classList.add('cl-terminando');
    ui.quadro.classList.add('cl-comemora');
    som.tocar('certo');
    som.tocar('brilho', 0.25);
    guia.comemorar();
    const q = ui.quadro.getBoundingClientRect();
    fx.confete(q.left + q.width / 2, q.top + q.height / 2, { quantidade: 90 });
    fx.estrelas(ui.quadro, { quantidade: 10 });
    depois(450, () => fx.estrelas(ui.quadro, { quantidade: 8 }));
    const inicio = Date.now();
    const fala = falar(umaDe(F.pronto, ctx.rng));
    let ok = false;
    try {
      const dados = await rasterizar(m.prep.svg); // tem tempo-limite: nunca deixa a mesa presa
      if (!vivo) return;
      ok = guardarNaGaleria(dados, m.pagina.id);
    } catch (e) {
      console.warn('[colorir] não consegui gerar a imagem da pintura', e);
    }
    if (!vivo) return;
    ui.mesaEl.dataset.galeria = ok ? 'salva' : 'falhou';
    if (!ok) {
      await Promise.race([fala, aguardar(3000)]);
      await Promise.race([falar(paginaSalva ? F.semEspaco : F.semEspacoNenhum, { interromper: false }), aguardar(4500)]);
    } else {
      await Promise.race([fala, aguardar(2600)]);
    }
    const falta = 1900 - (Date.now() - inicio);
    if (falta > 0) await aguardar(falta);
    if (!vivo || concluido) return;
    concluido = true;
    ctx.concluir({ estrelas: 3, extra: { pagina: m.pagina.id, galeria: ok } });
  }

  // ---------------- começo ----------------
  abrirEstante();

  return {
    destruir() {
      fecharPergunta?.();
      try { fecharMesa(); } catch (e) { console.warn('[colorir] salvar ao sair', e); }
      vivo = false;
      pararOuvir();
      document.removeEventListener('visibilitychange', aoEsconder);
      window.removeEventListener('pagehide', aoSairDaPagina);
      timers.forEach(clearTimeout);
      timers.clear();
      rafs.forEach(cancelAnimationFrame);
      rafs.clear();
      revogarTudo();
    },
  };
}
