// Mecânicas do jogo Idiomas. Cada uma é `async (api, registrar) => void`: monta o desafio em api.area,
// usa api.escolha(...) (ou a própria lógica, como a memória) e resolve quando o desafio termina.
// registrar({ ajustar(), destruir() }) liga o leiaute ao redimensionar.
// Os pontos da barrinha: 1 por desafio (na memória, 1 por par achado).

import { el, aoTocar } from '../../core/ui.js';
import {
  PALAVRAS, CORES, OBJETOS_COR, CONTAVEIS, DIALOGOS,
  palavraFalada, palavraEscrita, frasePedir, frasePedirCor, frasePedirNumero, podePedir, podeGostar,
  objetoGostar, inicioGostar, fraseGostar, blocosGostar, fraseVer, blocosVer,
} from './vocabulario.js';
import { FALAS_IDIOMAS as FI } from './falas.js';
import { imagemPalavra, imagemObjeto, grupoContar, figuraCena } from './figuras.js';
import { imagemPersonagem } from './personagens.js';
import { FALAS, umaDe } from '../../dados/falas.js';

// mecânicas que não consomem uma palavra da fila
export const SEM_ALVO = ['memoria', 'dialogo'];

const ehNumero = (p) => p?.tema === 'numeros';
const ehCor = (p) => p?.tema === 'cores';

/** a palavra serve para a mecânica? */
export function compativel(tipo, p, nivel = {}) {
  if (!p) return false;
  switch (tipo) {
    case 'ouvir': case 'lerFigura': case 'lerPalavra': return true;
    case 'pedir': return podePedir(p);
    case 'pedirCor': return ehCor(p);
    case 'pedirNumero': return ehNumero(p);
    case 'completar': return podeGostar(p);
    case 'contar': return ehNumero(p) && p.valor >= 2;
    case 'montar': return nivel.ver ? ehNumero(p) && p.valor >= 2 : podeGostar(p);
    default: return true;
  }
}

// ---------------- leiaute ----------------

/** melhor grade para n quadrados numa caixa W×H: { cols, s } */
function melhorGrade(n, W, H, gap = 14, max = 180, tolerancia = 0.6, retrato = false) {
  const op = [];
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols);
    if (cols > 1 && Math.ceil(n / (cols - 1)) === rows) continue; // mesma quantidade de fileiras: não ganha nada
    // nada de fileira capenga (ex.: 3 + 3 + 2) — exceto 2 + 1 (a última fica centralizada)
    if (rows > 1 && n % cols && !(n === 3 && cols === 2)) continue;
    op.push({ cols, s: Math.min(max, (W - (cols - 1) * gap) / cols, (H - (rows - 1) * gap) / rows) });
  }
  const melhor = Math.max(...op.map((o) => o.s));
  // retrato: a altura sobra, então cartas grandes primeiro (2×2 em vez de uma fileira miúda);
  // deitado: mais colunas (fileira) enquanto o cartão não encolher demais
  const tol = retrato ? Math.max(tolerancia, 0.92) : tolerancia;
  return op.filter((o) => o.s >= melhor * tol).sort((a, b) => b.cols - a.cols)[0];
}

/** caixa do desafio: prompt (opcional) + opções */
function montarLayout(api, { prompt = null, forma = 'quadrado', classe = '' } = {}) {
  const prom = prompt ? el('div.idi-prompt', prompt) : null;
  const ops = el('div.idi-opcoes', { dados: { forma } });
  const caixa = el('div.idi-layout', { classe, dados: { prompt: prompt ? 'sim' : 'nao', forma } }, prom, ops);
  api.area.append(caixa);
  return { caixa, prom, ops };
}

const medir = (e) => { const r = e.getBoundingClientRect(); return { W: r.width, H: r.height }; };

/**
 * Distribui o espaço: retrato = prompt em cima, opções embaixo; deitado = lado a lado.
 * fracao: quanto do espaço vai para as opções. Devolve { W, H } disponível para as opções.
 */
