// ESQUELETO DE MINIJOGO — copie esta pasta para src/jogos/<id>/ e troque o conteúdo.
// Leia src/jogos/_modelo/LEIAME.md antes. Para ver este modelo rodando:
//   http://localhost:5180/?debug&mudo&jogo=_modelo&nivel=1&faixa=0
//
// O contrato (PLANO §6): export default { id, nome, cor, icone?, tipo, estilo?, niveis(faixa), criar(ctx) }.
// O jogo desenha SÓ dentro de ctx.palco e NÃO mexe em navegação, estrelas, cadeados nem armazenamento global.

import { el, aoTocar } from '../../core/ui.js';
import { imagemArte, rotuloArte } from '../../core/recursos.js';
import { FALAS, umaDe } from '../../dados/falas.js';

export default {
  id: '_modelo',                 // igual ao nome da pasta
  nome: 'Modelo',                // aparece na ilha e na trilha
  cor: '#9CD66B',                // cor da ilha, da trilha e da barrinha de progresso
  // icone: 'assets/art/estrela.svg',  // opcional; sem ele a casa usa um ícone embutido
  tipo: 'rodada',                // 'rodada' (desafios + estrelas) | 'livre' (colorir, desenhar)
  // folha de estilo própria (opcional). Use prefixo nas classes (ex.: .mod-) para não colidir com outros jogos.
  estilo: new URL('./estilo.css', import.meta.url).href,

  /** lista ordenada de níveis da faixa (0: 3–4, 1: 5–6, 2: 7–8). Os 3 primeiros são grátis. 12 a 20 níveis. */
  niveis(faixa) {
    const opcoes = [2, 3, 4][faixa];
    return Array.from({ length: 12 }, (_, i) => ({
      id: `n${i + 1}`,                 // id ESTÁVEL (o progresso salvo usa ele)
      nome: `Achar o bicho ${i + 1}`,  // aparece para os pais
      opcoes: Math.min(6, opcoes + Math.floor(i / 4)),
      desafios: 5,
    }));
  },

  /** monta o jogo no palco. Devolve { destruir() } que limpa ouvintes, timers e requestAnimationFrame. */
  criar(ctx) {
    const { palco, nivel, rng, som, guia, fx } = ctx;
    const BICHOS = ['cachorro', 'gato', 'vaca', 'porco', 'pato', 'leao', 'coelho', 'peixe'];
    const timers = new Set();
    const depois = (ms, fn) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
    let feitos = 0, erros = 0, errosAqui = 0, travado = false;

    // opcionais (ver LEIAME §3): ctx.aoVoltar(() => painelAberto ? (fecharPainel(), true) : false);
    // ctx.musicaDeFundo(false) para tocar as próprias notas; ctx.ocultarProgresso() em jogos livres;
    // ctx.artigo('abelha') -> 'a'; ctx.chaves('galeria/') lista o que o jogo salvou.

    // layout utilitário: cena em cima (ou à esquerda, na paisagem) e opções
    const cena = el('div.jogo-cena');
    const grade = el('div.grade-opcoes');
    palco.append(el('div.jogo-layout', cena, grade));

    function proximo() {
      if (feitos >= nivel.desafios) {
        // 1 a 3 estrelas; o núcleo mostra a recompensa
        ctx.concluir({ estrelas: erros <= 1 ? 3 : erros <= 3 ? 2 : 1 });
        return;
      }
      errosAqui = 0; travado = false;
      const escolhidos = rng.amostra(BICHOS, nivel.opcoes);
      const certo = rng.escolher(escolhidos);
      cena.replaceChildren(el('div.mod-pergunta', '?'));
      grade.replaceChildren();
      grade.dataset.n = String(escolhidos.length);
      let alvoCerto = null;
      escolhidos.forEach((nome, i) => {
        const b = el('button.opcao', { type: 'button', 'aria-label': rotuloArte(nome) }, imagemArte(nome));
        if (nome === certo) {
          alvoCerto = b;
          if (ctx.debug) b.dataset.certa = 'sim';   // o roteiro e2e usa isto para jogar sozinho
        }
        aoTocar(b, () => responder(b, nome === certo, alvoCerto), { som: null, imediato: true });
        grade.append(b);
        fx.entrar(b, 100 + i * 80);                 // entrada com mola, escalonada
      });
      // frase falada + o que repete ao tocar na Ivy
      const fala = `Onde está o ${rotuloArte(certo)}?`;
      guia.instrucao(fala);
      guia.dizer(fala);
    }

    function responder(botao, acertou, alvoCerto) {
      if (travado || botao.classList.contains('errada')) return;
      if (acertou) {
        travado = true;
        botao.classList.add('certa');
        som.tocar('certo');
        fx.estrelas(botao);
        guia.comemorar();
        guia.dizer(umaDe(FALAS.acertos, rng));
        ctx.progresso(++feitos, nivel.desafios);
        depois(1200, proximo);
      } else {
        // REGRA DE OURO: errar não pune. Balança, som suave, "quase"; no 2º erro a certa pulsa.
        erros++; errosAqui++;
        botao.classList.add('errada');
        fx.balancar(botao);
        som.tocar('erro');
        if (errosAqui >= 2) { fx.pulsar(alvoCerto); guia.dizer(FALAS.dica); }
        else guia.dizer(umaDe(FALAS.quase, rng));
      }
    }

    ctx.progresso(0, nivel.desafios);
    depois(300, proximo);

    return {
      destruir() {
        timers.forEach(clearTimeout);
        timers.clear();
      },
    };
  },
};
