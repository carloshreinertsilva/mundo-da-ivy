// Revoada de balões com letras (mecânica "Estoura a letra" e "Estoura as letras da palavra").
// Os balões sobem devagar em faixas (sem se encostar), somem lá em cima e outros nascem embaixo.
// Sem pressa: sempre há balões certos subindo. Quem decide se o toque é certo é o jogo (index.js).
// Cada faixa do céu tem a sua velocidade (uns balões mais lentos, outros mais ligeiros) e, de vez em
// quando, passa um balão dourado de bônus: tocar nele solta estrelinhas (não conta acerto nem erro).
// Se o céu muda de tamanho (girou a tela), a revoada é refeita dentro do céu novo.
//
//   const r = criarRevoada(area, { rng, faixa, debug, letraVisual, sortear, ehCerta, aoTocarBalao, aoBonus });
//   r.iniciar(); r.atualizarAlvo(); r.estourar(b); r.balancar(b); r.dica(true); r.destruir();

import { el, aoTocar } from '../../core/ui.js';
import { CORES_BALAO } from './letras.js';

const DURACAO = [12, 10, 9];
const ESTRELA = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 6 L39.6 23.4 L58 25.2 L44 37.6 L48.2 56 L32 46.4 L15.8 56 L20 37.6 L6 25.2 L24.4 23.4 Z" fill="#fff" stroke="#3B2440" stroke-width="4" stroke-linejoin="round"/></svg>`; // segundos para atravessar a área, por faixa (devagar para os pequenos)

const CORDINHA = `<svg viewBox="0 0 20 60" preserveAspectRatio="none" aria-hidden="true"><path d="M10 0 Q2 15 10 30 Q18 45 10 60" fill="none" stroke="#3B2440" stroke-width="2.5" stroke-linecap="round"/></svg>`;