function espacoOpcoes(api, lay, fracao = 0.58) {
  const { W, H } = medir(api.area);
  const deitado = api.raiz.classList.contains('deitado');
  lay.caixa.classList.toggle('deitado', deitado);
  if (!lay.prom) return { W: W - 8, H: H - 16 };
  // as opções ficam com o tamanho calculado; o quadro do prompt ocupa o que sobrar
  lay.prom.style.flex = '1 1 0';
  if (deitado) return { W: Math.floor((W - 14) * fracao) - 4, H: H - 16 };
  return { W: W - 8, H: Math.floor((H - 12) * fracao) - 14 };
}

function ajustarQuadrados(api, lay, n, fracao, tolerancia) {
  const { W, H } = espacoOpcoes(api, lay, fracao);
  const retrato = !api.raiz.classList.contains('deitado');
  const { cols, s } = melhorGrade(n, W, H, retrato ? 18 : 14, retrato ? 250 : 180, tolerancia, retrato);
  lay.ops.style.setProperty('--s', `${Math.floor(Math.max(72, s))}px`);
  lay.ops.style.gap = retrato ? '18px' : '';
  lay.ops.style.gridTemplateColumns = `repeat(${cols}, var(--s))`;
  lay.ops.dataset.sobra = n % cols && n > cols ? 'centro' : '';
}

/** opções de texto: até 3 por linha se couber; senão uma coluna */
function ajustarTextos(api, lay, n, fracao, { coluna = false } = {}) {
  const { W, H } = espacoOpcoes(api, lay, fracao);
  const maior = Math.max(...[...lay.ops.children].map((b) => (b.textContent || '').length), 4);
  const GAP = 12;
  // letra que cabe numa coluna de largura w (~0,62 em por letra + respiro do botão)
  const fonteQueCabe = (w) => (w - 36) / (maior * 0.62);
  let cols = 1;
  if (!coluna) {
    for (let c = n; c >= 2; c--) {
      if (n % c && c !== n) continue; // nada de um botão sozinho na última fileira
      if (fonteQueCabe((W - (c - 1) * GAP) / c) >= 22) { cols = c; break; }
    }
  }
  const rows = Math.ceil(n / cols);
  const alto = Math.max(76, Math.floor(Math.min(130, (H - (rows - 1) * GAP) / rows)));
  let fonte = Math.min(34, alto / 2.3, fonteQueCabe(cols === 1 ? Math.min(W, 560) : (W - (cols - 1) * GAP) / cols));
  fonte = Math.max(17, fonte);
  lay.ops.style.setProperty('--fonte', `${Math.floor(fonte)}px`);
  lay.ops.style.setProperty('--alto', `${alto}px`);
  lay.ops.style.gridTemplateColumns = cols === 1 ? `minmax(0, ${Math.floor(Math.min(W, 560))}px)` : `repeat(${cols}, minmax(0, 1fr))`;
  lay.ops.style.width = `${Math.floor(Math.min(W, cols === 1 ? 560 : 640))}px`;
}

/** cartão quadrado com uma imagem */
function carta(conteudo, rotulo = '') {
  return el('button.opcao.idi-carta', { type: 'button', 'aria-label': rotulo }, conteudo);
}
/** botão com texto (palavra, bloco, resposta) */
function botaoTexto(texto, classe = '') {
  return el('button.opcao.idi-texto', { type: 'button', classe }, el('span.idi-texto-t', texto));
}

function entrar(api, els) { els.forEach((e, i) => api.ctx.fx.entrar(e, 120 + i * 80)); }

// ---------------- ouvir e tocar (e "pedir": "Touch the nose!") ----------------

