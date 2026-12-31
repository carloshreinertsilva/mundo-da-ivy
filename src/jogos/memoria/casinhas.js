// Mecânica "Onde estava?": 3 a 6 bichos entram andando nas casinhas; a criança olha e toca em "pronto!"
// (ou numa casinha) quando decorou — sem toque, as portas fecham sozinhas depois de `olhar` ms. A Ivy
// pergunta "Onde está o gato?". Acertou: a porta abre e o bicho acena. Errou: a porta abre um instante e
// mostra quem mora ali (ajuda a lembrar). No 2º erro a casinha certa pulsa. 5 desafios (na faixa 2, dois
// bichos por desafio). Portas fecham em ≤ 0,6 s; comemoração ≤ 1,1 s, pulável com um toque.
// Fases (em raiz.dataset.fase, usadas pelo roteiro de teste): olhando → fechando → pergunta → comemorando.

import { el, aoTocar } from '../../core/ui.js';
import { imagemArte, rotuloArte } from '../../core/recursos.js';
import { ARTE } from '../../dados/arte.js';
import { FALAS, umaDe } from '../../dados/falas.js';
import { FALAS_MEMORIA as F, maiuscula } from './falas.js';
import { BICHOS } from './conteudo.js';

// destes só há gravação de "Cadê o gato?" (dos outros, "Onde está...?")
const SO_CADE = ['gato', 'galinha', 'sapo', 'baleia'];
import { caber, svgCasinha, comemorarFala, criarSinal, SVG_PRONTO } from './util.js';

const CORES_CASA = ['#FFC93C', '#8FD8E8', '#9CD66B', '#F7A8C8', '#C9B2E6', '#F2D49B'];
const PROPORCAO = 1.15;      // altura/largura da casinha
const PASSO_PORTA = 30;      // ms entre uma porta e a próxima
const PORTA_FECHA = 380;     // ms (a transição do CSS é .36 s)
const COMEMORACAO = 850;    // ms, pulável com um toque
const CHEGADA = 650;         // ms da caminhada de cada bicho até a porta

