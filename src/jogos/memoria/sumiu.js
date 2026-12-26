// Mecânica "Quem sumiu?": 3 a 6 figuras aparecem dançando, a criança olha e toca em "pronto!" (ou na cena)
// quando decorou — sem toque, a cortina fecha sozinha depois de `olhar` ms. Uma figura some; a criança
// escolhe entre as opções quem sumiu. 5 desafios.
// Ritmo (tempo morto): cortina ≤ 0,6 s; comemoração ≤ 1,1 s e pulável com um toque.
// Fases (em raiz.dataset.fase, usadas pelo roteiro de teste): olhando → fechando → pergunta → comemorando.

import { el, aoTocar } from '../../core/ui.js';
import { imagemArte, rotuloArte } from '../../core/recursos.js';
import { FALAS, umaDe } from '../../dados/falas.js';
import { FALAS_MEMORIA as F, maiuscula } from './falas.js';
import { BICHOS } from './conteudo.js';
import { caber, comemorarFala, criarSinal, SVG_PRONTO } from './util.js';

const OBJETOS = ['bola', 'carro', 'sol', 'balao', 'casa', 'trem', 'estrela', 'flor', 'maca', 'banana', 'barco', 'foguete', 'presente', 'ursinho'];
// figuras que não podem aparecer juntas no mesmo desafio (parecidas demais)
const PARECIDAS = [['urso', 'ursinho']];

const CORTINA_FECHA = 290;   // ms (a transição do CSS é .28 s)
const COMEMORACAO = 850;    // ms, pulável com um toque

/** monta o conjunto de figuras possíveis de um desafio: de cada grupo de parecidas fica só uma */
export function poolDoDesafio(pool, rng) {
  let lista = [...pool];
  for (const grupo of PARECIDAS) {
    const fica = rng.escolher(grupo);
    lista = lista.filter((x) => x === fica || !grupo.includes(x));
  }
  return lista;
}