function mecOuvirOuPedir(modo) {
  return async (api, registrar) => {
    const filtro = modo === 'pedir' ? podePedir : () => true;
    const p = api.pegarAlvo(filtro);
    const n = api.nivel.opcoes || 3;
    const ids = api.rng.embaralhar([p, ...api.distratores(p, n - 1, filtro)]);
    const lay = montarLayout(api);
    const cartas = ids.map((q) => {
      const c = carta(imagemPalavra(q, api.ctx.arte), q.pt);
      lay.ops.append(c);
      return { el: c, valor: q.id };
    });
    entrar(api, cartas.map((c) => c.el));
    registrar({ ajustar: () => ajustarQuadrados(api, lay, ids.length) });
    const fala = modo === 'pedir' ? frasePedir(p, api.lang) : null;
    const dizer = () => api.dizerPalavra(p, fala);
    api.repetir(dizer);
    const pronto = api.escolha({
      itens: cartas, certo: p.id, palavra: p.id,
      aoAcertar: () => api.falarLeleco(palavraFalada(p, api.lang)),
      aoErrar: (e, nErros) => { if (nErros < 2) api.falarLeleco(fala || palavraFalada(p, api.lang)); },
    });
    await api.instrucao(modo === 'pedir' ? FI.pedir : FI.ouvir);
    if (!api.vivo()) return;
    dizer();
    await pronto;
  };
}

// ---------------- "Touch the red ball!" ----------------

async function mecPedirCor(api, registrar) {
  const cor = api.pegarAlvo(ehCor);
  const objetos = api.nivel.objetos?.length ? api.nivel.objetos : ['bola'];
  const obj = api.rng.escolher(objetos);
  // distratores: outra cor no mesmo objeto; com vários objetos, também a mesma cor em outro objeto
  const outrasCores = api.distratores(cor, 3).map((q) => q.id);
  const opcoes = [{ obj, cor: cor.id }];
  if (objetos.length > 1 && api.rng.chance(0.6)) {
    const o2 = api.rng.escolher(objetos.filter((o) => o !== obj));
    opcoes.push({ obj: o2, cor: cor.id });
  }
  for (const c of outrasCores) {
    if (opcoes.length >= (api.nivel.opcoes || 3)) break;
    opcoes.push({ obj: objetos.length > 1 && api.rng.chance(0.4) ? api.rng.escolher(objetos) : obj, cor: c });
  }
  const lista = api.rng.embaralhar(opcoes);
  const lay = montarLayout(api);
  const itens = lista.map((o) => {
    const c = carta(imagemObjeto(o.obj, o.cor), `${OBJETOS_COR[o.obj].pt} ${PALAVRAS[o.cor].pt}`);
    lay.ops.append(c);
    return { el: c, valor: `${o.obj}:${o.cor}` };
  });
  entrar(api, itens.map((i) => i.el));
  registrar({ ajustar: () => ajustarQuadrados(api, lay, itens.length) });
  const fala = frasePedirCor(cor, OBJETOS_COR[obj], api.lang);
  const dizer = () => api.falarLeleco(fala);
  api.repetir(dizer);
  const pronto = api.escolha({
    itens, certo: `${obj}:${cor.id}`, palavra: cor.id,
    aoAcertar: () => api.falarLeleco(palavraFalada(cor, api.lang)),
    aoErrar: (e, n) => { if (n < 2) dizer(); },
  });
  await api.instrucao(FI.pedir);
  if (!api.vivo()) return;
  dizer();
  await pronto;
}

// ---------------- "Find three cats!" ----------------

function quantidadesPerto(n, max, rng, k) {
  const perto = [];
  for (let d = 1; perto.length < 8 && d < 10; d++) {
    if (n - d >= 1) perto.push(n - d);
    if (n + d <= max) perto.push(n + d);
  }
  return rng.embaralhar(perto.slice(0, Math.max(k + 1, 3))).slice(0, k);
}

