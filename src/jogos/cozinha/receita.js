// Atividade "Receita para fazer junto": receitas de verdade em passos ilustrados.
// Sempre começa lavando as mãos; faca, liquidificador e palito são "com um adulto" (selo no cartão e fala).
//   tocar — 3–4 anos: o passo aparece grande; toca nele para fazer (animação) e passa para o próximo.
//   qual  — "O que vem agora?": o passo certo e 1 ou 2 que vêm depois (errar = "Ainda não! Isso vem depois.").
//   ordem — 7–8 anos: todos os passos embaralhados, com o texto escrito; toca na ordem certa.
// Cada passo vale um desafio. No fim: o prato pronto, a Ivy de cozinheira e "Agora faz de verdade com
// alguém da família!".

import { el, aoTocar } from '../../core/ui.js';
import { som } from '../../core/som.js';
import { RECEITAS } from './dados.js';
import { FALAS_COZINHA as F } from './falas.js';
import { figura, personagem, seloAdulto, voar, ajustarGrade, deitado } from './comum.js';

function receitaDoNivel(nivel, rng, estado) {
  if (nivel.receita && nivel.receita !== 'sorteio') return nivel.receita;
  estado.receita ||= rng.escolher(Object.keys(RECEITAS));
  return estado.receita;
}

