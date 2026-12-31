// Descanso: cronômetro de uso do dia e tela de boa-noite (PLANO §3).
// Conta só com o app visível e fora da área dos pais. Ao estourar o limite, a próxima navegação
// (casa, trilha, rodada...) vira a tela de boa-noite; uma rodada em andamento termina em paz.
// Só um adulto (portão) estende o tempo.
//
//   iniciarDescanso()   -> liga o cronômetro (main.js)
//   segundosHoje(), limiteSegundos(), limiteAtingido()
//   telaBoaNoite        -> módulo de tela registrado como 'boanoite'
//   jaAmanheceu()       -> a boa-noite aberta é de ontem e já passou das 5h (main.js volta para a casa)
//
// Pausa ativa ("Pausa para se mexer", opção dos pais; padrão: ligada, a cada 15 min de tela):
// conta o tempo de tela desde o último movimento; quando passa do intervalo, na PRÓXIMA navegação entre
// rodadas (sair da recompensa, abrir um nível, voltar para a casa/trilha — nunca no meio de uma rodada)
// a Ivy convida para 1 minutinho de movimento (tela 'pausa', em src/jogos/mexer/pausa.js). "Depois" pula
// com um toque e segue para onde a criança ia. Brincar no Mexe-Mexe zera a conta.
//   OPCOES_PAUSA_MOVIMENTO = [10, 15, 20, 0]  (0 = desligada)
//   pausaMovimentoMin()  /  definirPausaMovimento(min)   (store: config.pausaMovimentoMin)
//   segundosSemMexer()

import { store, hojeISO } from './store.js';
import { somarTempo } from './aprendizado.js';
import { telaAtual, definirInterceptador, ir, registrarTelas } from './navegacao.js';
import { el, botao, camada } from './ui.js';
import { criarGuia } from './guia.js';
import { abrirPortao } from './portao.js';
import { som } from './som.js';
import { icone } from './icones.js';
import { FALAS } from '../dados/falas.js';

// juntinhos: a brincadeira é longe da tela, o app só espera
const NAO_CONTA = new Set(['pais', 'boanoite', 'boasvindas', 'abertura', 'juntinhos']);
const BLOQUEIA = new Set(['casa', 'trilha', 'rodada', 'album', 'jardim', 'galeria', 'cineminha']);
let timer = 0;
let acumulado = 0;

// ---------- pausa ativa ----------
export const OPCOES_PAUSA_MOVIMENTO = [10, 15, 20, 0]; // minutos de tela entre um convite e outro; 0 = desligada
export const PAUSA_MOVIMENTO_PADRAO = 15;
const PAUSA_INTERCEPTA = new Set(['casa', 'trilha', 'rodada', 'cineminha']);       // para onde a criança está indo
const PAUSA_DE_ONDE = new Set(['recompensa', 'casa', 'trilha', 'rodada', 'album', 'jardim', 'galeria', 'cineminha']); // de onde vem
let semMexer = 0; // segundos de tela desde o último movimento

/** intervalo da pausa ativa em minutos (0 = desligada). Padrão: 15 */
export function pausaMovimentoMin() {
  const v = store.estado.config.pausaMovimentoMin;
  return OPCOES_PAUSA_MOVIMENTO.includes(v) ? v : PAUSA_MOVIMENTO_PADRAO;
}
/** para a Área dos pais: muda o intervalo (10, 15, 20 ou 0 = desligada) e recomeça a conta */
export function definirPausaMovimento(min) {
  const v = OPCOES_PAUSA_MOVIMENTO.includes(Number(min)) ? Number(min) : PAUSA_MOVIMENTO_PADRAO;
  semMexer = 0;
  store.mudar((e) => { e.config.pausaMovimentoMin = v; e.tempo.semMexer = 0; }, 'config');
}
export function segundosSemMexer() { return semMexer; }
/** zera a conta (a criança acabou de se mexer) */
export function zerarSemMexer() { semMexer = 0; }

function pausaDevida(nome, params) {
  const min = pausaMovimentoMin();
  if (!min || semMexer < min * 60) return false;
  if (!PAUSA_INTERCEPTA.has(nome) || (nome === 'rodada' && params?.jogo === 'mexer')) return false;
  const t = telaAtual();
  return !!t && PAUSA_DE_ONDE.has(t.nome);
}

/** tela 'pausa': carregada só quando precisa (o código mora no jogo Mexe-Mexe) */
const telaPausa = {
  async criar(params) {
    const m = await import('../jogos/mexer/pausa.js');
    return m.criarTelaPausa(params);
  },
};

function garantirDia() {
  const hoje = hojeISO();
  if (store.estado.tempo.data !== hoje) {
    store.mudar((e) => { e.tempo = { data: hoje, segundos: 0, extraMin: 0 }; }, 'tempo');
  }
}

export function segundosHoje() { garantirDia(); return store.estado.tempo.segundos + acumulado; }
export function limiteSegundos() {
  const min = store.estado.config.limiteMin;
  if (!min) return Infinity;
  return (min + (store.estado.tempo.extraMin || 0)) * 60;
}
export function limiteAtingido() { return segundosHoje() >= limiteSegundos(); }

