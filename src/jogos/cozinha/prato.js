// Atividade "Prato colorido" (comer o arco-íris).
//   livre — 3–4 anos: toca numa comida e ela vai para o prato; a Ivy diz a cor ("Vermelho! O morango.").
//   cor   — 3–4 anos: "Põe uma comida vermelha no prato!" com 2 a 4 opções; o prato vai enchendo de cores.
//   meta  — 5–8 anos: o prato tem lugares coloridos ("uma coisa vermelha, uma amarela e uma verde"), o arco-íris
//           (5 cores) ou o almoço (arroz, feijão, uma coisa verde e uma laranja). Doces de festa podem aparecer na
//           bancada: tocar neles não é erro — a Ivy explica que doce é "de vez em quando".

import { el, aoTocar } from '../../core/ui.js';
import { FALAS, umaDe } from '../../dados/falas.js';
import { CORES, POR_COR, COR_DE, FESTA, ARCO_IRIS } from './dados.js';
import { FALAS_COZINHA as F, pedeCor, comentaCor, pedeMeta, esseE, falta, jaTemCor, festa } from './falas.js';
import { cartao, figura, personagem, svgCor, voar, ajustarGrade, deitado } from './comum.js';

const ALMOCO = ['branco', 'marrom', 'verde', 'laranja'];

/** tamanhos dos pratos do nível (meta): números, 'arco' = 5, 'almoco' = 4 */
const tamanhoPrato = (p) => (p === 'arco' ? 5 : p === 'almoco' ? 4 : p);