export function jogarCasinhas(ctx, relogio) {
  const { palco, nivel, rng, som, guia, fx } = ctx;
  const { depois, aguardar } = relogio;
  const total = nivel.desafios || 5;
  let feitos = 0, erros = 0;
  let atual = null;     // { casas: [{ el, bicho, porta, aberta }], perguntas: [i...], k, errosAqui, pararDica, sinal }
  let travado = true;
  let recentes = [];

  const raiz = el('div.jogo-layout.mem-casinhas', { dados: { fase: 'inicio' } });
  const cena = el('div.jogo-cena.mem-vila');
  const ruaEl = el('div.mem-rua');
  cena.append(ruaEl);
  const pronto = el('button.botao.grande.grama.mem-pronto', { type: 'button', 'aria-label': F.pronto },
    el('span.mem-pronto-icone', { html: SVG_PRONTO }), el('span', F.pronto));
  const rodape = el('div.mem-rodape.mem-rodape-casas', pronto);
  raiz.append(cena, rodape);
  palco.append(raiz);

  const fase = (f) => { raiz.dataset.fase = f; };
  aoTocar(pronto, () => atual?.sinal.disparar(), { som: 'pop', imediato: true });
  aoTocar(cena, () => { if (raiz.dataset.fase === 'olhando') atual?.sinal.disparar(); }, { som: null, imediato: true });

  function ajustar() {
    if (!atual) return;
    const r = cena.getBoundingClientRect();
    const W = Math.max(120, r.width - 28), H = Math.max(100, r.height - 28);
    const { s, cols } = caber(atual.casas.length, W, H, { max: 210, min: 80, folga: 0.16, proporcao: PROPORCAO });
    ruaEl.style.setProperty('--s', `${s}px`);
    ruaEl.style.gridTemplateColumns = `repeat(${cols}, var(--s))`;
  }

  const comArtigo = (nome) => `${ARTE[nome]?.artigo || 'o'} ${rotuloArte(nome)}`;

  function porta(c, aberta) {
    c.aberta = aberta;
    c.el.classList.toggle('fechada', !aberta);
  }

  async function proximo() {
    if (feitos >= total) { terminar(); return; }
    if (ruaEl.childElementCount) {
      raiz.classList.add('trocando');
      await aguardar(150);
      raiz.classList.remove('trocando');
    }
    travado = true;
    const bichos = rng.amostra(BICHOS.filter((b) => !recentes.includes(b)), nivel.casas);
    recentes = bichos;
    const cores = rng.embaralhar(CORES_CASA);
    const d = { casas: [], perguntas: [], k: 0, errosAqui: 0, pararDica: null, sinal: criarSinal() };
    atual = d;
    ruaEl.replaceChildren();
    bichos.forEach((bicho, i) => {
      const portaEl = el('div.mem-porta', el('span.mem-macaneta'));
      const morador = el('div.mem-morador', el('div.mem-anda', imagemArte(bicho)));
      // cada bicho chega andando de um lado (alterna), um pouco depois da casinha aparecer
      morador.style.setProperty('--de', i % 2 ? '1' : '-1');
      morador.style.setProperty('--atraso', `${120 + i * 90}ms`);
      const b = el('button.mem-casa.chegando', { type: 'button', 'aria-label': 'casinha' },
        el('div.mem-casa-fundo', { html: svgCasinha(cores[i % cores.length]) }),
        morador,
        el('div.mem-vao', portaEl));
      fx.entrar(b, 40 + i * 70);
      depois(120 + i * 90 + CHEGADA + 50, () => b.classList.remove('chegando'));
      const c = { el: b, bicho, aberta: true };
      aoTocar(b, () => responder(c), { som: null, imediato: true });
      d.casas.push(c);
      ruaEl.append(b);
    });
    d.perguntas = rng.amostra(d.casas.map((_, i) => i), Math.min(nivel.perguntas || 1, d.casas.length));
    ajustar();
    relogio.quadro(ajustar);

    // 1) olhar: "pronto!" (ou tocar numa casinha) fecha as portas na hora
    pronto.classList.remove('escondido');
    fx.entrar(pronto, 200);
    fase('olhando');
    guia.instrucao(`${F.casasOlhe} ${F.prontoDica}`);
    ctx.voz.parar();
    guia.dizer(feitos === 0 ? `${F.casasOlhe} ${F.prontoDica}` : F.casasOlhe);
    if (await d.sinal.esperar(relogio, bichos.length * 90 + nivel.olhar) === 'tempo') await ctx.voz.terminar();
    if (atual !== d) return;

    // 2) as portas fecham depressa, uma atrás da outra
    fase('fechando');
    pronto.classList.add('escondido');
    d.casas.forEach((c, i) => { c.el.classList.remove('chegando'); depois(i * PASSO_PORTA, () => { porta(c, false); som.tocar('virar'); }); });
    await aguardar((d.casas.length - 1) * PASSO_PORTA + PORTA_FECHA);
    if (atual !== d) return;
    perguntar(d);
  }

  function perguntar(d) {
    const alvo = d.casas[d.perguntas[d.k]];
    d.errosAqui = 0;
    d.casas.forEach((c) => { c.el.setAttribute('aria-label', 'casinha'); delete c.el.dataset.certa; });
    if (ctx.debug) alvo.el.dataset.certa = 'sim';
    const pergunta = `${d.k > 0 ? F.eAgora + ' ' : ''}${SO_CADE.includes(alvo.bicho) ? F.cade : F.ondeEsta} ${comArtigo(alvo.bicho)}?`;
    guia.instrucao(pergunta);
    ctx.voz.parar();
    guia.dizer(pergunta);
    travado = false;
    fase('pergunta');
  }

  async function responder(c) {
    const d = atual;
    if (travado || !d || c.aberta || c.espiando) return;
    const alvo = d.casas[d.perguntas[d.k]];
    if (c === alvo) {
      travado = true;
      fase('comemorando');
      d.pararDica?.(); d.pararDica = null;
      delete c.el.dataset.certa;
      porta(c, true);
      c.el.classList.remove('certa'); void c.el.offsetWidth;
      c.el.classList.add('certa');       // a porta abre e o bicho acena
      som.tocar('abrir');
      depois(200, () => { som.tocar('certo'); fx.estrelas(c.el, { quantidade: 6 }); });
      guia.comemorar();
      ctx.voz.parar();
      d.k++;
      const fim = d.k >= d.perguntas.length;
      if (fim) { feitos++; ctx.progresso(feitos, total); }
      guia.dizer(`${umaDe(FALAS.acertos, rng)} ${maiuscula(rotuloArte(c.bicho))}!`);
      await comemorarFala(ctx, relogio, fim ? COMEMORACAO : 800, raiz);
      if (atual !== d) return;
      if (fim) proximo(); else perguntar(d);
    } else {
      // errou: a porta abre um instante e mostra quem mora ali
      erros++; d.errosAqui++;
      c.espiando = true;
      porta(c, true);
      c.el.classList.add('espiada');
      fx.balancar(c.el);
      som.tocar('erro');
      ctx.voz.parar();
      if (d.errosAqui >= 2) { d.pararDica = fx.pulsar(alvo.el); guia.dizer(FALAS.dica); }
      else guia.dizer(`${maiuscula(rotuloArte(c.bicho))}! ${umaDe(FALAS.quase, rng)}`);
      depois(1100, () => {
        c.espiando = false;
        c.el.classList.remove('espiada');
        if (atual === d) porta(c, false);
      });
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
