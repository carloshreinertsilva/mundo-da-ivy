// Jogo Cozinha — "Feira e Cozinha da Ivy": alimentação saudável para 3 a 8 anos.
// Três atividades (ver niveis.js):
//   prato   — prato colorido ("comer o arco-íris"): toca e põe (3–4), metas de cores (5–8), almoço, doce de festa
//   feira   — contar frutas e legumes na cestinha da Amora; 7–8: quantos faltam, quantos ao todo, lista da receita
//   receita — receitas de verdade em passos (lavar as mãos primeiro; faca e liquidificador "com um adulto"):
//             tocar para fazer (3–4), o que vem agora? (5–6), pôr em ordem (7–8). No fim: "Agora faz de verdade
//             com alguém da família!"
// Abordagem do Guia Alimentar para a População Brasileira: comida de verdade é "de todo dia", doce é "de vez em
// quando" (tocar num doce não é erro: a Ivy explica). Sem "proibido", culpa, calorias, peso ou corpo.
// A Amora só come comida de cachorro (ração e petisco).
//
// Regras de ouro: errar não pune (balança, "quase", dica no 2º erro), alvos ≥ 72 px, sem cronômetro, 5–6
// desafios por rodada (na receita, um por passo), estrelas no fim.
//
// Motor: cada atividade monta uma "cena" (um prato, um pedido da feira, a receita) que vale uma ou mais
// unidades de progresso (um lugar do prato, um pedido, um passo). A atividade chama api.acertou(el, …)
// por unidade, api.errou(el, …) no erro e api.neutro(el, …) quando o toque não conta (doce de festa).

import { niveisDaFaixa } from './niveis.js';
import { criarPrato } from './prato.js';
import { criarFeira } from './feira.js';
import { criarReceita } from './receita.js';
import { FALAS_COZINHA } from './falas.js';

/** falas de boas-vindas que não entram na repetição da instrução */
const SO_UMA_VEZ = [FALAS_COZINHA.feiraIntro, FALAS_COZINHA.festaIntro, FALAS_COZINHA.pratoLivre];
import { FALAS, umaDe } from '../../dados/falas.js';
import { el } from '../../core/ui.js';

const PAUSA_CENA = 1000;   // ms entre o fim de uma cena e a próxima (um toque adianta)
const PULAR_APOS = 200;
const ATIVIDADES = { prato: criarPrato, feira: criarFeira, receita: criarReceita };