export function criarRevoada(area, opcoes) {
  const { rng, faixa = 0, debug = false, letraVisual, sortear, ehCerta, aoTocarBalao, aoBonus } = opcoes;
  let inicio = 0, teveOuro = false, iniciado = false;
  let W = 0, H = 0, s = 90, faixas = [], larguraFaixa = 0;
  let baloes = [];
  const timers = new Set();
  let raf = 0, ultimo = 0, vivo = true, rodando = false, comDica = false;
  let corVez = rng.int(0, CORES_BALAO.length - 1);

  function medir() {
    const r = area.getBoundingClientRect();
    W = Math.max(160, r.width); H = Math.max(160, r.height);
    s = Math.round(Math.max(78, Math.min(124, W / 3.6, H / 3.3)));
    const n = Math.max(2, Math.floor(W / (s * 1.14)));
    larguraFaixa = W / n;
    const velhas = faixas;
    faixas = Array.from({ length: n }, (_, i) => ({
      i,
      // velocidades bem diferentes entre as faixas (cada faixa tem a sua: ninguém alcança ninguém)
      vel: (H + s * 1.6) / DURACAO[faixa] * (0.7 + rng() * 0.65),
      livreEm: velhas[i]?.livreEm ?? 0,
    }));
    area.style.setProperty('--balao', `${s}px`);
  }

  function certasNaTela() { return baloes.filter((b) => !b.estourado && !b.ouro && ehCerta(b.letra)).length; }

  function criarBalao(faixaIdx, y, { ouro = false } = {}) {
    const f = faixas[faixaIdx];
    const precisa = certasNaTela() < 2;
    const letra = ouro ? null : sortear(precisa || rng.chance(0.35));
    const cor = CORES_BALAO[corVez++ % CORES_BALAO.length];
    const btn = el('button.let-balao', { type: 'button', 'aria-label': ouro ? 'balão dourado' : `balão ${letra}` },
      el('span.let-balao-corpo', ouro ? el('span.let-estrela', { html: ESTRELA }) : letraVisual(letra)),
      el('span.let-balao-no'));
    if (ouro) {
      btn.classList.add('let-balao-ouro');
      if (debug) btn.dataset.bonus = 'sim';
    } else {
      btn.style.setProperty('--cor-balao', cor.fundo);
      btn.style.setProperty('--cor-letra', cor.letra);
    }
    btn.style.animationDelay = `-${(rng() * 3).toFixed(2)}s`;
    const wrap = el('div.let-balao-voo', btn, el('span.let-cordinha', { html: CORDINHA }));
    const folga = Math.max(0, larguraFaixa - s);
    const x = faixaIdx * larguraFaixa + folga / 2 + (rng() - 0.5) * folga * 0.7;
    const b = { wrap, btn, faixa: faixaIdx, x, y, vel: f.vel, letra, ouro, estourado: false };
    wrap.style.transform = `translate(${x}px, ${y}px)`;
    aoTocar(btn, () => {
      if (b.estourado || !rodando) return;
      if (b.ouro) { const c = centro(b); estourar(b); aoBonus?.(b, c); return; }
      aoTocarBalao(b);
    }, { som: null, imediato: true });
    marcar(b);
    area.append(wrap);
    baloes.push(b);
    return b;
  }

  function marcar(b) {
    const certa = !b.estourado && !b.ouro && ehCerta(b.letra);
    if (debug) { if (certa) b.btn.dataset.certa = 'sim'; else delete b.btn.dataset.certa; }
    b.btn.classList.toggle('fx-pulsar', comDica && certa);
  }

  function povoar() {
    // começa com o céu já cheio, em alturas escalonadas
    const ordem = rng.embaralhar(faixas.map((f) => f.i));
    const passoY = s * 2.5;
    ordem.forEach((fi, k) => {
      // cada faixa começa numa altura diferente e enche para baixo, com espaço entre os balões
      let y = H * 0.1 + ((k + rng() * 0.5) / ordem.length) * passoY;
      for (; y < H - s * 0.4; y += passoY * (0.95 + rng() * 0.3)) criarBalao(fi, y);
    });
    garantirCertaNoMeio();
  }

  /** troca a letra de um balão (sem mexer na posição) */
  function trocarLetra(b, letra) {
    b.letra = letra;
    b.btn.querySelector('.let-balao-corpo').replaceChildren(letraVisual(letra));
    b.btn.setAttribute('aria-label', `balão ${letra}`);
    marcar(b);
  }
  /** logo depois de povoar, sempre há um balão certo inteiro no meio do céu (nada de só na borda) */
  function garantirCertaNoMeio() {
    const noMeio = (b) => b.y >= s * 0.7 && b.y <= H - s * 1.45;
    const vivos = baloes.filter((b) => !b.estourado && !b.ouro);
    if (vivos.some((b) => noMeio(b) && ehCerta(b.letra))) return;
    const meio = (H - s * 0.6) / 2;
    const alvo = vivos.filter(noMeio).sort((a, b) => Math.abs(a.y - meio) - Math.abs(b.y - meio))[0];
    if (alvo) trocarLetra(alvo, sortear(true));
    else trocarLetra(criarBalao(rng.int(0, faixas.length - 1), Math.max(s * 0.7, meio)), sortear(true));
  }

  function passo(t) {
    if (!vivo) return;
    const dt = Math.min(0.05, (t - (ultimo || t)) / 1000);
    ultimo = t;
    for (const b of baloes) {
      if (b.estourado) continue;
      b.y -= b.vel * dt;
      b.wrap.style.transform = `translate(${b.x}px, ${b.y}px)`;
    }
    // quem saiu por cima vai embora
    baloes = baloes.filter((b) => {
      if (b.y < -s * 1.9) { b.wrap.remove(); return false; }
      return true;
    });
    // nasce balão novo nas faixas livres
    const agora = t / 1000;
    for (const f of faixas) {
      const ultimoDaFaixa = baloes.filter((b) => b.faixa === f.i && !b.estourado).sort((a, b) => b.y - a.y)[0];
      const livre = !ultimoDaFaixa || ultimoDaFaixa.y < H - s * 1.9;
      if (!livre) continue;
      if (!f.livreEm) { f.livreEm = agora + 0.2 + rng() * 1.6; continue; }
      if (agora >= f.livreEm) {
        f.livreEm = 0;
        // um balão dourado por leva, depois de alguns segundos
        const ouro = !teveOuro && agora - inicio > 2.5 && rng.chance(0.3);
        if (ouro) teveOuro = true;
        criarBalao(f.i, H + s * 0.1, { ouro });
      }
    }
    raf = requestAnimationFrame(passo);
  }

  function estourar(b) {
    b.estourado = true;
    marcar(b);
    b.btn.classList.add('estourando');
    const t = setTimeout(() => { timers.delete(t); b.wrap.remove(); }, 420);
    timers.add(t);
    baloes = baloes.filter((x) => x !== b);
  }
  function centro(b) {
    const r = b.btn.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  return {
    get tamanho() { return s; },
    iniciar() {
      medir();
      povoar();
      rodando = true;
      iniciado = true;
      inicio = performance.now() / 1000;
      raf = requestAnimationFrame(passo);
    },
    /** o alvo mudou (soletrar): refaz as marcas e garante balões certos subindo */
    atualizarAlvo() {
      baloes.forEach(marcar);
      if (certasNaTela() === 0) {
        // troca a letra de um balão que está entrando embaixo
        const novo = baloes.filter((b) => !b.estourado).sort((a, b) => b.y - a.y)[0];
        if (novo) trocarLetra(novo, sortear(true));
      }
    },
    estourar,
    centro,
    dica(ligar) { comDica = ligar; baloes.forEach(marcar); },
    pausar() { rodando = false; },
    redimensionar() {
      if (!iniciado || !vivo) return;
      const antes = { W, H };
      const r = area.getBoundingClientRect();
      if (Math.abs(Math.max(160, r.width) - antes.W) <= 2 && Math.abs(Math.max(160, r.height) - antes.H) <= 2) return;
      // girou a tela: refaz a leva inteira dentro do céu novo (balões certos já à vista, nada fora do alcance)
      baloes.forEach((b) => b.wrap.remove());
      baloes = [];
      faixas = [];
      medir();
      if (rodando) povoar();
    },
    destruir() {
      vivo = false; rodando = false;
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      timers.clear();
      baloes.forEach((b) => b.wrap.remove());
      baloes = [];
    },
  };
}
