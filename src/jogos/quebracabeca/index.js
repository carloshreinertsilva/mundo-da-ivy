// Quebra-cabeça: raciocínio espacial, parte–todo e formas.
// Mecânicas: encaixe de formas (silhuetas), quebra-cabeça de imagem (peças retas ou de encaixe),
// metades de bichos, "Qual peça falta?" e tangram simples. Tudo por arrasto OU toque-toque.
// Segue o contrato do PLANO §6 e as regras de ouro: errar não pune, sem cronômetro, sem derrota.

import { el } from '../../core/ui.js';
import { imagemArte, temArte } from '../../core/recursos.js';
import { niveisDaFaixa, pecasPorTela } from './niveis.js';
import { CENAS, CENAS_POR_ID, renderizarCena } from './cenas.js';
import { FIGURAS } from './figuras.js';
import { FALAS_QUEBRACABECA as F } from './falas.js';
import { dividir } from './mesa.js';
import { LARGURA, ALTURA } from './pecas.js';
import { tabEncaixe, tabImagem, tabMetades, tabFalta, tabTangram, criarAgendador, nomeComArtigo } from './mecanicas.js';

export { FALAS_QUEBRACABECA } from './falas.js';

// figuras do encaixe, por tema (silhuetas bem diferentes entre si)
const TEMAS = {
  fazenda: ['vaca', 'porco', 'galinha', 'pato', 'ovelha', 'cavalo', 'coelho'],
  frutas: ['banana', 'maca', 'morango', 'melancia', 'abacaxi', 'uva', 'pera', 'cereja'],
  brinquedos: ['bola', 'carro', 'balao', 'pipa', 'ursinho', 'guarda-chuva', 'aviao', 'estrela'],
  mar: ['peixe', 'polvo', 'caranguejo', 'tartaruga', 'baleia', 'foca'],
  selva: ['leao', 'elefante', 'girafa', 'macaco', 'cobra', 'papagaio', 'zebra'],
};
TEMAS.misto = [...new Set(Object.values(TEMAS).flat())];

// bichos das metades
const BICHOS = {
  faceis: ['leao', 'vaca', 'porco', 'elefante', 'girafa', 'coelho', 'pinguim', 'sapo'],
  todos: ['leao', 'vaca', 'porco', 'elefante', 'girafa', 'coelho', 'pinguim', 'sapo', 'gato', 'cachorro', 'panda',
    'macaco', 'tigre', 'urso', 'raposa', 'coruja', 'tartaruga', 'galinha', 'pato', 'polvo', 'baleia', 'joaninha'],
  parecidos: ['gato', 'cachorro', 'raposa', 'lobo', 'tigre', 'leao', 'urso', 'panda', 'coala', 'macaco'],
};

const MIN_CELULA = 56; // px: abaixo disso a grade diminui nesta tela
const TROCA_MS = 120; // fade entre um tabuleiro e o próximo

