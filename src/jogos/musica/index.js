// Jogo Música: escuta, ritmo, memória auditiva, grave/agudo e a diversão de fazer som.
// Mecânicas (uma por nível, ver niveis.js): xilofone livre, repete a musiquinha, toca a canção,
// bateria dos bichos (livre e "repete o ritmo"), grave ou agudo, qual instrumento, quantas batidas
// e compositor. Sintetizador próprio (sinte.js): AudioContext só deste jogo, fechado em destruir().
// Tudo que o app toca também acende na tela (barras, pads, alto-falante), para funcionar no mudo.

import { el, botao } from '../../core/ui.js';
import { criarGuia } from '../../core/guia.js';
import { niveisDaFaixa } from './niveis.js';
import { criarSinte } from './sinte.js';
import { DESENHO } from './desenhos.js';
import { MODOS } from './modos.js';
import { FALAS_MUSICA } from './falas.js';

const RAPIDO = new URLSearchParams(location.search).has('rapido');

export default {
  falas: FALAS_MUSICA, // frases fixas: baixadas ao abrir, para soarem na hora (voz.adiantar)
  id: 'musica',
  nome: 'Música',
  cor: '#5CC8A8',
  icone: 'assets/art/nota-musical.svg',
  tipo: 'rodada',
  estilo: new URL('./estilo.css', import.meta.url).href,

  niveis(faixa) { return niveisDaFaixa(faixa); },

  criar(ctx) {
    const { palco, nivel, som } = ctx;
    const timers = new Set();
    const limpezas = [];
    let vivo = true;
    let concluido = false;
    const fator = ctx.debug && RAPIDO ? 0.35 : 1; // ?debug&rapido acelera esperas (só para o teste)

    const depois = (ms, fn) => {
      const t = setTimeout(() => { timers.delete(t); if (vivo) fn(); }, ms);
      timers.add(t);
      return t;
    };
    const aguardar = (ms) => new Promise((r) => depois(ms, r));

    // música de fundo do app: silêncio enquanto o jogo de música está aberto (as nossas notas são a música).
    // O núcleo define o "contexto" da música logo depois de abrir a tela, então repetimos o pedido em
    // seguida. Ao sair, a próxima tela escolhe a música dela (não é preciso restaurar nada aqui).
    const silenciarFundo = () => {
      try {
        if (typeof som.contexto === 'function') som.contexto(null);
        else som.musica?.(false);
      } catch { /* nunca quebra o jogo por causa de som */ }
    };
    silenciarFundo();
    depois(0, silenciarFundo);
    depois(120, silenciarFundo);

    const sinte = criarSinte();
    if (ctx.debug) window.__ivyMusica = { sinte, nivel };

    // ---------------- esqueleto da tela ----------------
    const modo = nivel.modo || 'livre';
    const raiz = el('div.mus-raiz', { dados: { modo } });
    const painel = el('div.mus-painel');
    const area = el('div.mus-area');
    raiz.append(painel, area);
    palco.append(raiz);
    raiz.addEventListener('pointerdown', () => sinte.destravar(), { capture: true });

    // maestro (Leleco no xilofone, Amora na bateria): só anima, não fala
    const quemMaestro = ['bateria', 'ritmo', 'batidas'].includes(modo) ? 'amora' : 'leleco';
    const maestro = criarGuia(quemMaestro, { tocavel: false, classe: 'mus-maestro-guia' });
    const caixaMaestro = el('div.mus-maestro', maestro.el);
    const status = el('div.mus-status');
    const botoes = el('div.mus-botoes');
    painel.append(caixaMaestro, status, botoes);

    const J = {
      ctx, sinte, nivel, faixa: ctx.faixa, rng: ctx.rng, guia: ctx.guia, fx: ctx.fx, som,
      debug: ctx.debug, raiz, painel, area, status, botoes, maestro,
      depois, aguardar,
      tempo: (ms) => ms * fator,
      rapido: fator < 1, // ?debug&rapido: o roteiro automático (o modo ritmo não confere o tempo)
      get vivo() { return vivo; },
      limpar(fn) { limpezas.push(fn); },

      /** fala e espera terminar (com teto); nunca toca música por cima da fala */
      async falar(texto, teto = 4500) {
        if (!vivo || !texto) return;
        await Promise.race([ctx.guia.dizer(texto), aguardar(ctx.voz.ligada ? Math.max(teto, 9000) : teto)]);
      },
      instrucao(texto) { ctx.guia.instrucao(texto); },

      /** o maestro dança enquanto toca */
      cantando(sim) { caixaMaestro.classList.toggle('cantando', !!sim); },

      /** mostra no painel de quem é a vez: 'ouvir' | 'vez' | null */
      vez(qual) {
        status.dataset.vez = qual || '';
        let selo = status.querySelector('.mus-selo-vez');
        if (!qual) { selo?.remove(); return; }
        if (!selo) { selo = el('div.mus-selo-vez'); status.prepend(selo); }
        selo.innerHTML = qual === 'ouvir' ? DESENHO.ouvido : DESENHO.mao;
        selo.setAttribute('aria-label', qual === 'ouvir' ? 'ouvir' : 'sua vez');
        selo.classList.remove('entra'); void selo.offsetWidth; selo.classList.add('entra');
      },

      /** bolinhas de progresso dentro da rodada (ex.: notas já repetidas) */
      pontos(total, feitos = 0, cores = null) {
        let p = status.querySelector('.mus-pontos');
        if (!total) { p?.remove(); return; }
        if (!p || p.childElementCount !== total) {
          p?.remove();
          p = el('div.mus-pontos');
          for (let i = 0; i < total; i++) p.append(el('i'));
          status.append(p);
        }
        [...p.children].forEach((b, i) => {
          b.classList.toggle('feito', i < feitos);
          if (cores?.[i]) b.style.setProperty('--cor', cores[i]); else b.style.removeProperty('--cor');
        });
      },

      /** botão grande "ouvir de novo" */
      botaoOuvir(fn) {
        const b = botao({ icone: DESENHO.altoFalante, classe: 'redondo mus-ouvir', rotulo: 'Ouvir de novo', aoTocar: () => fn(), som: null });
        b.dataset.alvo = 'ouvir';
        botoes.append(b);
        return b;
      },

      /** botão ✓ (aparece quando chamado mostrar()) */
      botaoPronto(fn) {
        const b = botao({ icone: DESENHO.certo, classe: 'redondo grama mus-pronto oculto', rotulo: 'Pronto', aoTocar: () => fn(), som: null });
        botoes.append(b);
        return {
          el: b,
          visivel: () => !b.classList.contains('oculto'),
          mostrar() {
            if (!b.classList.contains('oculto')) return;
            b.classList.remove('oculto');
            ctx.fx.entrar(b, 0);
            depois(500, () => { if (vivo) ctx.fx.pulsar(b); });
          },
        };
      },

      /** debug: marca com data-certa="sim" só estes elementos */
      certa(...els) {
        if (!ctx.debug) return;
        raiz.querySelectorAll('[data-certa]').forEach((x) => x.removeAttribute('data-certa'));
        els.flat().filter(Boolean).forEach((x) => { x.dataset.certa = 'sim'; });
      },

      /** estrelas generosas pelo número de erros */
      estrelasPor(erros, [ate3, ate2]) { return erros <= ate3 ? 3 : erros <= ate2 ? 2 : 1; },

      concluir(estrelas, extra) {
        if (concluido || !vivo) return;
        concluido = true;
        sinte.parar();
        depois(350, () => ctx.concluir({ estrelas, extra }));
      },
    };

    const iniciar = MODOS[modo] || MODOS.livre;
    ctx.progresso(0, 1);
    depois(300, () => {
      Promise.resolve()
        .then(() => iniciar(J))
        .catch((e) => console.error('[musica]', e));
    });

    return {
      destruir() {
        vivo = false;
        timers.forEach(clearTimeout);
        timers.clear();
        limpezas.forEach((fn) => { try { fn(); } catch (e) { console.error(e); } });
        maestro.destruir();
        sinte.destruir();
        if (window.__ivyMusica?.sinte === sinte) delete window.__ivyMusica;
      },
    };
  },
};
