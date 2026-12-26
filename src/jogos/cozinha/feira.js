// Atividade "Feira": a Ivy pede frutas e legumes e a criança põe na cestinha da Amora.
//   contar — "Põe três bananas na cestinha!": toca nas bananas da banca; a Ivy conta em voz alta.
//   dois   — dois pedidos juntos ("Põe duas maçãs na cestinha!" + "E três bananas!").
//   falta  — 7–8: "A receita pede cinco morangos." + "Na cestinha já tem dois." + "Quantos faltam?" (números).
//   soma   — 7–8: "A Ivy pegou três laranjas." + "A Amora trouxe mais duas na cestinha." + "Quantas são ao todo?"
//   lista  — 7–8: a lista da receita (fruta × quantidade) e a cestinha com uma parte; põe o que falta.
// A Amora carrega a cestinha (não come as frutas: "a Amora tem a comidinha dela: ração de cachorro!").
// No fim da rodada ela ganha um petisco de cachorro.

import { el, aoTocar } from '../../core/ui.js';
import { umaDe, FALAS } from '../../dados/falas.js';
import { som } from '../../core/som.js';
import { FEIRA, FEIRA_FACIL } from './dados.js';
import {
  FALAS_COZINHA as F, pedeFeira, eMais, conta, esseFruta, procura, jaTodas, receitaPede, jaTem, ivyPegou, amoraTrouxe,
} from './falas.js';
import { cartao, figura, personagem, voar, ajustarGrade, deitado } from './comum.js';

