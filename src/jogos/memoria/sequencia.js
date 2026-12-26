// Mecânica "Sequência da Amora" (siga o mestre): 4 botões grandes com bichos e notas musicais.
// A Amora mostra uma sequência (2, 3, 4... itens) e a criança repete. Errou: a Amora mostra de novo,
// sem punição. Tocar na Amora também mostra de novo. 5 desafios.
// Cada tecla tem uma nota e um timbre próprios; a Amora toca um pouco mais depressa a cada desafio.
// Comemoração ≤ 0,9 s (pulável com um toque). Fases em raiz.dataset.fase: preparando → mostrando → ouvindo → comemorando.

import { el, aoTocar } from '../../core/ui.js';
import { imagemArte, arquivosPersonagem } from '../../core/recursos.js';
import { umaDe } from '../../dados/falas.js';
import { FALAS_MEMORIA as F } from './falas.js';
import { comemorarFala } from './util.js';

// notas bem separadas (dó, mi, sol, dó agudo) e timbres diferentes: dá para reconhecer só de ouvir
const TECLAS = [
  { bicho: 'gato', cor: '#F0508A', nota: 60, tipo: 'sino' },
  { bicho: 'pato', cor: '#FFC93C', nota: 64, tipo: 'triangle' },
  { bicho: 'sapo', cor: '#9CD66B', nota: 67, tipo: 'sine' },
  { bicho: 'peixe', cor: '#3D6FD9', nota: 72, tipo: 'sino' },
];
const COMEMORACAO = 900;   // ms, pulável com um toque
const ACELERA = 0.05;      // a cada desafio, a Amora toca 5% mais depressa (até 20%)