export function criarReceita(api) {
  const { nivel, faixa, rng, raiz, temporarios } = api;
  const chave = receitaDoNivel(nivel, rng, api.estado);
  const R = RECEITAS[chave];
  const passos = [...R.passos]; // cópia: passos com o mesmo `livre` podem trocar de lugar (queijo ou salada primeiro)
  const modo = ['tocar', 'qual', 'ordem'].includes(nivel.modo) ? nivel.modo : 'qual';
  const escrever = modo === 'ordem' || faixa >= 2;
  if (!nivel.receita || nivel.receita === 'sorteio') api.definirTotal(passos.length);

  const feitosEl = el('div.coz-feitos');
  const topo = el('div.coz-rec-topo', el('div.coz-rec-prato', pratoPronto(R, 'mini')), el('div.coz-rec-nome', R.nome));
  const palcoPasso = el('div.coz-passo-palco');
  const cena = el('div.coz-cena.coz-cena-receita', topo, feitosEl, palcoPasso);
  const opcoes = el('div.coz-passos');
  const lado = el('div.coz-lado', opcoes);
  const layout = el('div.coz-layout', { classe: `coz-rec-${modo}` }, cena, lado);
  raiz.append(layout);

  let i = 0;            // passo atual
  let iniciou = false;
  let cartaoAtual = null;

  // os números dos passos já feitos (tirinha no alto)
  const slots = passos.map((p, k) => { const sl = el('div.coz-slot', el('span.coz-slot-n', String(k + 1))); feitosEl.append(sl); return sl; });

  function cartaoPasso(p, k, { grande = false } = {}) {
    const figs = el('div.coz-passo-figs', ...p.figuras.map((n) => figura(n)));
    const c = el('button.opcao.coz-passo', { type: 'button', classe: grande ? 'grande' : '', 'aria-label': p.curto, dados: { passo: String(k), acao: p.acao } },
      figs,
      p.adulto ? seloAdulto() : null,
      escrever || grande ? el('div.coz-passo-texto', p.curto) : null,
    );
    return c;
  }

  // ---------------- cenas (uma só: a receita inteira) ----------------
  function cena_() {
    const partes = [];
    if (!iniciou) { partes.push(R.intro); iniciou = true; }
    if (modo === 'tocar') {
      mostrarPassoGrande(partes);
    } else if (modo === 'qual') {
      if (!palcoPasso.childElementCount) palcoPasso.append(personagem('ivy_chef', 'coz-chef'));
      montarOpcoesQual();
      partes.push(i === 0 ? F.qualPrimeiro : F.qualAgora);
      api.falar(partes);
    } else {
      if (!palcoPasso.childElementCount) palcoPasso.append(personagem('ivy_chef', 'coz-chef'));
      if (!opcoes.childElementCount) {
        rng.embaralhar(passos.map((p, k) => k)).forEach((k) => opcoes.append(ligar(cartaoPasso(passos[k], k))));
        ajustar();
        [...opcoes.children].forEach((c, n) => api.ctx.fx.entrar(c, n * 50));
      }
      partes.push(F.ordem);
      api.falar(partes);
    }
    marcar();
  }

  function ligar(c) {
    aoTocar(c, () => tocar(c), { som: null, imediato: true });
    return c;
  }

  function mostrarPassoGrande(partes) {
    palcoPasso.replaceChildren();
    const p = passos[i];
    cartaoAtual = ligar(cartaoPasso(p, i, { grande: true }));
    const dedo = el('div.coz-toca', '👆');
    palcoPasso.append(cartaoAtual, dedo);
    api.ctx.fx.entrar(cartaoAtual, 0);
    partes.push(p.texto);
    if (i === 0) partes.push(F.tocaParaFazer);
    api.falar(partes, { instrucao: p.texto });
  }

  function montarOpcoesQual() {
    opcoes.replaceChildren();
    const depois = passos.map((_, k) => k).filter((k) => k > i);
    const n = Math.max(1, Math.min(nivel.opcoes || 2, passos.length - i));
    const ks = rng.embaralhar([i, ...rng.amostra(depois, n - 1)]);
    ks.forEach((k) => opcoes.append(ligar(cartaoPasso(passos[k], k))));
    ajustar();
    [...opcoes.children].forEach((c, m) => api.ctx.fx.entrar(c, m * 60));
  }

  // ---------------- toques ----------------
  function alvoCerto() {
    if (modo === 'tocar') return cartaoAtual;
    return opcoes.querySelector(`.coz-passo[data-passo="${i}"]:not(.usada)`);
  }
  function marcar() { api.marcar(alvoCerto()); }

  async function tocar(c) {
    if (!api.livre() || c.classList.contains('usada') || c.classList.contains('errada')) return;
    let k = Number(c.dataset.passo);
    if (k > i && passos[k].livre && passos.slice(i, k).every((p) => p.livre === passos[k].livre)) {
      // as duas ordens valem: este passo passa a ser o da vez
      const outro = alvoCerto();
      [passos[i], passos[k]] = [passos[k], passos[i]];
      if (outro) outro.dataset.passo = String(k);
      c.dataset.passo = String(i);
      k = i;
    }
    if (k !== i) {
      api.errou(c, i === 0 ? F.maosPrimeiro : F.aindaNao, { apagar: modo === 'qual' });
      return;
    }
    const p = passos[i];
    c.classList.add('usada');
    delete c.dataset.certa;
    const fim = i === passos.length - 1;
    // fala: o próprio passo (ensina), o "com um adulto" e, na vitamina, o "não precisa de açúcar"
    const fala = [];
    if (modo !== 'tocar') fala.push(p.texto);
    else if (p.adulto) fala.push(F.comAdulto);
    if (R.extra && R.extra.depois === p.id) fala.push(R.extra.texto);
    animar(c, p.acao);
    som.tocar(p.acao === 'lavar' ? 'agua' : 'pop');
    i++;
    api.acertou(c, { fala: fala.length ? fala : null, fim });
    // vai para a tirinha de passos feitos
    const slot = slots[k];
    await voar(c, slot, temporarios, { dur: 340, figuraNome: p.figuras[0] });
    if (!api.vivo()) return;
    slot.classList.add('feito');
    slot.append(figura(p.figuras[0], 'coz-slot-fig'));
    api.ctx.fx.pular(slot);
    if (fim) return;
    if (modo === 'tocar') {
      await api.aguardar(60);
      if (!api.vivo()) return;
      // espera a fala do "com um adulto"/extra antes de apresentar o próximo passo
      if (fala.length) await api.ctx.voz.terminar();
      if (!api.vivo()) return;
      mostrarPassoGrande([]);
      marcar();
    } else if (modo === 'qual') {
      montarOpcoesQual();
      api.falarDepois(F.qualAgora, { instrucao: F.qualAgora });
      marcar();
    } else {
      c.remove();
      opcoes.querySelectorAll('.errada').forEach((x) => x.classList.remove('errada'));
      ajustar();
      marcar();
    }
  }

  /** animação curta do passo (água, faca do adulto, liquidificador…) */
  function animar(c, acao) {
    const efeitos = {
      lavar: () => { for (let n = 0; n < 7; n++) { const g = el('span.coz-gota'); g.style.left = `${15 + n * 11}%`; g.style.animationDelay = `${n * 60}ms`; c.append(g); } },
      cortar: () => c.classList.add('coz-anim-cortar'),
      bater: () => c.classList.add('coz-anim-bater'),
      misturar: () => c.classList.add('coz-anim-misturar'),
      descascar: () => c.classList.add('coz-anim-misturar'),
      por: () => c.classList.add('coz-anim-por'),
      servir: () => { const r = c.getBoundingClientRect(); api.ctx.fx.confete(r.left + r.width / 2, r.top + r.height / 2, { quantidade: 40 }); },
    };
    (efeitos[acao] || efeitos.por)();
  }

  function ajustar() {
    const r = raiz.getBoundingClientRect();
    if (!r.width) return;
    const larg = deitado(raiz);
    layout.classList.toggle('deitado', larg);
    if (modo === 'tocar') return;
    const n = opcoes.childElementCount || 1;
    const rc = cena.getBoundingClientRect();
    const W = larg ? r.width - rc.width - 14 : r.width - 8;
    const H = larg ? r.height - 10 : r.height - rc.height - 20;
    ajustarGrade(opcoes, n, W, H, { max: modo === 'ordem' ? 150 : 170, gap: 10, min: 96 });
  }

  return {
    cena: cena_,
    ajustar,
    alvoCerto,
    continua: () => true,
    async encerrar() {
      // o prato pronto e a Ivy cozinheira: "Agora faz de verdade com alguém da família!"
      const final = el('div.coz-final',
        el('div.coz-final-cartao',
          personagem('ivy_chef', 'coz-final-ivy'),
          el('div.coz-final-prato', pratoPronto(R)),
          el('div.coz-final-texto', 'Agora faz de verdade com alguém da família!'),
        ));
      palcoPasso.querySelector('.coz-toca')?.remove();
      raiz.append(final);
      api.ctx.fx.entrar(final.firstChild, 0);
      som.tocar('vitoria');
      const pular = new Promise((ok) => final.addEventListener('pointerdown', ok, { once: true }));
      const falas = api.falar([R.fim, F.fazDeVerdade], { instrucao: false });
      await Promise.race([falas.then(() => api.aguardar(500)), api.aguardar(900).then(() => pular)]);
    },
    destruir() {},
  };
}

/** o prato pronto: a figura de base (tigela, copo, prato) com as frutas por cima */
function pratoPronto(R, classe = '') {
  const caixa = el('div.coz-pronto', { classe: `${classe} ${R.prato.espeto ? 'espeto' : ''}` }, figura(R.prato.base, 'coz-pronto-base'));
  const cima = el('div.coz-pronto-cima', ...R.prato.em_cima.map((n) => figura(n)));
  caixa.append(cima);
  return caixa;
}

criarReceita.totalDoNivel = (nivel) => {
  if (nivel.receita && nivel.receita !== 'sorteio') return RECEITAS[nivel.receita].passos.length;
  return null; // sorteio: definido ao criar (ver index.js)
};