export function criarFeira(api) {
  const { nivel, faixa, rng, raiz, temporarios } = api;
  const est = api.estado.feira ||= { ultimas: [], falouIntro: false };

  const pedidoEl = el('div.coz-pedido');
  const cestaItens = el('div.coz-cesta-itens');
  const cesta = el('div.coz-cesta', el('div.coz-cesta-fundo', figura('cesta')), cestaItens);
  const amora = personagem('amora_feira', 'coz-amora');
  aoTocar(amora, () => { som.tocar('latido'); api.ctx.fx.pular(amora); api.falar(F.amoraComidinha, { instrucao: false }); }, { som: null });
  const cenaEl = el('div.coz-cena.coz-cena-feira', pedidoEl, el('div.coz-cesta-area', amora, cesta));
  const banca = el('div.coz-banca');
  const numeros = el('div.coz-numeros');
  const lado = el('div.coz-lado', banca, numeros);
  const layout = el('div.coz-layout', cenaEl, lado);
  raiz.append(layout);

  let s = null; // { modo, linhas: [{ fruta, quer, tem, pontos[], linhaEl }], unidades, feitas, resposta }

  const pool = () => Object.keys(FEIRA).filter((f) => !nivel.faceis || FEIRA_FACIL.includes(f));
  function escolherFrutas(k) {
    const l = pool();
    const frescas = l.filter((f) => !est.ultimas.includes(f));
    const r = rng.amostra(frescas.length >= k ? frescas : l, k);
    est.ultimas = [...r, ...est.ultimas].slice(0, 3);
    return r;
  }
  const fem = (f) => FEIRA[f].fem;

  // ---------------- montagem ----------------
  function linhaPedido(fruta, quer, tem = 0, { numeral = faixa >= 1, rosto } = {}) {
    const pontos = Array.from({ length: quer }, (_, i) => {
      const p = el('div.coz-ponto');
      if (i < tem) { p.classList.add('cheio'); p.append(figura(fruta)); }
      return p;
    });
    const linha = el('div.coz-linha', { dados: { fruta } },
      rosto ? el('img.coz-rosto', { src: rosto, alt: '' }) : null,
      el('div.coz-linha-fig', figura(fruta)),
      numeral ? el('div.coz-numeral', String(quer)) : null,
      el('div.coz-pontos', { classe: quer > 5 ? 'duas' : '' }, ...pontos),
    );
    pedidoEl.append(linha);
    return { fruta, quer, tem, pontos, linhaEl: linha };
  }

  function porNaCesta(fruta, n) {
    for (let i = 0; i < n; i++) cestaItens.append(figura(fruta, 'coz-na-cesta'));
  }

  function bancaDe(itens) {
    banca.hidden = false; numeros.hidden = true;
    banca.replaceChildren();
    for (const nome of itens) {
      const c = cartao(nome, 'coz-fruta');
      aoTocar(c, () => tocarFruta(c), { som: null, imediato: true });
      banca.append(c);
    }
    ajustar();
    [...banca.children].forEach((c, i) => api.ctx.fx.entrar(c, i * 35));
  }

  function numerosDe(certo) {
    banca.hidden = true; numeros.hidden = false;
    numeros.replaceChildren();
    const ops = new Set([certo]);
    const max = Math.max(certo + 2, 4);
    while (ops.size < 3) {
      const d = rng.escolher([-2, -1, 1, 2]);
      const v = certo + d;
      if (v >= 1 && v <= Math.max(max, 10)) ops.add(v);
    }
    for (const v of rng.embaralhar([...ops])) {
      const b = el('button.opcao.opcao-numero.coz-num', { type: 'button', 'aria-label': String(v), dados: { valor: String(v) } }, el('span.opcao-valor', String(v)));
      aoTocar(b, () => tocarNumero(b), { som: null, imediato: true });
      numeros.append(b);
    }
    ajustar();
    [...numeros.children].forEach((c, i) => api.ctx.fx.entrar(c, i * 60));
  }

  // ---------------- cenas ----------------
  function cena() {
    pedidoEl.replaceChildren();
    cestaItens.replaceChildren();
    let modo = nivel.modo || 'contar';
    if (modo === 'misto') modo = rng.escolher(['falta', 'soma', 'lista']);
    if (modo === 'dois' && api.restante() < 2) modo = 'contar';
    if (modo === 'lista' && api.restante() < 2) modo = 'falta';
    const partes = [];
    if (!est.falouIntro) { partes.push(F.feiraIntro); est.falouIntro = true; }

    if (modo === 'contar' || modo === 'dois') {
      const k = modo === 'dois' ? 2 : 1;
      const frutas = escolherFrutas(Math.max(k, Math.min(nivel.frutas || 1, 3)));
      const pedidas = frutas.slice(0, k);
      const linhas = pedidas.map((f) => linhaPedido(f, rng.int(nivel.max >= 3 ? 2 : 1, nivel.max || 3)));
      s = { modo, linhas, unidades: linhas.length, feitas: 0 };
      // banca: o pedido + 1 ou 2 a mais de cada fruta pedida + as outras frutas
      const itens = [];
      linhas.forEach((l) => { for (let i = 0; i < l.quer + rng.int(1, 2); i++) itens.push(l.fruta); });
      frutas.slice(k).forEach((f) => { for (let i = 0; i < rng.int(1, 2); i++) itens.push(f); });
      bancaDe(rng.embaralhar(itens).slice(0, 10));
      garantirPedido();
      partes.push(pedeFeira(linhas[0].quer, linhas[0].fruta));
      if (linhas[1]) partes.push(eMais(linhas[1].quer, linhas[1].fruta));
      api.falar(partes, { figura: linhas[0].fruta, instrucao: pedeFeira(linhas[0].quer, linhas[0].fruta) });
    } else if (modo === 'lista') {
      const frutas = escolherFrutas(Math.min(nivel.frutas || 3, api.restante(), 3));
      const linhas = frutas.map((f) => {
        const quer = rng.int(2, nivel.max || 5);
        return linhaPedido(f, quer, rng.int(Math.max(0, quer - 3), quer - 1), { numeral: true }); // faltam 1 a 3
      });
      linhas.forEach((l) => porNaCesta(l.fruta, l.tem));
      pedidoEl.prepend(el('div.coz-lista-titulo', figura('tigela'), el('span', 'Lista da receita')));
      s = { modo, linhas, unidades: linhas.length, feitas: 0 };
      // o que falta (sempre inteiro) + um a mais de cada e uma fruta que não está na lista, até 12 cartões
      const itens = [];
      linhas.forEach((l) => { for (let i = 0; i < l.quer - l.tem; i++) itens.push(l.fruta); });
      const outra = rng.escolher(Object.keys(FEIRA).filter((f) => !frutas.includes(f)));
      for (const extra of [...rng.embaralhar(frutas.slice()), outra, outra]) if (itens.length < 12) itens.push(extra);
      bancaDe(rng.embaralhar(itens));
      partes.push(F.listaIntro);
      api.falar(partes, { instrucao: F.listaIntro });
    } else if (modo === 'falta') {
      const [fruta] = escolherFrutas(1);
      const quer = rng.int(3, nivel.max || 8);
      const tem = rng.int(1, quer - 1);
      pedidoEl.append(el('div.coz-lista-titulo', figura('tigela'), el('span', 'Receita')));
      const linha = linhaPedido(fruta, quer, tem, { numeral: true });
      porNaCesta(fruta, tem);
      s = { modo, linhas: [linha], unidades: 1, feitas: 0, resposta: quer - tem };
      numerosDe(quer - tem);
      partes.push(receitaPede(quer, fruta), jaTem(tem, fem(fruta)), fem(fruta) ? F.quantosFaltamF : F.quantosFaltamM);
      api.falar(partes, { figura: fruta });
    } else { // soma
      const [fruta] = escolherFrutas(1);
      const max = nivel.max || 8;
      const a = rng.int(1, max - 1);
      const b = rng.int(1, Math.min(5, max - a));
      const la = linhaPedido(fruta, a, a, { numeral: false, rosto: 'assets/chars/ivy_rosto.webp' });
      const lb = linhaPedido(fruta, b, b, { numeral: false, rosto: 'assets/chars/amora_rosto.webp' });
      s = { modo, linhas: [la, lb], unidades: 1, feitas: 0, resposta: a + b, fruta };
      numerosDe(a + b);
      partes.push(ivyPegou(a, fruta), amoraTrouxe(b, fem(fruta)), fem(fruta) ? F.quantosTodoF : F.quantosTodoM);
      api.falar(partes, { figura: fruta });
    }
    marcar();
  }

  /** a banca cortada em 10 itens ainda tem o suficiente de cada fruta pedida */
  function garantirPedido() {
    for (const l of s.linhas) {
      const tem = [...banca.children].filter((c) => c.dataset.nome === l.fruta).length;
      for (let i = tem; i < l.quer; i++) {
        const c = cartao(l.fruta, 'coz-fruta');
        aoTocar(c, () => tocarFruta(c), { som: null, imediato: true });
        banca.append(c);
      }
    }
    ajustar();
  }

  // ---------------- toques ----------------
  const aberta = (l) => l.tem < l.quer;
  function alvoCerto() {
    if (!s) return null;
    if (s.resposta != null) return numeros.querySelector(`[data-valor="${s.resposta}"]`);
    const l = s.linhas.find(aberta);
    return l ? [...banca.children].find((c) => c.dataset.nome === l.fruta && !c.classList.contains('usada') && !c.classList.contains('errada')) : null;
  }
  function marcar() {
    const abertas = new Set((s?.linhas || []).filter(aberta).map((l) => l.fruta));
    api.marcar(alvoCerto(), s?.resposta != null ? [] : [...banca.children].filter((c) => abertas.has(c.dataset.nome) && !c.classList.contains('usada')));
  }

  async function tocarFruta(c) {
    if (!api.livre() || !s || c.classList.contains('usada') || c.classList.contains('errada') || s.resposta != null) return;
    const fruta = c.dataset.nome;
    const l = s.linhas.find((x) => x.fruta === fruta);
    const proximaAberta = s.linhas.find(aberta);
    if (!l || !aberta(l)) {
      const fala = l ? [jaTodas(fruta), proximaAberta ? procura(proximaAberta.fruta) : null] : [esseFruta(fruta), proximaAberta ? procura(proximaAberta.fruta) : null];
      api.errou(c, fala.filter(Boolean), { apagar: !l });
      return;
    }
    l.tem++;
    const ponto = l.pontos[l.tem - 1];
    c.classList.add('usada');
    delete c.dataset.certa;
    const destino = figura(fruta, 'coz-na-cesta');
    destino.style.visibility = 'hidden';
    cestaItens.append(destino);
    const completou = !aberta(l);
    if (completou) {
      s.feitas++;
      const fim = s.feitas >= s.unidades;
      const fala = [conta(l.tem, fem(fruta)), fim ? (s.linhas.length > 1 ? jaTodas(fruta) : umaDe(F.cestinhaCheia, rng)) : jaTodas(fruta)];
      api.acertou(c, { fala, fim });
    } else {
      som.tocar('pop');
      api.falar(conta(l.tem, fem(fruta)), { instrucao: false });
    }
    ponto.classList.add('cheio');
    ponto.append(figura(fruta));
    api.ctx.fx.pular(ponto);
    marcar();
    await voar(c, destino, temporarios, { dur: 460 });
    if (!api.vivo()) return;
    destino.style.visibility = '';
    if (api.livre()) { c.remove(); ajustar(); }
  }

  async function tocarNumero(b) {
    if (!api.livre() || !s || b.classList.contains('errada')) return;
    const v = Number(b.dataset.valor);
    if (v !== s.resposta) { api.errou(b, [F.contaDeNovo]); return; }
    b.classList.add('certa');
    api.acertou(b, { fala: [umaDe(FALAS.acertos, rng)], fim: true });
    // as frutas que faltavam (ou as duas mãos cheias) vão para a cestinha
    if (s.modo === 'falta') {
      const l = s.linhas[0];
      for (let i = l.tem; i < l.quer; i++) {
        const p = l.pontos[i];
        p.classList.add('cheio'); p.append(figura(l.fruta));
        api.ctx.fx.pular(p);
      }
      porNaCesta(l.fruta, l.quer - l.tem);
    } else {
      porNaCesta(s.fruta, s.resposta);
    }
  }

  function ajustar() {
    const r = raiz.getBoundingClientRect();
    if (!r.width) return;
    const larg = deitado(raiz);
    layout.classList.toggle('deitado', larg);
    // pouca altura com 2 ou mais linhas no pedido: linhas mais baixas para sobrar lugar para a cestinha
    cenaEl.classList.toggle('compacta', r.height < 330 && pedidoEl.querySelectorAll('.coz-linha').length >= 2);
    const alvo = banca.hidden ? numeros : banca;
    const n = alvo.childElementCount || 1;
    const W = larg ? r.width * 0.52 : r.width - 8;
    const H = larg ? r.height - 8 : Math.min(r.height * 0.44, 360);
    ajustarGrade(alvo, n, W, H, { max: banca.hidden ? 120 : 110, gap: 10 });
  }

  return {
    cena,
    ajustar,
    alvoCerto,
    continua: () => true,
    async encerrar() {
      // um petisco de cachorro para a Amora (comida de gente não é para cachorro)
      const osso = figura('osso', 'coz-osso');
      const de = cenaEl.getBoundingClientRect();
      const origem = el('div.coz-origem');
      Object.assign(origem.style, { position: 'fixed', left: `${de.left + de.width / 2 - 40}px`, top: `${de.top + 10}px`, width: '80px', height: '80px' });
      origem.append(osso);
      document.body.append(origem);
      temporarios.add(origem);
      api.falar(F.amoraPetisco, { instrucao: false });
      await voar(origem, amora, temporarios, { dur: 700, figuraNome: 'osso', escalaFinal: 0.6 });
      origem.remove(); temporarios.delete(origem);
      if (!api.vivo()) return;
      som.tocar('latido');
      api.ctx.fx.pular(amora);
      amora.append(figura('osso', 'coz-osso-amora'));
      await api.aguardar(1400);
    },
    destruir() { s = null; },
  };
}