export function jogarSequencia(ctx, relogio) {
  const { palco, nivel, faixa, rng, som, guia, fx } = ctx;
  const { depois, aguardar } = relogio;
  const tamanhos = nivel.tamanhos;
  const total = tamanhos.length;
  const passoBase = nivel.passo || 650;
  const passoAgora = () => Math.round(passoBase * (1 - Math.min(0.2, ACELERA * feitos)));
  let feitos = 0, erros = 0;
  let seq = [], pos = 0;
  let estado = 'esperando';     // 'mostrando' | 'ouvindo' | 'esperando'
  let mostrarId = 0;

  const amoraArq = arquivosPersonagem('amora')?.base || 'assets/chars/amora.webp';
  const amoraImg = el('img.mem-amora-img', { src: amoraArq, alt: 'Amora', draggable: 'false' });
  const amora = el('button.mem-amora', { type: 'button', 'aria-label': 'Ver de novo' },
    amoraImg, el('span.mem-amora-notas', { 'aria-hidden': 'true' }, '♪'));
  const teclasEl = el('div.mem-teclas');
  const teclas = TECLAS.map((t, i) => {
    const b = el('button.mem-tecla', { type: 'button', 'aria-label': t.bicho, dados: { i: String(i) } },
      el('span.mem-tecla-luz'), imagemArte(t.bicho));
    b.style.setProperty('--cor', t.cor);
    fx.entrar(b, 150 + i * 110);
    aoTocar(b, () => tocarTecla(i), { som: null, imediato: true, intervalo: 120 });
    teclasEl.append(b);
    return b;
  });
  const raiz = el('div.mem-seq', { dados: { fase: 'preparando' } }, el('div.mem-seq-amora', amora), teclasEl);
  palco.append(raiz);
  const fase = (f) => { raiz.dataset.fase = f; };
  // as notas da Amora não brigam com a música de fundo (o núcleo devolve a música ao sair)
  ctx.musicaDeFundo?.(false);
  aoTocar(amora, () => {
    pularEl(amora);
    if (estado === 'ouvindo') { ctx.voz.parar(); mostrar(); }
  }, { som: 'latido' });

  function ajustar() {
    const r = teclasEl.getBoundingClientRect();
    const s = Math.max(84, Math.min(220, (Math.min(r.width, r.height) - 18) / 2));
    teclasEl.style.setProperty('--t', `${Math.floor(s)}px`);
  }

  function pularEl(e) { e.classList.remove('mem-pulando'); void e.offsetWidth; e.classList.add('mem-pulando'); }

  function acender(i, ms) {
    const b = teclas[i];
    b.classList.add('acesa');
    const t = TECLAS[i];
    const dur = Math.min(0.6, ms / 1000 + 0.1);
    if (t.tipo === 'sino') som.nota(t.nota, dur);
    else som.nota(t.nota, dur, { tipo: t.tipo, vol: 0.2 });
    const nota = el('span.mem-nota-voa', { 'aria-hidden': 'true' }, rng.escolher(['♪', '♫']));
    b.append(nota);
    depois(900, () => nota.remove());
    depois(ms, () => b.classList.remove('acesa'));
  }

  function marcarCerta() {
    if (!ctx.debug) return;
    teclas.forEach((b, i) => { if (estado === 'ouvindo' && i === seq[pos]) b.dataset.certa = 'sim'; else delete b.dataset.certa; });
  }

  /** a Amora toca a sequência; depois é a vez da criança */
  async function mostrar(primeira = false) {
    const id = ++mostrarId;
    estado = 'mostrando';
    fase('preparando');
    pos = 0;
    marcarCerta();
    raiz.classList.add('mostrando');
    amora.classList.add('tocando');
    await aguardar(primeira ? 600 : 350);
    const passo = passoAgora();
    fase('mostrando');
    for (let k = 0; k < seq.length; k++) {
      if (id !== mostrarId) return;
      pularEl(amora);
      acender(seq[k], passo * 0.68);
      // depois da última nota a vez da criança começa assim que a luz apaga
      await aguardar(k === seq.length - 1 ? Math.round(passo * 0.7) : passo);
    }
    if (id !== mostrarId) return;
    amora.classList.remove('tocando');
    raiz.classList.remove('mostrando');
    estado = 'ouvindo';
    fase('ouvindo');
    marcarCerta();
    guia.instrucao(`${F.seqOlhe} ${F.seqToqueAmora}`);
    if (primeira || feitos === 0) guia.dizer(F.seqSuaVez);
  }

  function tocarTecla(i) {
    if (estado !== 'ouvindo') { if (estado === 'mostrando') pularEl(amora); return; }
    acender(i, 320);
    if (i === seq[pos]) {
      pos++;
      if (pos >= seq.length) acertou();
      else marcarCerta();
      return;
    }
    // errou: sem punição; a Amora mostra de novo
    erros++;
    estado = 'esperando';
    marcarCerta();
    fx.balancar(teclas[i]);
    ctx.voz.parar();
    guia.dizer(F.seqDeNovo);
    depois(800, async () => { await ctx.voz.terminar(); if (relogio.vivo) mostrar(); }); // as notas esperam a fala
  }

  async function acertou() {
    estado = 'esperando';
    fase('comemorando');
    marcarCerta();
    feitos++;
    ctx.progresso(feitos, total);
    depois(200, () => {
      som.tocar('certo');
      teclas.forEach((b, k) => depois(k * 60, () => pularEl(b)));
      fx.estrelas(amora, { quantidade: 6 });
      guia.comemorar();
    });
    ctx.voz.parar();
    guia.dizer(umaDe(F.seqMuitoBem, rng));
    await comemorarFala(ctx, relogio, COMEMORACAO, raiz);
    proximo();
  }

  function proximo() {
    if (feitos >= total) {
      fase('fim');
      const estrelas = erros <= 1 ? 3 : erros <= 3 ? 2 : 1;
      depois(300, () => ctx.concluir({ estrelas, extra: { erros } }));
      return;
    }
    // sequência nova; na faixa 0 sem repetir a mesma tecla em seguida
    const n = tamanhos[feitos];
    seq = [];
    for (let k = 0; k < n; k++) {
      let i = rng.int(0, 3);
      if (faixa === 0 && k > 0 && i === seq[k - 1]) i = (i + 1 + rng.int(0, 2)) % 4;
      seq.push(i);
    }
    mostrar(feitos === 0);
  }

  ctx.progresso(0, total);
  guia.instrucao(F.seqOlhe);
  depois(200, () => { guia.dizer(F.seqOlhe); ajustar(); });
  depois(350, proximo);
  return { ajustar };
}