export function criarPrato(api) {
  const { nivel, faixa, rng, raiz, temporarios } = api;
  const modo = nivel.modo === 'meta' || nivel.modo === 'livre' || nivel.modo === 'cor' ? nivel.modo : 'cor';
  const est = api.estado.prato ||= { pratoIdx: 0, coresUsadas: [], falouFesta: false };

  const metasEl = el('div.coz-metas');
  const pratoEl = el('div.coz-prato', el('div.coz-prato-fundo'));
  const itensEl = el('div.coz-prato-itens');
  pratoEl.append(itensEl);
  const cenaEl = el('div.coz-cena.coz-cena-prato', metasEl, pratoEl);
  const bancada = el('div.coz-bancada');
  const layout = el('div.coz-layout', cenaEl, el('div.coz-lado', bancada));
  raiz.append(layout);

  let s = null;           // cena atual: { metas, lugares[], unidades, feitas, alvo (cor) }
  let ivyPrato = null;

  function cardsDe(nomes) {
    bancada.replaceChildren();
    for (const nome of nomes) {
      const c = cartao(nome, FESTA.includes(nome) ? 'coz-festa' : '');
      aoTocar(c, () => tocar(c), { som: null, imediato: true });
      bancada.append(c);
    }
    ajustar();
    bancada.querySelectorAll('.coz-cartao').forEach((c, i) => api.ctx.fx.entrar(c, i * 45));
  }

  const sortear = (cor, evitar = []) => {
    const l = POR_COR[cor].filter((n) => !evitar.includes(n));
    return rng.escolher(l.length ? l : POR_COR[cor]);
  };

  // ---------------- lugares no prato ----------------
  /** posições (fração do prato) para `cap` itens em volta do centro */
  function posicoes(cap) {
    if (cap <= 1) return [[0.5, 0.5]];
    const r = cap <= 3 ? 0.22 : 0.27;
    return Array.from({ length: cap }, (_, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / cap;
      return [0.5 + r * Math.cos(a), 0.5 + r * Math.sin(a)];
    });
  }
  function montarLugares(cap) {
    itensEl.replaceChildren();
    itensEl.style.setProperty('--tam-item', cap <= 2 ? '40%' : cap <= 4 ? '34%' : '30%');
    return posicoes(cap).map(([x, y]) => {
      const l = el('div.coz-lugar');
      l.style.left = `${x * 100}%`; l.style.top = `${y * 100}%`;
      itensEl.append(l);
      return l;
    });
  }

  function montarMetas(metas) {
    metasEl.replaceChildren();
    metasEl.hidden = !metas.length;
    return metas.map((m) => {
      const chip = el('div.coz-meta', { dados: { meta: m } });
      chip.style.setProperty('--cor-meta', CORES[m].hex);
      if (m === 'branco' || m === 'marrom') chip.append(figura(m === 'branco' ? 'arroz' : 'feijao', 'coz-meta-fig'));
      if (nivel.nomes || faixa >= 2) chip.append(el('span.coz-meta-nome', m === 'branco' ? 'arroz' : m === 'marrom' ? 'feijão' : CORES[m].nome));
      metasEl.append(chip);
      return chip;
    });
  }

  // ---------------- cenas ----------------
  function cena() {
    if (modo === 'meta') return cenaMeta();
    // livre e cor: um prato que enche ao longo de várias unidades (misturado: uma unidade por cena)
    const unidades = api.misturado ? 1 : api.restante();
    const ordem = rng.embaralhar(ARCO_IRIS.slice());
    s = { modo, unidades, feitas: 0, ordem, lugares: montarLugares(Math.min(unidades, 5)) };
    montarMetas([]);
    if (modo === 'livre') api.falar(F.pratoLivre);
    proximaUnidade(true);
  }

  function proximaUnidade(primeira = false) {
    if (s.modo === 'livre') {
      // cores que ainda não estão no prato primeiro, todas diferentes
      const usadas = new Set(s.lugares.filter((l) => l.dataset.cor).map((l) => l.dataset.cor));
      const cores = [...rng.embaralhar(ARCO_IRIS.filter((c) => !usadas.has(c))), ...rng.embaralhar(ARCO_IRIS.filter((c) => usadas.has(c)))].slice(0, nivel.opcoes || 4);
      cardsDe(rng.embaralhar(cores.map((c) => sortear(c))));
      marcar();
      return;
    }
    // cor: um alvo por vez
    const alvo = s.ordem[s.feitas % s.ordem.length];
    s.alvo = alvo;
    const outras = rng.amostra(ARCO_IRIS.filter((c) => c !== alvo), Math.max(1, (nivel.opcoes || 3) - 1));
    cardsDe(rng.embaralhar([sortear(alvo), ...outras.map((c) => sortear(c))]));
    const chips = montarMetas([alvo]);
    chips[0].classList.add('pulsa');
    (primeira ? api.falar : api.falarDepois)(pedeCor(alvo), { figura: svgCor(alvo) });
    marcar();
    void primeira;
  }

  function cenaMeta() {
    const lista = nivel.pratos || [3];
    let p = lista[est.pratoIdx % lista.length];
    est.pratoIdx++;
    let metas;
    if (p === 'almoco') metas = ALMOCO.slice();
    else if (p === 'arco') metas = ARCO_IRIS.slice();
    else if (nivel.metasFixas && nivel.metasFixas.length === p) metas = nivel.metasFixas.slice();
    else {
      // cores ainda não pedidas nesta rodada primeiro
      const frescas = ARCO_IRIS.filter((c) => !est.coresUsadas.includes(c));
      metas = rng.amostra(frescas.length >= p ? frescas : ARCO_IRIS, p);
      if (frescas.length < p) est.coresUsadas = [];
      metas.sort((a, b) => ARCO_IRIS.indexOf(a) - ARCO_IRIS.indexOf(b));
    }
    // não passa do total da rodada
    const cabe = api.restante();
    if (metas.length > cabe) { metas = metas.slice(0, cabe); p = metas.length; }
    est.coresUsadas.push(...metas);
    s = { modo: 'meta', metas, feitas: 0, unidades: metas.length, cheios: new Set(), lugares: montarLugares(metas.length) };
    s.chips = montarMetas(metas);
    s.lugares.forEach((l, i) => { l.dataset.meta = metas[i]; l.style.setProperty('--cor-meta', CORES[metas[i]].hex); });
    // bancada: uma comida certa para cada lugar, outras cores (se houver) e doces de festa
    const certas = metas.map((m) => (m === 'branco' ? 'arroz' : m === 'marrom' ? 'feijao' : sortear(m)));
    const foraDaMeta = ARCO_IRIS.filter((c) => !metas.includes(c));
    const nOutras = Math.max(0, Math.min(foraDaMeta.length, (nivel.opcoes || 6) - certas.length));
    const outras = rng.amostra(foraDaMeta, nOutras).map((c) => sortear(c, certas));
    const doces = rng.amostra(FESTA, nivel.festa || 0);
    cardsDe(rng.embaralhar([...certas, ...outras, ...doces]));
    const pedido = p === 'almoco' || (metas.length === 4 && metas.includes('branco')) ? F.almoco
      : metas.length === 5 ? F.arcoIris : pedeMeta(metas);
    const partes = [];
    if (doces.length && faixa >= 2 && !est.falouFesta) { partes.push(F.festaIntro); est.falouFesta = true; }
    partes.push(pedido);
    api.falar(partes, { instrucao: pedido });
    marcar();
  }

  // ---------------- toques ----------------
  const corDoCartao = (c) => COR_DE[c.dataset.nome];
  const metaDe = (cor) => s.metas.find((m) => m === cor && !s.cheios.has(m));

  function certoAgora(c) {
    if (c.classList.contains('usada') || c.classList.contains('errada') || c.classList.contains('coz-festa')) return false;
    const cor = corDoCartao(c);
    if (s.modo === 'livre') return !!cor;
    if (s.modo === 'cor') return cor === s.alvo;
    return !!metaDe(cor);
  }
  function alvoCerto() { return [...bancada.children].find(certoAgora) || null; }
  function marcar() { api.marcar(alvoCerto(), [...bancada.children].filter(certoAgora)); }

  async function tocar(c) {
    if (!api.livre() || !s || c.classList.contains('usada') || c.dataset.ocupado) return;
    const nome = c.dataset.nome;
    if (FESTA.includes(nome)) { api.neutro(c, [festa(nome), F.festaDepois]); return; }
    if (c.classList.contains('errada')) return;
    const cor = corDoCartao(c);
    if (!certoAgora(c)) {
      let fala;
      if (s.modo === 'cor') fala = [esseE(nome), falta(s.alvo)];
      else if (s.metas.includes(cor)) fala = [jaTemCor(cor), F.outraCor];
      else {
        const faltam = s.metas.filter((m) => !s.cheios.has(m));
        fala = [esseE(nome), faltam.length === 1 ? falta(faltam[0]) : F.outraCor];
      }
      api.errou(c, fala);
      return;
    }
    // vai para o prato
    c.dataset.ocupado = '1';
    let lugar;
    let chip = null;
    if (s.modo === 'meta') {
      const m = metaDe(cor);
      s.cheios.add(m);
      const i = s.metas.indexOf(m);
      lugar = s.lugares[i];
      chip = s.chips[i];
    } else {
      lugar = s.lugares[s.feitas % s.lugares.length];
      lugar.replaceChildren();
    }
    lugar.dataset.cor = cor;
    s.feitas++;
    const fim = s.feitas >= s.unidades;
    const fala = fim && s.modo === 'meta' ? [comentaCor(nome), umaDe(F.pratoPronto, rng)] : comentaCor(nome);
    c.classList.add('usada');
    delete c.dataset.certa;
    api.acertou(c, { fala, fim });
    if (chip) chip.classList.add('cheio');
    s.chips?.forEach((x) => x.classList.remove('pulsa'));
    await voar(c, lugar, temporarios, { dur: 480 });
    if (!api.vivo()) return;
    const noPrato = figura(nome, 'coz-no-prato');
    lugar.append(noPrato);
    lugar.classList.add('cheio');
    api.ctx.fx.pular(noPrato);
    // o cartão usado sai da bancada (os outros se ajeitam)
    if (s?.modo === 'meta' && !fim) { c.remove(); ajustar(); }
    if (!fim) {
      if (s.modo === 'meta') marcar(); else proximaUnidade();
    }
  }

  function ajustar() {
    const r = raiz.getBoundingClientRect();
    if (!r.width) return;
    const n = bancada.childElementCount || 1;
    const larg = deitado(raiz);
    layout.classList.toggle('deitado', larg);
    // bancada: metade do lado comprido; o prato fica com o resto
    const W = larg ? r.width * 0.5 : r.width - 8;
    const H = larg ? r.height - 8 : Math.min(r.height * 0.46, 380);
    const g = ajustarGrade(bancada, n, W, H, { max: larg ? 130 : 120, gap: larg ? 10 : 12 });
    void g;
  }

  return {
    cena,
    ajustar,
    alvoCerto,
    /** no modo livre/cor (rodada só de prato) o mesmo prato continua de uma cena para a outra */
    continua: () => false,
    async encerrar() {
      if (modo === 'meta') return;
      // prato cheio: a Ivy aparece segurando um prato colorido
      ivyPrato = personagem('ivy_prato', 'coz-ivy-prato');
      cenaEl.append(ivyPrato);
      api.ctx.fx.entrar(ivyPrato, 0);
      await api.falar(umaDe(F.pratoPronto, api.rng), { instrucao: false });
      await api.aguardar(600);
    },
    destruir() { s = null; },
  };
}

criarPrato.totalDoNivel = (nivel) => {
  if (nivel.modo !== 'meta') return null;
  return (nivel.pratos || [3]).reduce((a, p) => a + tamanhoPrato(p), 0);
};

void FALAS;
