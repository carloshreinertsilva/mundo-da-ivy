// Jogo Bichos: nomes, sons, onde vivem, características e classificação dos animais.
// Mecânicas (variam por nível): quem é pela sombra, quem faz esse som, esconde-esconde, onde mora,
// quem é diferente, quem sou eu e classificar. Ver niveis.js e mecanicas.js.
// Regras de ouro: errar não pune (balança, "quase", dica no 2º erro), alvos ≥ 72 px, sem cronômetro.
//
// Cadência: depois de um acerto o fato curioso é falado SEM segurar o jogo; o próximo desafio libera em
// ~1,35 s (ou antes, se a criança tocar na tela). A instrução nova espera a frase de ensino terminar para não
// cortá-la, mas os alvos já respondem.

import { niveisDaFaixa } from './niveis.js';
import { MECANICAS } from './mecanicas.js';
import { tocarBicho, destravarSons, pararSons } from './sons.js';
import { FALAS, umaDe } from '../../dados/falas.js';
import { el, aoTocar } from '../../core/ui.js';
import { FALAS_BICHOS } from './falas.js';

const PAUSA_ACERTO = 1000;   // ms entre o acerto e a troca de desafio (a troca ainda leva ~260 ms de fade)
const PULAR_APOS = 200;      // um toque depois disso adianta o próximo desafio
const ESPERA_FALA_MAX = 6000; // a instrução nova espera a frase de ensino terminar, no máximo isso