function persistir() {
  if (!acumulado) return;
  const s = acumulado; acumulado = 0;
  garantirDia();
  store.mudar((e) => { e.tempo.segundos += s; e.tempo.semMexer = semMexer; somarTempo(e, s); }, 'tempo');
}

export function iniciarDescanso() {
  garantirDia();
  semMexer = Math.max(0, Number(store.estado.tempo.semMexer) || 0);
  registrarTelas({ pausa: telaPausa });
  clearInterval(timer);
  let n = 0;
  timer = setInterval(() => {
    const t = telaAtual();
    if (document.hidden || !t || NAO_CONTA.has(t.nome)) return;
    acumulado++;
    // mexendo agora (rodada do Mexe-Mexe ou a própria pausa): a conta recomeça
    if (t.nome === 'pausa' || (t.nome === 'rodada' && t.params?.jogo === 'mexer')) semMexer = 0;
    else semMexer++;
    if (++n % 10 === 0) persistir();
  }, 1000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) persistir(); });
  window.addEventListener('pagehide', persistir);

  definirInterceptador((nome, params) => {
    if (BLOQUEIA.has(nome) && limiteAtingido()) {
      persistir();
      return { nome: 'boanoite' };
    }
    if (pausaDevida(nome, params)) {
      semMexer = 0;
      persistir();
      return { nome: 'pausa', params: { depois: { nome, params } } };
    }
    return null;
  });
}

export function estenderTempo(min) {
  garantirDia();
  store.mudar((e) => {
    // estende a partir de agora: se já passou do limite, soma o que faltava + min
    const usado = (e.tempo.segundos + acumulado) / 60;
    const limite = e.config.limiteMin + (e.tempo.extraMin || 0);
    e.tempo.extraMin = (e.tempo.extraMin || 0) + Math.max(0, usado - limite) + min;
  }, 'tempo');
}

const HORA_DE_ACORDAR = 5;
let boaNoiteDe = null; // dia em que a tela de boa-noite abriu
/** a tela de boa-noite é de um dia que já passou e já é de manhã */
export function jaAmanheceu(hora = new Date().getHours()) {
  return !!boaNoiteDe && boaNoiteDe !== hojeISO() && hora >= HORA_DE_ACORDAR;
}

export const telaBoaNoite = {
  criar() {
    boaNoiteDe = hojeISO();
    const ivy = criarGuia('ivy', { lado: 'direita', classe: 'dormindo' });
    ivy.el.classList.add('piscando');
    ivy.aoTocar = () => { ivy.dizer(FALAS.boaNoite); };
    const estrelas = el('div.boanoite-estrelas');
    for (let i = 0; i < 26; i++) {
      const s = el('span.boanoite-estrela', { html: icone('estrela') });
      s.style.left = `${(i * 37) % 100}%`;
      s.style.top = `${(i * 23) % 60}%`;
      s.style.animationDelay = `${(i % 7) * 0.4}s`;
      s.style.transform = `scale(${0.35 + ((i * 13) % 10) / 20})`;
      estrelas.append(s);
    }
    const adulto = botao({ icone: 'pais', texto: 'Adulto', classe: 'lilas pequeno', aoTocar: async () => {
      const ok = await abrirPortao({ motivo: 'Mais tempo de brincadeira' });
      if (!ok) return;
      const conteudo = el('div',
        el('h2', 'Mais um pouquinho?'),
        el('p', 'Escolha quanto tempo a mais para hoje.'),
        el('div.linha-botoes',
          botao({ texto: '+10 min', classe: 'grama', aoTocar: () => { estenderTempo(10); c.fechar(); ir('casa'); } }),
          botao({ texto: '+20 min', classe: 'grama', aoTocar: () => { estenderTempo(20); c.fechar(); ir('casa'); } }),
          // a historinha de dormir vale mesmo com o tempo do dia terminado; no fim, volta para cá
          botao({ icone: 'lua', texto: 'Historinha', classe: 'lilas', aoTocar: () => { c.fechar(); ir('historinhas', { dormir: true }); } }),
          botao({ texto: 'Área dos pais', classe: 'branco', aoTocar: () => { c.fechar(); ir('pais'); } }),
        ),
      );
      const c = camada(conteudo);
    } });
    const tela = el('div.boanoite',
      estrelas,
      el('div.boanoite-lua', { html: icone('lua') }),
      el('div.boanoite-centro', el('div.boanoite-ivy', ivy.el), el('div.boanoite-zzz', 'Z', el('span', 'z'), el('span', 'z'))),
      el('div.boanoite-rodape', adulto),
    );
    return {
      el: tela,
      aoMostrar() {
        som.musica(false);
        som.tocar('bocejo');
        setTimeout(() => ivy.dizer(FALAS.boaNoite), 500);
      },
      destruir() { ivy.destruir(); },
    };
  },
};