export function jogarSumiu(ctx, relogio) {
  const { palco, nivel, rng, som, guia, fx } = ctx;
  const { depois, aguardar } = relogio;
  const total = nivel.desafios || 5;
  const POOL = [...BICHOS, ...OBJETOS];
  let feitos = 0, erros = 0;
  let atual = null;             // { figuras, sumiu, slots, certoEl, errosAqui, pararDica, sinal }
  let travado = true;
  let recentes = [];

  const raiz = el('div.jogo-layout.mem-sumiu', { dados: { fase: 'inicio' } });
  const cena = el('div.jogo-cena.mem-palco-sumiu');
  const figurasEl = el('div.mem-figuras');
  const cortina = el('div.mem-cortina', { 'aria-hidden': 'true' },
    el('div.mem-cortina-lado.esq'), el('div.mem-cortina-lado.dir'), el('div.mem-cortina-topo'));
  cena.append(figurasEl, cortina);
  const opcoesEl = el('div.jogo-opcoes.mem-opcoes');
  const pronto = el('button.botao.grande.grama.mem-pronto', { type: 'button', 'aria-label': F.pronto },
    el('span.mem-pronto-icone', { html: SVG_PRONTO }), el('span', F.pronto));
  const rodape = el('div.mem-rodape', opcoesEl, pronto);
  raiz.append(cena, rodape);
  palco.append(raiz);

  const fase = (f) => { raiz.dataset.fase = f; };
  // "pronto!" e um toque na cena fecham a cortina na hora
  aoTocar(pronto, () => atual?.sinal.disparar(), { som: 'pop', imediato: true });
  aoTocar(cena, () => { if (raiz.dataset.fase === 'olhando') atual?.sinal.disparar(); }, { som: null, imediato: true });

  function ajustar() {
    if (!atual) return;
    const r = cena.getBoundingClientRect();
    const W = Math.max(120, r.width - 28), H = Math.max(100, r.height - 50); // 30 px da sanefa da cortina
    const n = atual.figuras.length;
    const { s, cols } = caber(n, W, H, { max: 160, min: 64, folga: 0.24, minCols: n >= 3 ? 2 : 1 });
    figurasEl.style.setProperty('--s', `${s}px`);
    // flex centralizado: a última fileira incompleta fica no meio
    figurasEl.style.maxWidth = `${Math.ceil(cols * s + (cols - 1) * s * 0.22) + 2}px`;
  }

  async function proximo() {
    if (feitos >= total) { terminar(); return; }
    if (figurasEl.childElementCount) {
      raiz.classList.add('trocando');
      await aguardar(150);
      raiz.classList.remove('trocando');
    }
    travado = true;
    // figuras desta rodada (sem repetir as do desafio anterior; nunca urso e ursinho juntos)
    const pool = poolDoDesafio(POOL, rng);
    const disponiveis = pool.filter((x) => !recentes.includes(x));
    const figuras = rng.amostra(disponiveis, nivel.figuras);
    recentes = figuras;
    const iSumiu = rng.int(0, figuras.length - 1);
    const sumiu = figuras[iSumiu];
    const d = { figuras, sumiu, iSumiu, slots: [], certoEl: null, errosAqui: 0, pararDica: null, sinal: criarSinal() };
    atual = d;

    figurasEl.replaceChildren();
    figuras.forEach((nome, i) => {
      const slot = el('div.mem-fig', el('div.mem-danca', imagemArte(nome)));
      slot.style.setProperty('--giro', `${rng.int(-7, 7)}deg`);
      slot.style.setProperty('--d', `${(i * 0.37) % 1.1}s`);
      slot.style.setProperty('--pisca', `${1.6 + rng.int(0, 12) / 10}s`);
      fx.entrar(slot, 60 + i * 70);
      d.slots.push(slot);
      figurasEl.append(slot);
    });

    // opções (escondidas até a cortina abrir; o lugar já fica reservado para nada pular)
    const visiveis = figuras.filter((x) => x !== sumiu);
    const novos = rng.amostra(pool.filter((x) => !figuras.includes(x)), nivel.opcoes);
    let distratores;
    if (nivel.distratores === 'misto') distratores = [rng.escolher(visiveis), ...novos].slice(0, nivel.opcoes - 1);
    else distratores = novos.slice(0, nivel.opcoes - 1);
    const opcoes = rng.embaralhar([sumiu, ...distratores]);
    opcoesEl.replaceChildren();
    opcoesEl.dataset.n = String(opcoes.length);
    opcoesEl.classList.add('mem-velado');
    opcoes.forEach((nome) => {
      const b = el('button.opcao.mem-opcao', { type: 'button', 'aria-label': rotuloArte(nome) }, imagemArte(nome));
      if (nome === sumiu) { d.certoEl = b; if (ctx.debug) b.dataset.certa = 'sim'; }
      aoTocar(b, () => responder(b, nome), { som: null, imediato: true });
      opcoesEl.append(b);
    });
    ajustar();
    relogio.quadro(ajustar);

    // 1) olhar bem: as figuras dançam; "pronto!" (ou tocar na cena) fecha a cortina na hora
    pronto.classList.remove('escondido');
    fx.entrar(pronto, 200);
    fase('olhando');
    guia.instrucao(`${F.sumiuOlhe} ${F.prontoDica}`);
    ctx.voz.parar();
    guia.dizer(feitos === 0 ? `${F.sumiuOlhe} ${F.prontoDica}` : F.sumiuOlhe);
    if (await d.sinal.esperar(relogio, figuras.length * 70 + nivel.olhar) === 'tempo') await ctx.voz.terminar();
    if (atual !== d) return;

    // 2) a cortina fecha (rápida) e uma figura some
    fase('fechando');
    pronto.classList.add('escondido');
    cortina.classList.add('fechada');
    som.tocar('sair');
    await aguardar(CORTINA_FECHA);
    if (atual !== d) return;
    const slot = d.slots[d.iSumiu];
    slot.classList.add('vazio');
    slot.replaceChildren(el('span.mem-interrogacao', '?'));
    // 3) abre e pergunta (as opções já respondem enquanto a cortina abre)
    cortina.classList.remove('fechada');
    som.tocar('abrir');
    await aguardar(60);
    if (atual !== d) return;
    opcoesEl.classList.remove('mem-velado');
    [...opcoesEl.children].forEach((b, i) => fx.entrar(b, i * 60));
    guia.instrucao(F.sumiuPergunta);
    ctx.voz.parar();
    guia.dizer(F.sumiuPergunta);
    travado = false;
    fase('pergunta');
  }

  async function responder(b, nome) {
    if (travado || !atual || b.classList.contains('errada')) return;
    const d = atual;
    if (nome === d.sumiu) {
      travado = true;
      fase('comemorando');
      d.pararDica?.();
      b.classList.add('certa');
      som.tocar('certo');
      fx.estrelas(b, { quantidade: 6 });
      guia.comemorar();
      // a figura volta para o lugar dela
      const slot = d.slots[d.iSumiu];
      slot.classList.remove('vazio');
      slot.classList.add('voltou');
      slot.replaceChildren(el('div.mem-danca', imagemArte(nome)));
      feitos++;
      ctx.progresso(feitos, total);
      ctx.voz.parar();
      guia.dizer(`${umaDe(FALAS.acertos, rng)} ${maiuscula(rotuloArte(nome))}!`);
      // comemoração curta; um toque em qualquer lugar pula
      await comemorarFala(ctx, relogio, COMEMORACAO, raiz);
      if (atual === d) proximo();
    } else {
      erros++; d.errosAqui++;
      b.classList.add('errada');
      fx.balancar(b);
      som.tocar('erro');
      ctx.voz.parar();
      if (d.errosAqui >= 2) { d.pararDica = fx.pulsar(d.certoEl); guia.dizer(FALAS.dica); }
      else guia.dizer(umaDe(FALAS.quase, rng));
    }
  }

  function terminar() {
    fase('fim');
    const estrelas = erros <= 1 ? 3 : erros <= 3 ? 2 : 1;
    depois(200, () => ctx.concluir({ estrelas, extra: { erros } }));
  }

  ctx.progresso(0, total);
  pronto.classList.add('escondido');
  depois(30, proximo);
  return { ajustar };
}