export default {
  falas: FALAS_BICHOS, // frases fixas: baixadas ao abrir, para soarem na hora (voz.adiantar)
  id: 'bichos',
  nome: 'Bichos',
  cor: '#9CD66B',
  icone: 'assets/art/leao.svg',
  tipo: 'rodada',
  estilo: new URL('./estilo.css', import.meta.url).href,

  niveis(faixa) { return niveisDaFaixa(faixa); },

  criar(ctx) {
    const { palco, nivel, faixa, rng, som, guia, fx } = ctx;
    const total = nivel.desafios || 5;
    const estado = { usados: new Set(), contagem: {} };
    const timers = new Set();
    const temporarios = new Set(); // elementos soltos no <body> (bichos viajando)
    let vivo = true;
    let feitos = 0;
    let errosTotais = 0;
    let travado = true;
    let cena = null;   // { tipo, chave, persistente, mec, inst }
    let atual = null;  // { d, errosAqui, certoEl, pararDica }
    let falaEnsino = null; // Promise da frase de ensino que ainda pode estar tocando
    let adiantar = null;   // função que adianta o próximo desafio (toque durante a comemoração)

    const depois = (ms, fn) => { const t = setTimeout(() => { timers.delete(t); if (vivo) fn(); }, ms); timers.add(t); return t; };
    const aguardar = (ms) => new Promise((r) => {
      const t = setTimeout(() => { timers.delete(t); r(); }, ms);
      timers.add(t);
    });

    const raiz = el('div.bic-raiz');
    palco.append(raiz);

    // um toque em qualquer lugar destrava o áudio (iOS) e, na comemoração, adianta o próximo desafio
    const aoApertar = () => { destravarSons(); adiantar?.(); };
    palco.addEventListener('pointerdown', aoApertar);

    // ---------------- o que as mecânicas recebem ----------------
    const api = {
      ctx, faixa, nivel, rng, raiz, temporarios, depois, aguardar,
      vivo: () => vivo,
      tocarBicho,
      /** registra um alvo de resposta (o valor é comparado com d.resposta / d.aceitas a cada desafio) */
      alvo(e, valor) {
        e.classList.add('bic-alvo');
        e.dataset.valor = String(valor);
        aoTocar(e, () => responder(e), { som: null, imediato: true });
        return e;
      },
      /** espera a frase de ensino do acerto anterior terminar (sem travar os alvos) */
      async esperarFala() {
        if (falaEnsino) await Promise.race([falaEnsino, aguardar(ESPERA_FALA_MAX)]);
      },
      /** área útil da raiz (sem o respiro de baixo, onde cabem as sombras dos cartões) */
      area() {
        const r = raiz.getBoundingClientRect();
        const cs = getComputedStyle(raiz);
        return { W: r.width, H: r.height - (parseFloat(cs.paddingBottom) || 0) - (parseFloat(cs.paddingTop) || 0) };
      },
      /** tamanho das cartas de resposta conforme a tela (retrato: fileira; paisagem: coluna ou 2×2) */
      ajustarCartas(opcoesEl, n) {
        const { W, H } = api.area();
        const gap = 14;
        let s, cols;
        if (W > H) {
          cols = n >= 4 ? 2 : 1;
          const rows = Math.ceil(n / cols);
          // folga de 20 px: padding da fileira + sombra do cartão (7 px)
          s = Math.min(150, (H - (rows - 1) * gap - 20) / rows, (W * 0.3 - (cols - 1) * gap) / cols);
        } else {
          cols = n;
          s = Math.min(150, (W - (n - 1) * gap - 8) / n, H * 0.2);
          if (n >= 4 && s < 104) { // 4 cartas pequenas demais numa fileira: grade 2×2
            cols = 2;
            s = Math.min(140, (W - gap - 8) / 2, H * 0.155);
          }
        }
        opcoesEl.style.setProperty('--s', `${Math.floor(Math.max(72, s))}px`);
        opcoesEl.style.gridTemplateColumns = `repeat(${cols}, var(--s))`;
      },
    };

    const aoRedimensionar = () => cena?.inst.ajustar?.();
    window.addEventListener('resize', aoRedimensionar);

    // ---------------- respostas ----------------
    const aceitasDe = (d) => (d.aceitas || [d.resposta]).map(String);

    function marcarAlvos(d) {
      atual.certoEl = null;
      const aceitas = aceitasDe(d);
      raiz.querySelectorAll('.bic-alvo').forEach((e) => {
        const certo = e.dataset.valor === String(d.resposta);
        if (certo) atual.certoEl = e;
        if (ctx.debug) {
          if (certo) e.dataset.certa = 'sim'; else delete e.dataset.certa;
          if (!certo && aceitas.includes(e.dataset.valor)) e.dataset.tambem = 'sim'; else delete e.dataset.tambem;
        }
        if (cena?.persistente) e.classList.remove('errada', 'certa');
      });
    }

    async function responder(alvo) {
      if (travado || !atual || alvo.classList.contains('errada')) return;
      const d = atual.d;
      if (aceitasDe(d).includes(alvo.dataset.valor)) {
        travado = true;
        raiz.dataset.estado = 'celebrando';
        atual.pararDica?.();
        alvo.classList.add('certa');
        som.tocar('certo');
        fx.estrelas(alvo, { quantidade: 6 });
        guia.comemorar();
        feitos++;
        // para os pais e a revisão: saiu na primeira tentativa? (aprendizado.js)
        const hab = { sombra: 'reconhecer', som: 'reconhecer', mora: 'mora', diferente: 'classificar', classificar: 'classificar', quemsou: 'pistas' }[cena.tipo];
        if (hab) ctx.anotar({ hab: `bichos.${hab}`, certo: !atual.errosAqui });
        ctx.progresso(feitos, total);
        ctx.voz.parar();
        // o som do bicho (se tiver) logo depois do "plim"; a frase de ensino entra quando o som acaba
        const durSom = d.semSomNoAcerto ? 0 : tocarBicho(d.bicho || d.resposta);
        const fala = d.ensino || umaDe(FALAS.acertos, rng);
        falaEnsino = new Promise((ok) => {
          depois(durSom ? Math.min(durSom, 900) : 150, () => { guia.dizer(fala).then(ok, ok); });
          aguardar(ESPERA_FALA_MAX + 1000).then(ok); // nunca fica pendurada
        });
        cena.inst.celebrar?.(d, alvo); // anima em paralelo: não segura o jogo
        await new Promise((ok) => {
          const t0 = performance.now();
          if (!ctx.voz.ligada) adiantar = () => { if (performance.now() - t0 >= PULAR_APOS) ok(); };
          aguardar(PAUSA_ACERTO).then(ok);
        });
        adiantar = null;
        await ctx.voz.terminar(); // a frase de ensino vai até o fim antes da pergunta nova
        if (!vivo) return;
        proximo();
      } else {
        atual.errosAqui++;
        if (!cena.mec.erroNaoConta) errosTotais++; // ex.: esconde-esconde: abrir a moita errada é procurar, não errar
        const fala = cena.inst.errou?.(d, alvo);
        alvo.classList.add('errada');
        fx.balancar(alvo);
        som.tocar('erro');
        ctx.voz.parar();
        if (atual.errosAqui >= 2 && atual.certoEl) {
          atual.pararDica?.();
          atual.pararDica = fx.pulsar(atual.certoEl);
          guia.dizer(fala ? `${fala} ${FALAS.dica}` : FALAS.dica);
        } else {
          guia.dizer(fala || umaDe(FALAS.quase, rng));
        }
      }
    }

    // ---------------- ciclo dos desafios ----------------
    async function proximo() {
      if (feitos >= total) { terminar(); return; }
      const tipo = rng.escolher(nivel.tipos);
      const mec = MECANICAS[tipo] || MECANICAS.sombra;
      const d = mec.gerar(nivel, faixa, rng, estado);
      const reaproveitar = mec.persistente && cena && cena.tipo === tipo && cena.chave === d.chave;

      if (!reaproveitar) {
        if (raiz.childElementCount) {
          raiz.classList.add('trocando');
          await aguardar(130);
          if (!vivo) return;
          cena?.inst.destruir?.();
          raiz.replaceChildren();
          raiz.classList.remove('trocando');
        }
        raiz.dataset.tipo = tipo;
        atual = { d, errosAqui: 0, certoEl: null, pararDica: null };
        cena = { tipo, chave: d.chave, persistente: !!mec.persistente, mec, inst: mec.montar(api, d) };
      } else {
        atual = { d, errosAqui: 0, certoEl: null, pararDica: null };
        cena.inst.novo(d);
      }
      marcarAlvos(d);
      cena.inst.ajustar?.();
      requestAnimationFrame(() => { if (vivo) cena?.inst.ajustar?.(); });

      guia.instrucao(d.fala);
      travado = false;
      raiz.dataset.desafio = String(feitos + 1);
      raiz.dataset.estado = 'jogando';
      // a frase de ensino anterior termina antes da instrução nova (os alvos já respondem)
      await api.esperarFala();
      if (!vivo || atual?.d !== d || travado) return;
      if (cena.inst.apresentar) cena.inst.apresentar(d);
      else guia.dizer(d.fala);
    }

    function terminar() {
      const estrelas = errosTotais <= 1 ? 3 : errosTotais <= 3 ? 2 : 1;
      depois(300, () => ctx.concluir({ estrelas, extra: { erros: errosTotais } }));
    }

    ctx.progresso(0, total);
    depois(30, proximo);

    return {
      destruir() {
        vivo = false;
        timers.forEach(clearTimeout);
        timers.clear();
        window.removeEventListener('resize', aoRedimensionar);
        palco.removeEventListener('pointerdown', aoApertar);
        pararSons();
        cena?.inst.destruir?.();
        temporarios.forEach((e) => { e.getAnimations?.().forEach((a) => a.cancel()); e.remove(); });
        temporarios.clear();
      },
    };
  },
};