export default {
  falas: F, // frases fixas: baixadas ao abrir, para soarem na hora (voz.adiantar)
  id: 'quebracabeca',
  nome: 'Quebra-cabeça',
  cor: '#FF9F45',
  icone: 'assets/art/quebra-cabeca.svg',
  tipo: 'rodada',
  estilo: new URL('./estilo.css', import.meta.url).href,

  niveis(faixa) { return niveisDaFaixa(faixa); },

  criar(ctxOriginal) {
    let destruido = false;
    const ctx = ctxOriginal.debug ? espiaoDeChamadas(ctxOriginal, () => destruido) : ctxOriginal;
    const { palco, nivel, rng, guia } = ctx;
    const raiz = el('div.qc-raiz', { dados: { mec: nivel.mec } });
    palco.append(raiz);

    let vivo = true;
    let atual = null;
    const cenasProntas = [];
    // todos os temporizadores do jogo (aqui e nas mecânicas) passam por este agendador, limpo no destruir()
    const ag = criarAgendador();
    const esperar = ag.esperar;

    // ---------------- plano do nível ----------------
    const plano = montarPlano(nivel, rng, ctx, raiz);
    let total = plano.reduce((s, p) => s + p.pecas, 0);
    let feitos = 0;
    const aoPeca = () => { feitos++; ctx.progresso(feitos, total); };
    ctx.progresso(0, total);

    const instrucao = {
      encaixe: F.encaixe, metades: F.metades, falta: F.falta,
      imagem: nivel.guia === 'nenhuma' ? F.imagemSemGuia : F.imagem,
      tangram: nivel.giro ? F.tangramGiro : nivel.linhas ? F.tangram : F.tangramSilhueta,
    }[nivel.mec];

    // o nome de cada peça soa no instante em que ela encaixa
    ctx.voz.adiantar(plano.flatMap((p) => p.itens || p.bichos || []).map(nomeComArtigo));

    function criarTabuleiro(p) {
      switch (p.mec) {
        case 'encaixe': return tabEncaixe(ctx, ag, raiz, { itens: p.itens }, aoPeca);
        case 'metades': return tabMetades(ctx, ag, raiz, { bichos: p.bichos }, aoPeca);
        case 'imagem': return tabImagem(ctx, ag, raiz, { cena: p.cena, cols: p.cols, lins: p.lins, recorte: nivel.recorte, guia: nivel.guia }, aoPeca);
        case 'falta': return tabFalta(ctx, ag, raiz, { cena: p.cena, cols: p.cols, lins: p.lins, recorte: nivel.recorte, opcoes: nivel.opcoes }, aoPeca);
        case 'tangram': return tabTangram(ctx, ag, raiz, { figura: p.figura, linhas: !!nivel.linhas, giro: nivel.giro || 0 }, aoPeca);
        default: throw new Error('mecânica desconhecida: ' + p.mec);
      }
    }

    async function rodar() {
      // cenas desenhadas uma vez cada (só as que o nível usa)
      const precisa = plano.filter((p) => p.cenaId);
      if (precisa.length) {
        const carregando = el('div.qc-carregando', imagemArte('quebra-cabeca', { alt: '' }));
        raiz.append(carregando);
        const unicas = [...new Set(precisa.map((p) => p.cenaId))];
        // espera TODAS as cenas ficarem prontas antes de montar o primeiro tabuleiro; uma cena que falhar
        // (imagem que não chegou, memória apertada) é trocada por outra que deu certo
        const tentar = (id) => renderizarCena(CENAS_POR_ID[id]).catch((e) => { console.warn('[quebracabeca] cena', id, e); return null; });
        let prontas = (await Promise.all(unicas.map(tentar))).filter(Boolean);
        if (vivo && !prontas.length) {
          const reserva = CENAS.map((c) => c.id).filter((id) => !unicas.includes(id)).slice(0, 2);
          prontas = (await Promise.all(reserva.map(tentar))).filter(Boolean);
        }
        carregando.remove();
        if (!vivo) { prontas.forEach((c) => c.liberar()); return; }
        prontas.forEach((c) => cenasProntas.push(c));
        precisa.forEach((p, i) => { p.cena = prontas.find((c) => c.id === p.cenaId) || prontas[i % prontas.length] || null; });
      }
      if (!vivo) return;
      // sem nenhuma cena (caso extremo): os tabuleiros de imagem viram encaixe de figuras, nunca quebram
      plano.forEach((p, i) => {
        if ((p.mec === 'imagem' || p.mec === 'falta') && !p.cena) {
          plano[i] = { mec: 'encaixe', itens: rng.amostra(TEMAS.misto.filter(temArte), 4), pecas: 4 };
        }
      });
      total = plano.reduce((s, p) => s + p.pecas, 0);
      ctx.progresso(feitos, total);
      guia.instrucao(instrucao);
      guia.dizer(instrucao);
      let ajudas = 0, erros = 0;
      for (let i = 0; i < plano.length; i++) {
        if (!vivo) return;
        raiz.dataset.tela = String(i + 1);
        atual = criarTabuleiro(plano[i]);
        const r = await atual.pronto;
        if (!vivo) return;
        ajudas += r.ajudas; erros += r.erros;
        raiz.classList.add('trocando');
        await esperar(TROCA_MS);
        if (!vivo) return;
        atual.mesa.destruir();
        atual = null;
        raiz.classList.remove('trocando');
      }
      // estrelas generosas: 3 quase sempre; 2 se precisou de muita ajuda DEPOIS DE ERRAR.
      // A ajuda automática (parado 8 s) e o "espiar a figura" não contam: parar para olhar não é punido.
      const limite = Math.max(2, Math.ceil(total / 4));
      const estrelas = ajudas + erros / 2 > limite ? 2 : 3;
      await esperar(120);
      if (vivo) ctx.concluir({ estrelas, extra: { ajudas, erros } });
    }

    const aoRedimensionar = () => {
      if (!atual) return;
      atual.mesa.relayout();
      requestAnimationFrame(() => atual?.mesa.relayout()); // depois que o palco assenta (girar a tela)
    };
    window.addEventListener('resize', aoRedimensionar);

    rodar().catch((e) => console.error('[quebracabeca]', e));

    return {
      destruir() {
        vivo = false;
        destruido = true;
        ag.limpar();
        window.removeEventListener('resize', aoRedimensionar);
        atual?.mesa.destruir();
        atual = null;
        cenasProntas.forEach((c) => c.liberar());
        cenasProntas.length = 0;
      },
    };
  },
};