async function mecPedirNumero(api, registrar) {
  const num = api.pegarAlvo(ehNumero);
  const coisa = PALAVRAS[api.rng.escolher(CONTAVEIS)];
  const max = Math.max(5, ...(api.nivel.palavras || []).map((id) => PALAVRAS[id]?.valor || 0));
  const outros = quantidadesPerto(num.valor, max, api.rng, (api.nivel.opcoes || 3) - 1);
  const valores = api.rng.embaralhar([num.valor, ...outros]);
  const lay = montarLayout(api, { classe: 'idi-contar' });
  const itens = valores.map((v) => {
    const c = carta(grupoContar(v, coisa.arte), `${v}`);
    c.classList.add('idi-carta-grupo');
    lay.ops.append(c);
    return { el: c, valor: v };
  });
  entrar(api, itens.map((i) => i.el));
  registrar({ ajustar: () => ajustarQuadrados(api, lay, itens.length) });
  const fala = frasePedirNumero(num, coisa, api.lang);
  const dizer = () => api.falarLeleco(fala);
  api.repetir(dizer);
  const pronto = api.escolha({
    itens, certo: num.valor, palavra: num.id,
    aoAcertar: () => api.falarLeleco(palavraFalada(num, api.lang)),
    aoErrar: (e, n) => { if (n < 2) dizer(); },
  });
  await api.instrucao(FI.pedir);
  if (!api.vivo()) return;
  dizer();
  await pronto;
}

// ---------------- memória: figura ↔ som ----------------

const ICONE_SOM = '<svg viewBox="0 0 48 48"><path d="M8 18h8l11-9v30l-11-9H8z" fill="#FFC93C" stroke="#3B2440" stroke-width="3" stroke-linejoin="round"/><path d="M33 17q5 7 0 14M38 12q9 12 0 24" fill="none" stroke="#3B2440" stroke-width="3.4" stroke-linecap="round"/></svg>';

async function mecMemoria(api, registrar) {
  const pares = Math.max(2, Math.min(api.nivel.pares || 3, api.restantes()));
  const alvos = [];
  for (let i = 0; i < pares; i++) {
    const p = api.pegarAlvo(() => true, alvos.map((a) => a.id));
    // sem duas palavras iguais no idioma nem dois cumprimentos com a mesma figura
    if (p && !alvos.some((a) => a[api.lang] === p[api.lang])) alvos.push(p);
  }
  const cartas = api.rng.embaralhar(alvos.flatMap((p) => [{ p, tipo: 'figura' }, { p, tipo: 'som' }]));
  const lay = montarLayout(api, { classe: 'idi-memoria' });
  const est = { abertas: [], travado: false, achados: 0 };
  let resolver;
  const fim = new Promise((r) => { resolver = r; });

  const els = cartas.map((c) => {
    const frente = c.tipo === 'figura'
      ? el('span.idi-mem-frente', imagemPalavra(c.p, api.ctx.arte))
      : el('span.idi-mem-frente.som', el('span.idi-mem-som', { html: ICONE_SOM }));
    const b = el('button.opcao.idi-carta.idi-mem', { type: 'button', 'aria-label': c.tipo === 'som' ? 'som' : 'figura',
      dados: { par: c.p.id, tipo: c.tipo } }, el('span.idi-mem-verso'), frente);
    lay.ops.append(b);
    aoTocar(b, () => virar(b, c), { som: 'virar', imediato: true });
    return b;
  });
  entrar(api, els);
  // memória: cartas grandes primeiro (são muitas)
  registrar({ ajustar: () => ajustarQuadrados(api, lay, els.length, undefined, 0.92) });
  api.raiz.dataset.estado = 'jogando';

  function falar(c) { return api.falarLeleco(palavraFalada(c.p, api.lang)); }

  async function virar(b, c) {
    if (est.travado || b.classList.contains('aberta') || !api.vivo()) return;
    b.classList.add('aberta');
    est.abertas.push({ b, c });
    if (c.tipo === 'som') { api.parar(); falar(c); }
    if (est.abertas.length < 2) return;
    const [a1, a2] = est.abertas;
    est.abertas = [];
    if (a1.c.p.id === a2.c.p.id && a1.c.tipo !== a2.c.tipo) {
      // par!
      a1.b.classList.add('certa', 'achada'); a2.b.classList.add('certa', 'achada');
      api.ctx.som.tocar('certo');
      api.ctx.fx.estrelas(a2.b, { quantidade: 5 });
      api.ctx.guia.comemorar();
      api.contarVista(a1.c.p.id);
      api.ponto();
      est.achados++;
      api.parar();
      falar(a1.c);
      if (est.achados >= alvos.length) {
        est.travado = true;
        await api.pausaAcerto(1500);
        resolver();
      }
    } else {
      // não é par: viram de volta (não conta como erro: é memória)
      est.travado = true;
      await api.aguardar(1100);
      a1.b.classList.remove('aberta'); a2.b.classList.remove('aberta');
      est.travado = false;
    }
  }
  api.repetir(() => api.ctx.guia.dizer(FI.dicaMemoria));
  await api.instrucao(FI.memoria);
  await fim;
}

