// Tela da pausa ativa ('pausa', registrada por src/core/descanso.js): depois do tempo de tela combinado
// pelos pais, ao terminar a rodada, a Ivy convida para 1 minutinho de movimento (2 ou 3 movimentos e
// uma respiração). "Depois" pula com um toque e segue para onde a criança ia (params.depois).

import { store } from '../../core/store.js';
import { el, botao } from '../../core/ui.js';
import { ir } from '../../core/navegacao.js';
import { criarGuia } from '../../core/guia.js';
import { som } from '../../core/som.js';
import { voz } from '../../core/voz.js';
import { fx } from '../../core/fx.js';
import { criarRng } from '../../core/rng.js';
import { carregarJogo } from '../registro.js';
import { criarSessao, montarPassos } from './sessao.js';
import { criarFigura } from './figura.js';
import { FALAS_MEXER as F } from './falas.js';

const PARAMS = new URLSearchParams(location.search);
const DEBUG = PARAMS.has('debug');
const RAPIDO = DEBUG && PARAMS.has('rapido');

export async function criarTelaPausa(params = {}) {
  await carregarJogo('mexer'); // garante o estilo.css do jogo
  const depois = params.depois?.nome ? params.depois : { nome: 'casa', params: {} };
  const faixa = store.faixa() ?? 0;
  const rng = criarRng(DEBUG && PARAMS.get('semente') || `${Date.now()}:pausa`);
  const ivy = criarGuia('ivy', { lado: 'esquerda', rosto: true });
  let sessao = null;
  let vivo = true;
  let saindo = false;

  function seguir() {
    if (!vivo || saindo) return;
    saindo = true;
    ir(depois.nome, depois.params || {});
  }

  // durante o minutinho: "Pular" no topo (no convite o "Depois" grande já está na tela)
  const pular = botao({ icone: 'proximo', texto: 'Pular', classe: 'branco mex-pausa-pular oculto', rotulo: 'Pular', aoTocar: () => pularPausa() });
  pular.dataset.acao = 'pular';
  const palco = el('div.mex-pausa-palco');
  const tela = el('div.mex-pausa',
    el('div.mex-pausa-topo', pular, el('div.mex-pausa-titulo'), el('div.mex-pausa-ivy', ivy.el)),
    palco,
  );

  function pularPausa() {
    if (saindo) return;
    voz.parar();
    ivy.dizer(F.pausaDepois);
    seguir();
  }

  // ---- convite ----
  const fig = criarFigura();
  fig.mostrar({ quem: 'ivy', poses: ['bracos_cima'], anim: 'esticar', emoji: '🙌' });
  const vamos = botao({ icone: 'ok', texto: 'Vamos!', classe: 'grama vamos', aoTocar: () => comecar() });
  vamos.dataset.acao = 'vamos';
  if (DEBUG) vamos.dataset.certa = 'sim';
  const depoisBtn = botao({ texto: 'Depois', classe: 'branco depois', aoTocar: () => pularPausa() });
  depoisBtn.dataset.acao = 'depois';
  const convite = el('div.mex-convite',
    el('div.mex-convite-fig', fig.el),
    el('div.mex-convite-lado',
      el('div.mex-convite-texto', F.pausaConvite),
      el('div.mex-convite-botoes', vamos, depoisBtn)),
  );
  palco.append(convite);
  ivy.instrucao(F.pausaConvite);

  function comecar() {
    if (sessao || saindo) return;
    voz.parar();
    pular.classList.remove('oculto');
    const raiz = el('div.mex-raiz.mex-raiz-pausa');
    convite.replaceWith(raiz);
    sessao = criarSessao({
      raiz,
      passos: montarPassos(null, faixa, rng, { pausa: true }),
      faixa, rng, som, fx,
      guia: ivy,
      voz: { parar: () => voz.parar() },
      debug: DEBUG,
      rapido: RAPIDO,
      pausa: true,
      aoFim: () => terminar(raiz),
    });
    sessao.iniciar();
  }

  function terminar(raiz) {
    if (!vivo) return;
    tela.dataset.fim = 'sim';
    const fim = criarFigura();
    fim.mostrar({ quem: 'amora', poses: ['pulando'], anim: 'pular', emoji: '🎉' });
    const voltar = botao({ icone: 'proximo', texto: 'Brincar', classe: 'grama vamos', rotulo: 'Voltar a brincar', aoTocar: () => seguir() });
    voltar.dataset.acao = 'continuar';
    if (DEBUG) voltar.dataset.certa = 'sim';
    const caixa = el('div.mex-convite',
      el('div.mex-convite-fig', fim.el),
      el('div.mex-convite-lado', el('div.mex-convite-texto', F.pausaFim), el('div.mex-convite-botoes', voltar)));
    sessao?.destruir();
    sessao = null;
    raiz.replaceWith(caixa);
    pular.classList.add('oculto');
    som.tocar('vitoria');
    fx.confete(window.innerWidth / 2, window.innerHeight / 3, { quantidade: 60 });
    ivy.comemorar();
    ivy.instrucao(F.pausaFim);
    ivy.dizer(F.pausaFim);
    fx.pulsar(voltar);
  }

  return {
    el: tela,
    aoMostrar() {
      som.tocar('brilho');
      setTimeout(() => { if (vivo && !sessao) ivy.dizer(F.pausaConvite); }, 350);
      fx.pulsar(vamos);
    },
    voltar() { if (tela.dataset.fim) seguir(); else pularPausa(); },
    destruir() {
      vivo = false;
      sessao?.destruir();
      ivy.destruir();
    },
  };
}
