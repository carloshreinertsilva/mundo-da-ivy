// Mexe-Mexe com a Amora: movimento, alongamentos e exercícios (3–8 anos).
// A Ivy e a Amora mostram o movimento e a criança imita; o botão "Consegui!" é autodeclaração
// (sem câmera, sem sensores). Atividades: alongamentos de bichinho, "A Amora mandou" (com pegadinhas a
// partir de 5–6 anos), dança da estátua e sequências (5–8). Toda sessão começa com o aviso de
// segurança ("Afasta das coisas ao redor") e termina com a respiração para acalmar.
// A pausa ativa (convite para se mexer depois de um tempo de tela) usa o mesmo motor: ver pausa.js e
// src/core/descanso.js.
//
// Depuração: ?debug marca o botão certo com data-certa="sim"; ?debug&rapido acelera tudo (e2e).

import { niveisDaFaixa } from './niveis.js';
import { criarSessao, montarPassos } from './sessao.js';
import { el } from '../../core/ui.js';
import { FALAS_MEXER } from './falas.js';

const RAPIDO = new URLSearchParams(location.search).has('rapido');

export default {
  falas: FALAS_MEXER, // frases fixas: baixadas ao abrir, para soarem na hora (voz.adiantar)
  id: 'mexer',
  nome: 'Mexe-Mexe',
  cor: '#FF8C5A',
  icone: 'assets/chars/ilhas/mexer.webp', // sem o arquivo, a casa usa o ícone embutido
  tipo: 'rodada',
  estilo: new URL('./estilo.css', import.meta.url).href,

  niveis(faixa) { return niveisDaFaixa(faixa); },

  criar(ctx) {
    const raiz = el('div.mex-raiz');
    ctx.palco.append(raiz);
    const passos = montarPassos(ctx.nivel, ctx.faixa, ctx.rng);
    const sessao = criarSessao({
      raiz,
      passos,
      faixa: ctx.faixa,
      rng: ctx.rng,
      som: ctx.som,
      fx: ctx.fx,
      guia: ctx.guia,
      voz: ctx.voz,
      debug: ctx.debug,
      rapido: ctx.debug && RAPIDO,
      progresso: ctx.progresso,
      musicaDeFundo: ctx.musicaDeFundo,
      // movimento é autodeclarado: sempre 3 estrelas
      aoFim: () => ctx.concluir({ estrelas: 3 }),
    });
    sessao.iniciar();
    return { destruir() { sessao.destruir(); } };
  },
};