// ---------------- ler: palavra → figura / figura → palavra ----------------

function tamanhoPalavra(caixa, texto) {
  const { W, H } = medir(caixa);
  const f = Math.max(26, Math.min(84, (W - 40) / Math.max(4, texto.length * 0.62), H * 0.5));
  caixa.style.setProperty('--fp', `${Math.floor(f)}px`);
}

async function mecLerFigura(api, registrar) {
  const p = api.pegarAlvo();
  const n = api.nivel.opcoes || 3;
  const ids = api.rng.embaralhar([p, ...api.distratores(p, n - 1)]);
  const palavra = el('div.idi-palavra', { lang: api.lang }, palavraEscrita(p, api.lang));
  const lay = montarLayout(api, { prompt: el('div.idi-quadro', palavra) });
  const itens = ids.map((q) => {
    const c = carta(imagemPalavra(q, api.ctx.arte), q.pt);
    lay.ops.append(c);
    return { el: c, valor: q.id };
  });
  entrar(api, itens.map((i) => i.el));
  registrar({ ajustar: () => { ajustarQuadrados(api, lay, ids.length, 0.6); tamanhoPalavra(lay.prom, palavra.textContent); } });
  // ler sozinho primeiro: o Leleco só fala depois do acerto ou como dica (2º erro / toque no Leleco)
  api.repetir(() => api.falarLeleco(palavraFalada(p, api.lang)));
  const pronto = api.escolha({
    itens, certo: p.id, palavra: p.id,
    aoAcertar: () => api.falarLeleco(palavraFalada(p, api.lang)),
    aoErrar: (e, nErros) => { if (nErros >= 2) api.falarLeleco(palavraFalada(p, api.lang)); },
  });
  await api.instrucao(FI.lerFigura);
  await pronto;
}

async function mecLerPalavra(api, registrar) {
  const p = api.pegarAlvo();
  const n = api.nivel.opcoes || 3;
  const ids = api.rng.embaralhar([p, ...api.distratores(p, n - 1)]);
  const lay = montarLayout(api, { prompt: el('div.idi-quadro.idi-quadro-figura', imagemPalavra(p, api.ctx.arte)), forma: 'texto' });
  const itens = ids.map((q) => {
    const b = botaoTexto(palavraEscrita(q, api.lang));
    b.lang = api.lang;
    lay.ops.append(b);
    return { el: b, valor: q.id };
  });
  entrar(api, itens.map((i) => i.el));
  registrar({ ajustar: () => ajustarTextos(api, lay, ids.length, 0.5) });
  api.repetir(() => api.falarLeleco(palavraFalada(p, api.lang)));
  const pronto = api.escolha({
    itens, certo: p.id, palavra: p.id,
    aoAcertar: () => api.falarLeleco(palavraFalada(p, api.lang)),
    aoErrar: (e, nErros) => { if (nErros >= 2) api.falarLeleco(palavraFalada(p, api.lang)); },
  });
  await api.instrucao(FI.lerPalavra);
  await pronto;
}