/**
 * Só com ?debug: registra em window.__qcChamadas cada fala/efeito pedido pelo jogo, marcando os que
 * acontecem depois de destruir() (os roteiros conferem que não há nenhum).
 */
function espiaoDeChamadas(ctx, destruido) {
  const reg = (window.__qcChamadas ||= []);
  const embrulhar = (obj, nomes, prefixo) => {
    const novo = Object.create(obj);
    for (const n of nomes) {
      if (typeof obj[n] !== 'function') continue;
      novo[n] = (...args) => {
        reg.push({ nome: `${prefixo}.${n}`, t: performance.now(), depois: destruido() });
        return obj[n](...args);
      };
    }
    return novo;
  };
  return {
    ...ctx,
    guia: embrulhar(ctx.guia, ['dizer', 'comemorar', 'pensar', 'instrucao'], 'guia'),
    fx: embrulhar(ctx.fx, ['confete', 'estrelas', 'balancar', 'pulsar', 'pular', 'entrar', 'chuva'], 'fx'),
    voz: embrulhar(ctx.voz, ['falar'], 'voz'),
    som: embrulhar(ctx.som, ['tocar'], 'som'),
  };
}

// ---------------- sorteios ----------------
function escolherCenas(n, rng, ctx) {
  let recentes = [];
  try { recentes = ctx.ler('recentes') || []; } catch { recentes = []; }
  const novas = rng.embaralhar(CENAS.map((c) => c.id).filter((id) => !recentes.includes(id)));
  const velhas = recentes.filter((id) => CENAS_POR_ID[id]).reverse();
  const escolha = [...novas, ...velhas].slice(0, n);
  try { ctx.salvar('recentes', [...escolha, ...recentes.filter((id) => !escolha.includes(id))].slice(0, 9)); } catch { /* sem armazenamento */ }
  return escolha;
}

/** sorteia sem repetir entre os tabuleiros do nível enquanto der */
function sorteador(lista, rng) {
  let monte = [];
  return (n) => {
    n = Math.min(n, lista.length);
    const r = [];
    while (r.length < n) {
      if (!monte.length) monte = rng.embaralhar(lista.filter((x) => !r.includes(x)));
      const x = monte.shift();
      if (x !== undefined && !r.includes(x)) r.push(x);
    }
    return r;
  };
}

/** a grade não pode deixar a célula menor que MIN_CELULA nesta tela (ex.: celular deitado) */
function limitarGrade([cols, lins], raiz) {
  const W = raiz.clientWidth || window.innerWidth, H = raiz.clientHeight || window.innerHeight;
  const { tab } = dividir(W, H, LARGURA / ALTURA);
  while (Math.min(tab.w / cols, tab.h / lins) < MIN_CELULA && (cols > 2 || lins > 2)) {
    if (tab.w / cols <= tab.h / lins && cols > 2) cols--; else if (lins > 2) lins--; else cols--;
  }
  return [cols, lins];
}

function montarPlano(nivel, rng, ctx, raiz) {
  const telas = nivel.telas || 1;
  const plano = [];
  if (nivel.mec === 'encaixe') {
    const tirar = sorteador(TEMAS[nivel.tema].filter(temArte), rng);
    for (let i = 0; i < telas; i++) plano.push({ mec: 'encaixe', itens: tirar(nivel.itens), pecas: nivel.itens });
  } else if (nivel.mec === 'metades') {
    const tirar = sorteador(BICHOS[nivel.grupo || 'todos'].filter(temArte), rng);
    for (let i = 0; i < telas; i++) plano.push({ mec: 'metades', bichos: tirar(nivel.bichos), pecas: nivel.bichos });
  } else if (nivel.mec === 'imagem' || nivel.mec === 'falta') {
    const [cols, lins] = limitarGrade(nivel.grade, raiz);
    const cenas = escolherCenas(telas, rng, ctx);
    for (let i = 0; i < telas; i++) {
      plano.push({ mec: nivel.mec, cenaId: cenas[i % cenas.length], cols, lins, pecas: nivel.mec === 'falta' ? 1 : cols * lins });
    }
  } else if (nivel.mec === 'tangram') {
    const figs = rng.embaralhar(nivel.figuras.filter((f) => FIGURAS[f])).slice(0, telas);
    for (const f of figs) plano.push({ mec: 'tangram', figura: f, pecas: FIGURAS[f].formas.length });
  }
  if (!plano.length) plano.push({ mec: 'encaixe', itens: rng.amostra(TEMAS.fazenda, 3), pecas: pecasPorTela({ mec: 'encaixe', itens: 3 }) });
  return plano;
}
