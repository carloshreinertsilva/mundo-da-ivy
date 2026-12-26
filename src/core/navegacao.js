// Roteador simples de telas com transição suave.
// Cada tela é um módulo em src/telas/ que exporta default { criar(params) -> { el, destruir?(), aoMostrar?() } }.
//
//   registrarTelas({ casa: modulo, ... });
//   ir('trilha', { jogo: 'numeros' });
//   telaAtual() -> { nome, params }
//   voltarTela() -> botão voltar do Android: a tela trata (inst.voltar) ou volta para a casa; na casa não faz nada

import { voz } from './voz.js';
import { fx } from './fx.js';

const telas = {};
let atual = null; // { nome, params, inst }
const ouvintes = new Set();
let indo = Promise.resolve();

export function registrarTelas(mapa) { Object.assign(telas, mapa); }
export function telaAtual() { return atual ? { nome: atual.nome, params: atual.params } : null; }
export function aoTrocarTela(fn) { ouvintes.add(fn); return () => ouvintes.delete(fn); }

// para onde o voltar do Android leva quando a tela não tem inst.voltar()
const VOLTA_PARA = { trilha: 'casa', album: 'casa', jardim: 'casa', galeria: 'casa', pais: 'casa', recompensa: 'casa' };

/** voltar físico (Android): devolve true se fez algo. Casa, abertura, boas-vindas e boa-noite ficam onde estão. */
export function voltarTela() {
  if (!atual) return false;
  if (typeof atual.inst.voltar === 'function') { atual.inst.voltar(); return true; }
  const destino = VOLTA_PARA[atual.nome];
  if (destino) { ir(destino); return true; }
  return false;
}

// interceptador opcional (ex.: descanso decide mostrar boa-noite antes de voltar para a casa)
let interceptar = null;
export function definirInterceptador(fn) { interceptar = fn; }

let vez = 0;            // número do último pedido: ele manda; um pedido velho que ainda carrega é abandonado
let cederVez = null;    // avisa quem está esperando uma tela carregar que chegou outro pedido
const ABANDONADA = {};
let ultimoPedido = null; // toque repetido no mesmo botão enquanto a tela abre não abre a tela duas vezes
export function ir(nome, params = {}) {
  const pedido = nome + JSON.stringify(params);
  if (pedido === ultimoPedido) return indo;
  ultimoPedido = pedido;
  const minha = ++vez;
  cederVez?.();
  indo = indo.then(() => (minha === vez ? trocarAgora(nome, params, minha) : null)).catch((e) => console.error('[navegacao]', e))
    .then(() => { if (ultimoPedido === pedido) ultimoPedido = null; });
  return indo;
}

/** tela que demora a carregar (internet lenta): as bolinhas mostram que o toque valeu */
function avisarEspera() {
  let b = null;
  const t = setTimeout(() => {
    b = document.createElement('div');
    b.className = 'abrindo-tela carregando-bolinhas';
    b.innerHTML = '<span></span><span></span><span></span>';
    document.getElementById('app').append(b);
  }, 250);
  return () => { clearTimeout(t); b?.remove(); };
}

/** cria a tela; se chegar outro pedido antes de ela ficar pronta, desiste dela e devolve ABANDONADA */
async function criarTela(mod, params, minha) {
  const criando = (async () => mod.criar(params))();
  const fimEspera = avisarEspera();
  try {
    const inst = await Promise.race([criando, new Promise((r) => { cederVez = () => r(ABANDONADA); })]);
    if (inst !== ABANDONADA && minha === vez) return inst;
    criando.then((i) => i.destruir?.()).catch(() => {});
    return ABANDONADA;
  } finally { cederVez = null; fimEspera(); }
}

async function trocarAgora(nome, params, minha) {
  if (interceptar) {
    const desvio = interceptar(nome, params);
    if (desvio) { nome = desvio.nome; params = desvio.params || {}; }
  }
  const mod = telas[nome];
  if (!mod) { console.error('[navegacao] tela desconhecida:', nome); return; }
  voz.parar();
  fx.pararTudo();
  // fecha janelas abertas e balões
  document.querySelectorAll('#camadas > *').forEach((c) => c.remove());

  const raiz = document.getElementById('telas');
  const antiga = atual;
  let inst;
  try {
    inst = await criarTela(mod, params, minha);
    if (inst === ABANDONADA) return;
  } catch (e) {
    console.warn('[navegacao] não consegui abrir', nome, '-', e?.message || e);
    if (nome !== 'casa') return trocarAgora('casa', {}, minha);
    return;
  }
  inst.el.classList.add('tela', 'tela-' + nome, 'entrando');
  inst.el.dataset.tela = nome;
  inst.el._desde = performance.now();
  raiz.append(inst.el);
  atual = { nome, params, inst };
  setTimeout(() => inst.el.classList.remove('entrando'), 260);

  if (antiga) {
    antiga.inst.el.classList.add('saindo');
    try { antiga.inst.destruir?.(); } catch (e) { console.error('[navegacao] destruir', antiga.nome, e); }
    setTimeout(() => antiga.inst.el.remove(), 170);
  }
  try { inst.aoMostrar?.(); } catch (e) { console.error('[navegacao] aoMostrar', nome, e); }
  for (const o of [...ouvintes]) { try { o(nome, params); } catch {} }
}