// ---------------- completar: "I like ___" / "I see ___ cats" ----------------

const CORACAO = '<svg viewBox="0 0 100 100"><path d="M50 88 C20 66 8 50 10 33 C12 18 26 10 38 14 C45 16 48 21 50 25 C52 21 55 16 62 14 C74 10 88 18 90 33 C92 50 80 66 50 88 Z" fill="#F0508A" stroke="#3B2440" stroke-width="5" stroke-linejoin="round"/></svg>';

function linhaFrase(partes) {
  // partes: textos ou { lacuna: true }
  const linha = el('div.idi-frase');
  const lacunas = [];
  for (const pt of partes) {
    if (pt && pt.lacuna) { const l = el('span.idi-lacuna', ' '); lacunas.push(l); linha.append(l); }
    else linha.append(el('span.idi-frase-t', pt));
  }
  return { linha, lacunas };
}

function preencher(lacuna, texto) {
  lacuna.textContent = texto;
  lacuna.classList.add('cheia');
}

async function mecCompletar(api, registrar) {
  const p = api.pegarAlvo(podeGostar);
  const og = objetoGostar(p);
  // distratores com o mesmo verbo em espanhol (gusta × gustan), para o verbo não entregar a resposta
  const mesmo = (q) => podeGostar(q) && (api.lang !== 'es' || objetoGostar(q).plural === og.plural);
  let outros = api.distratores(p, 2, mesmo);
  if (outros.length < 2) {
    const extra = Object.values(PALAVRAS).filter((q) => q.id !== p.id && mesmo(q) && !outros.includes(q));
    outros = [...outros, ...api.rng.embaralhar(extra)].slice(0, 2);
  }
  const ids = api.rng.embaralhar([p, ...outros]);
  const fig = el('div.idi-fig-gosto', el('span.idi-coracao', { html: CORACAO }), imagemPalavra(p, api.ctx.arte));
  const { linha, lacunas } = linhaFrase([inicioGostar(p, api.lang), { lacuna: true }, '.']);
  linha.lang = api.lang;
  const lay = montarLayout(api, { prompt: el('div.idi-quadro.idi-quadro-frase', fig, linha), forma: 'texto' });
  const itens = ids.map((q) => {
    const b = botaoTexto(objetoGostar(q)[api.lang], 'idi-bloco');
    b.lang = api.lang;
    lay.ops.append(b);
    return { el: b, valor: q.id };
  });
  entrar(api, itens.map((i) => i.el));
  registrar({ ajustar: () => ajustarTextos(api, lay, ids.length, 0.45) });
  const frase = fraseGostar(p, api.lang);
  api.repetir(() => api.falarLeleco(`${inicioGostar(p, api.lang)}…`));
  const pronto = api.escolha({
    itens, certo: p.id, palavra: p.id,
    aoAcertar: () => { preencher(lacunas[0], og[api.lang]); api.falarLeleco(frase); },
    aoErrar: (e, n) => { if (n >= 2) api.falarLeleco(frase); },
  });
  await api.instrucao(FI.completar);
  await pronto;
}