export default {
  falas: FALAS_COZINHA, // frases fixas: baixadas ao abrir, para soarem na hora (voz.adiantar)
  id: 'cozinha',
  nome: 'Cozinha',
  cor: '#7CC96B',
  icone: 'assets/chars/ilhas/cozinha.webp',
  iconeReserva: 'assets/art/salada.svg',
  tipo: 'rodada',
  estilo: new URL('./estilo.css', import.meta.url).href,

  niveis(faixa) { return niveisDaFaixa(faixa); },

  criar(ctx) {
    const { palco, nivel, faixa, rng, som, guia, fx } = ctx;
    const timers = new Set();
    const temporarios = new Set();
    let vivo = true;
    let feitos = 0;
    let errosTotais = 0;
    let errosAqui = 0;
    let travado = true;
    let pararDica = null;
    let adiantar = null;
    let fila = Promise.resolve(); // falas em sequência
    let atividade = null;          // { tipo, inst }
    const misturado = nivel.tipos.length > 1;

    const depois = (ms, fn) => { const t = setTimeout(() => { timers.delete(t); if (vivo) fn(); }, ms); timers.add(t); return t; };
    const aguardar = (ms) => new Promise((r) => { const t = setTimeout(() => { timers.delete(t); r(); }, ms); timers.add(t); });

    const raiz = el('div.coz-raiz');
    palco.append(raiz);
    const aoApertar = () => adiantar?.();
    palco.addEventListener('pointerdown', aoApertar);

    // total de unidades da rodada: a receita tem um por passo; o prato com metas soma os lugares dos pratos
    let total = nivel.desafios || 5;
    const estado = {}; // memória entre cenas (cores já usadas, frutas já pedidas…)

    // tocar na Ivy repete a instrução INTEIRA (todos os pedaços), não só o último
    const aoTocarAntes = guia.aoTocar;
    function instruir(todas, figura) {
      // as boas-vindas da rodada não entram na repetição
      const partes = todas.length > 1 ? todas.filter((t) => !SO_UMA_VEZ.includes(t)) : todas;
      const ultima = partes[partes.length - 1];
      guia.instrucao(ultima, { figura });
      if (partes.length < 2) { guia.aoTocar = aoTocarAntes; return; }
      guia.aoTocar = () => {
        if (guia.instrucaoAtual !== ultima) { guia.aoTocar = aoTocarAntes; return guia.instrucaoAtual ? guia.repetir() : undefined; }
        api.falar(partes, { figura, instrucao: false });
      };
    }

    const api = {
      ctx, nivel, faixa, rng, raiz, temporarios, depois, aguardar, misturado, estado,
      debug: !!ctx.debug,
      vivo: () => vivo,
      livre: () => vivo && !travado,
      restante: () => total - feitos,
      definirTotal(n) { total = n; ctx.progresso(feitos, total); },
      /** fala os pedaços em sequência (cada um é uma frase gravável); tocar na Ivy repete todos */
      falar(partes, { figura, instrucao = true, figuraInstrucao } = {}) {
        const lista = (Array.isArray(partes) ? partes : [partes]).filter(Boolean);
        if (!lista.length) return fila;
        if (instrucao) instruir(typeof instrucao === 'string' ? [instrucao] : lista, figuraInstrucao ?? figura);
        ctx.voz.parar();
        const minha = (fila = Promise.resolve().then(async () => {
          for (const p of lista) {
            if (!vivo || fila !== minha) return;
            await guia.dizer(p, { figura });
          }
        }));
        return minha;
      },
      /** como falar(), mas espera o elogio que está tocando; se a criança já seguiu adiante (outra fala), desiste */
      async falarDepois(partes, opcoes = {}) {
        instruir([typeof opcoes.instrucao === 'string' ? opcoes.instrucao : partes].flat(), opcoes.figuraInstrucao ?? opcoes.figura);
        const antes = fila;
        await ctx.voz.terminar();
        if (vivo && !travado && fila === antes) await api.falar(partes, opcoes);
      },
      /** marca a resposta certa para os testes (?debug); `tambem`: outras que também valem agora */
      marcar(alvo, tambem = []) {
        if (!ctx.debug) return;
        raiz.querySelectorAll('[data-certa]').forEach((e) => { if (e !== alvo) delete e.dataset.certa; });
        raiz.querySelectorAll('[data-tambem]').forEach((e) => delete e.dataset.tambem);
        if (alvo) alvo.dataset.certa = 'sim';
        tambem.forEach((e) => { if (e !== alvo) e.dataset.tambem = 'sim'; });
      },
      /** uma unidade feita. fim: a cena acabou (o motor comemora e passa para a próxima) */
      acertou(alvo, { fala, fim = false, figura } = {}) {
        pararDica?.(); pararDica = null;
        errosAqui = 0;
        feitos++;
        ctx.progresso(feitos, total);
        som.tocar('certo');
        if (alvo) fx.estrelas(alvo, { quantidade: fim ? 8 : 5 });
        if (fala) api.falar(fala, { figura, instrucao: false });
        if (fim || feitos >= total) {
          travado = true;
          guia.comemorar();
          raiz.dataset.estado = 'celebrando';
          depois(60, () => fimDeCena());
        }
      },
      errou(alvo, fala, { apagar = true } = {}) {
        if (!api.livre()) return;
        errosAqui++;
        errosTotais++;
        if (alvo) {
          fx.balancar(alvo);
          if (apagar) { alvo.classList.add('errada'); delete alvo.dataset.certa; }
        }
        som.tocar('erro');
        const partes = (Array.isArray(fala) ? fala : [fala || umaDe(FALAS.quase, rng)]).filter(Boolean);
        const certo = atividade?.inst.alvoCerto?.();
        if (errosAqui >= 2 && certo) {
          pararDica?.();
          pararDica = fx.pulsar(certo);
          api.falar([...partes, FALAS.dica], { instrucao: false });
        } else {
          api.falar(partes, { instrucao: false });
        }
      },
      /** toque que não conta nem como erro nem como acerto (ex.: doce de festa) */
      neutro(alvo, fala) {
        if (alvo) fx.pular(alvo);
        som.tocar('pop');
        api.falar(fala, { instrucao: false });
      },
    };

    async function fimDeCena() {
      // espera um pouco (ou um toque) e segue
      await new Promise((ok) => {
        const t0 = performance.now();
        if (!ctx.voz.ligada) adiantar = () => { if (performance.now() - t0 >= PULAR_APOS) ok(); };
        aguardar(PAUSA_CENA).then(ok);
      });
      adiantar = null;
      await ctx.voz.terminar(); // o elogio vai até o fim antes da cena nova
      if (!vivo) return;
      if (feitos >= total) { await terminar(); return; }
      novaCena();
    }

    async function novaCena() {
      const tipo = rng.escolher(nivel.tipos);
      const reaproveitar = atividade && atividade.tipo === tipo && atividade.inst.continua?.();
      if (!reaproveitar) {
        if (raiz.childElementCount) {
          raiz.classList.add('trocando');
          await aguardar(130);
          if (!vivo) return;
          atividade?.inst.destruir?.();
          raiz.replaceChildren();
          raiz.classList.remove('trocando');
        }
        raiz.dataset.tipo = tipo;
        atividade = { tipo, inst: ATIVIDADES[tipo](api) };
      }
      errosAqui = 0;
      pararDica?.(); pararDica = null;
      raiz.dataset.desafio = String(feitos + 1);
      raiz.dataset.estado = 'jogando';
      travado = false;
      atividade.inst.cena();
      requestAnimationFrame(() => { if (vivo) atividade?.inst.ajustar?.(); });
    }

    async function terminar() {
      travado = true;
      // fecho da atividade (a receita mostra o prato pronto e "faz de verdade com alguém da família")
      if (atividade?.inst.encerrar) {
        await Promise.race([atividade.inst.encerrar(), aguardar(ctx.voz.ligada ? 12000 : 6500)]);
        if (!vivo) return;
      }
      const estrelas = errosTotais <= 1 ? 3 : errosTotais <= 3 ? 2 : 1;
      depois(250, () => ctx.concluir({ estrelas, extra: { erros: errosTotais } }));
    }

    const aoRedimensionar = () => atividade?.inst.ajustar?.();
    window.addEventListener('resize', aoRedimensionar);
    const ro = new ResizeObserver(aoRedimensionar);
    ro.observe(raiz);

    // a receita define o total pelos passos; o prato com metas, pelos lugares dos pratos
    if (nivel.tipos.length === 1) {
      const t = ATIVIDADES[nivel.tipos[0]].totalDoNivel?.(nivel, faixa);
      if (t) total = t;
    }
    ctx.progresso(0, total);
    depois(30, novaCena);

    return {
      destruir() {
        vivo = false;
        guia.aoTocar = aoTocarAntes;
        timers.forEach(clearTimeout);
        timers.clear();
        window.removeEventListener('resize', aoRedimensionar);
        ro.disconnect();
        palco.removeEventListener('pointerdown', aoApertar);
        pararDica?.();
        atividade?.inst.destruir?.();
        temporarios.forEach((e) => { e.getAnimations?.().forEach((a) => a.cancel()); e.remove(); });
        temporarios.clear();
      },
    };
  },
};