async function mecContar(api, registrar) {
  const num = api.pegarAlvo((q) => ehNumero(q) && q.valor >= 2);
  const coisa = PALAVRAS[api.rng.escolher(CONTAVEIS)];
  const outros = api.distratores(num, 2, (q) => q.valor >= 2);
  const ids = api.rng.embaralhar([num, ...outros]);
  const blocos = blocosVer(num, coisa, api.lang);
  // "I see [___] cats." / "Veo [___] gatos."
  const partes = api.lang === 'es' ? [blocos[0], { lacuna: true }, blocos[2] + '.'] : [`${blocos[0]} ${blocos[1]}`, { lacuna: true }, blocos[3] + '.'];
  const { linha, lacunas } = linhaFrase(partes);
  linha.lang = api.lang;
  const lay = montarLayout(api, { prompt: el('div.idi-quadro.idi-quadro-frase', grupoContar(num.valor, coisa.arte), linha), forma: 'texto' });
  const itens = ids.map((q) => {
    const b = botaoTexto(q[api.lang], 'idi-bloco');
    b.lang = api.lang;
    lay.ops.append(b);
    return { el: b, valor: q.id };
  });
  entrar(api, itens.map((i) => i.el));
  registrar({ ajustar: () => ajustarTextos(api, lay, ids.length, 0.42) });
  const frase = fraseVer(num, coisa, api.lang);
  api.repetir(() => api.falarLeleco(api.lang === 'es' ? 'Veo…' : 'I see…'));
  const pronto = api.escolha({
    itens, certo: num.id, palavra: num.id,
    aoAcertar: () => { preencher(lacunas[0], num[api.lang]); api.falarLeleco(frase); },
    aoErrar: (e, n) => { if (n >= 2) api.falarLeleco(palavraFalada(num, api.lang)); },
  });
  await api.instrucao(FI.completar);
  await pronto;
}

// ---------------- montar a frase com blocos (na ordem) ----------------

async function mecMontar(api, registrar) {
  let blocos, frase, figura;
  if (api.nivel.ver) {
    const num = api.pegarAlvo((q) => ehNumero(q) && q.valor >= 2);
    const coisa = PALAVRAS[api.rng.escolher(CONTAVEIS)];
    blocos = blocosVer(num, coisa, api.lang);
    frase = fraseVer(num, coisa, api.lang);
    figura = grupoContar(num.valor, coisa.arte);
    api.contarVista(num.id);
  } else {
    const p = api.pegarAlvo(podeGostar);
    blocos = blocosGostar(p, api.lang);
    frase = fraseGostar(p, api.lang);
    figura = el('div.idi-fig-gosto', el('span.idi-coracao', { html: CORACAO }), imagemPalavra(p, api.ctx.arte));
    api.contarVista(p.id);
  }
  const { linha, lacunas } = linhaFrase(blocos.map(() => ({ lacuna: true })).concat(['.']));
  linha.lang = api.lang;
  linha.classList.add('idi-frase-montar');
  const lay = montarLayout(api, { prompt: el('div.idi-quadro.idi-quadro-frase', figura, linha), forma: 'texto' });
  // embaralha até ficar fora de ordem
  let ordem = blocos.map((b, i) => i);
  for (let t = 0; t < 6 && ordem.every((v, i) => v === i); t++) ordem = api.rng.embaralhar(ordem);
  const els = ordem.map((i) => {
    const b = botaoTexto(blocos[i], 'idi-bloco');
    b.lang = api.lang;
    b.dataset.ordem = String(i);
    lay.ops.append(b);
    return b;
  });
  entrar(api, els);
  registrar({ ajustar: () => ajustarTextos(api, lay, els.length, 0.45) });
  api.repetir(() => api.falarLeleco(frase));

  let proximo = 0;
  let erros = 0;
  let pararDica = null;
  let travado = false;
  const marcar = () => { if (api.ctx.debug) els.forEach((b) => { if (Number(b.dataset.ordem) === proximo) b.dataset.certa = 'sim'; else delete b.dataset.certa; }); };
  marcar();
  api.raiz.dataset.estado = 'jogando';
  let resolver;
  const fim = new Promise((r) => { resolver = r; });
  els.forEach((b) => {
    b.classList.add('idi-alvo');
    aoTocar(b, async () => {
      if (travado || b.classList.contains('usado') || !api.vivo()) return;
      if (Number(b.dataset.ordem) === proximo) {
        pararDica?.(); pararDica = null;
        b.classList.add('usado');
        preencher(lacunas[proximo], blocos[proximo]);
        api.ctx.som.tocar('pop');
        proximo++;
        erros = 0;
        marcar();
        if (proximo >= blocos.length) {
          travado = true;
          api.raiz.dataset.estado = 'celebrando';
          linha.classList.add('completa');
          api.ctx.som.tocar('certo');
          api.ctx.fx.estrelas(linha, { quantidade: 8 });
          api.ctx.guia.comemorar();
          api.ponto();
          api.parar();
          api.falarLeleco(frase);
          await api.pausaAcerto(1800);
          resolver();
        }
      } else {
        erros++;
        api.erro();
        travado = true;
        api.ctx.fx.balancar(b);
        api.ctx.som.tocar('erro');
        api.parar();
        if (erros >= 2) {
          const certo = els.find((x) => Number(x.dataset.ordem) === proximo);
          pararDica?.();
          pararDica = api.ctx.fx.pulsar(certo);
          api.ctx.guia.dizer(FALAS.dica);
        } else {
          api.ctx.guia.dizer(umaDe(FALAS.quase, api.rng));
        }
        await api.aguardar(450);
        travado = false;
      }
    }, { som: null, imediato: true });
  });
  await api.instrucao(FI.montar);
  await fim;
}

// ---------------- mini-diálogo ----------------

async function mecDialogo(api, registrar) {
  const grupo = api.nivel.dialogos || 0;
  const lista = DIALOGOS.filter((d) => !grupo || d.grupo === grupo);
  api._dialogosUsados ??= [];
  let livres = lista.filter((d) => !api._dialogosUsados.includes(d.id));
  if (!livres.length) { api._dialogosUsados = []; livres = lista; }
  const d = api.rng.escolher(livres);
  api._dialogosUsados.push(d.id);
  const t = d[api.lang];
  const pergunta = el('div.idi-pergunta', { lang: api.lang }, t.p);
  const fig = el('div.idi-fig-dialogo', figuraCena(d.figura));
  const lay = montarLayout(api, { prompt: el('div.idi-quadro.idi-quadro-dialogo', fig, pergunta), forma: 'resposta', classe: 'idi-dialogo' });
  // a Ivy (dando oi) no canto do quadro: quem responde é ela
  const ivy = imagemPersonagem('ivyAceno', 'idi-ivy-responde');
  lay.prom.firstChild.append(ivy);
  const respostas = api.rng.embaralhar([{ texto: t.r, valor: 'certa' }, ...t.e.map((e, i) => ({ texto: e, valor: `errada${i}` }))]);
  const itens = respostas.map((r) => {
    const b = botaoTexto(r.texto, 'idi-resposta');
    b.lang = api.lang;
    lay.ops.append(b);
    return { el: b, valor: r.valor };
  });
  entrar(api, itens.map((i) => i.el));
  registrar({ ajustar: () => {
    ajustarTextos(api, lay, itens.length, 0.5, { coluna: true });
    ivy.classList.toggle('escondido', medir(lay.prom).H < 150);
  } });
  const perguntar = () => api.falarLeleco(t.p);
  api.repetir(perguntar);
  const pronto = api.escolha({
    itens, certo: 'certa',
    // a Ivy responde no idioma (a criança "fala" pela Ivy)
    aoAcertar: () => api.ctx.guia.dizer(t.r, { lang: api.lang, sempre: true }),
    aoErrar: (e, n) => { if (n < 2) perguntar(); },
  });
  await api.instrucao(FI.dialogo);
  if (!api.vivo()) return;
  perguntar();
  await pronto;
}

export const MECANICAS = {
  ouvir: mecOuvirOuPedir('ouvir'),
  pedir: mecOuvirOuPedir('pedir'),
  pedirCor: mecPedirCor,
  pedirNumero: mecPedirNumero,
  memoria: mecMemoria,
  lerFigura: mecLerFigura,
  lerPalavra: mecLerPalavra,
  completar: mecCompletar,
  contar: mecContar,
  montar: mecMontar,
  dialogo: mecDialogo,
};
