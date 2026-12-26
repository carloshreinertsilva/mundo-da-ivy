// Leleco vivo: o passarinho que voa em arcos suaves batendo as asas, pousa em lugares escolhidos pela
// tela e, ao ser tocado, diz "Piu!", dá uma pirueta e repete em eco a última palavra que a Ivy disse.
//
//   const leleco = criarLelecoVivo(area, {
//     pousos: () => [{ x, y, nome }],        // pés do Leleco, em px relativos à `area`
//     ceu: () => ({ x1, y1, x2, y2 }),        // retângulo onde ele passeia entre um pouso e outro
//     evitar: () => [elementos],              // ele nunca pousa cobrindo o CENTRO destes botões
//   });
//   leleco.iniciar({ de: { x, y } });         leleco.voarPara(x, y, { ms, arco })  -> Promise
//   leleco.destruir();
//
// Só o corpo dele recebe toques (um círculo menor que a imagem): fora dele, os toques passam para o que
// está embaixo. Usado na casa e na abertura.

import { criarGuia } from './guia.js';
import { som } from './som.js';
import { voz } from './voz.js';

const suave = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); // ease-in-out cúbico
const sorteio = (a, b) => a + Math.random() * (b - a);

/** "Escolhe uma brincadeira! Toca numa ilha." -> "Ilha" */
export function ultimaPalavra(frase) {
  const p = String(frase || '').replace(/[!?.,;:…"“”()]+/g, ' ').trim().split(/\s+/).filter(Boolean).pop() || '';
  return p ? p.charAt(0).toUpperCase() + p.slice(1).toLowerCase() : '';
}

export function criarLelecoVivo(area, { pousos = () => [], ceu = null, evitar = () => [], classe = '' } = {}) {
  const guia = criarGuia('leleco', { lado: 'baixo', classe: `leleco-vivo ${classe}`.trim() });
  const alvo = document.createElement('div');
  alvo.className = 'leleco-alvo';
  guia.el.append(alvo);
  const caixa = document.createElement('div');
  caixa.className = 'leleco-caixa';
  caixa.dataset.estado = 'parado';
  caixa.append(guia.el);
  area.append(caixa);

  let x = -200, y = -200, inclinacao = 0;
  let vivo = true, raf = 0, timer = 0, bater = 0, rodando = false;
  let pousoAtual = null;

  const tamanho = () => ({ w: caixa.offsetWidth || 64, h: caixa.offsetHeight || 60 });
  function colocar(nx, ny, incl = inclinacao) {
    x = nx; y = ny; inclinacao = incl;
    const { w, h } = tamanho();
    caixa.style.transform = `translate(${(x - w / 2).toFixed(1)}px, ${(y - h).toFixed(1)}px) rotate(${incl.toFixed(1)}deg)`;
  }
  function asas(ligar) {
    clearInterval(bater); bater = 0;
    if (ligar) bater = setInterval(() => guia.el.classList.toggle('piscando'), 95);
    else guia.el.classList.remove('piscando');
  }
  function animarClasse(c, ms) {
    caixa.classList.remove(c); void caixa.offsetWidth; caixa.classList.add(c);
    setTimeout(() => caixa.classList.remove(c), ms);
  }

  /** voa até (tx, ty) num arco; resolve ao pousar */
  function voarPara(tx, ty, { ms, arco } = {}) {
    cancelAnimationFrame(raf);
    const x0 = x, y0 = y;
    const dist = Math.hypot(tx - x0, ty - y0);
    const dur = ms ?? Math.max(1300, Math.min(3800, dist * 5.2));
    const alto = arco ?? Math.min(160, 40 + dist * 0.3);
    const cx = (x0 + tx) / 2, cy = Math.min(y0, ty) - alto;
    caixa.dataset.estado = 'voando';
    pousoAtual = null;
    asas(true);
    animarClasse('decolando', 260);
    return new Promise((resolve) => {
      const t0 = performance.now() + 140; // antecipação: agacha antes de sair
      const passo = (agora) => {
        if (!vivo) return resolve();
        const k = Math.max(0, Math.min(1, (agora - t0) / dur));
        const t = suave(k);
        const px = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * tx;
        const py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * ty;
        const balanco = Math.sin(k * Math.PI * 6) * 4 * (1 - Math.abs(2 * k - 1)); // sobe e desce de leve
        const vx = 2 * (1 - t) * (cx - x0) + 2 * t * (tx - cx);
        colocar(px, py + balanco, Math.max(-16, Math.min(16, vx * 0.04)));
        if (k < 1) { raf = requestAnimationFrame(passo); return; }
        colocar(tx, ty, 0);
        asas(false);
        animarClasse('pousando', 420);
        resolve();
      };
      raf = requestAnimationFrame(passo);
    });
  }

  /** a caixa do Leleco pousado em (px, py) cobriria o centro de algum botão? */
  function cobreBotao(px, py) {
    const { w, h } = tamanho();
    const ra = area.getBoundingClientRect();
    const caixaTela = { x1: ra.left + px - w / 2, x2: ra.left + px + w / 2, y1: ra.top + py - h, y2: ra.top + py };
    return evitar().some((b) => {
      const r = b.getBoundingClientRect();
      if (!r.width) return false;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      return cx > caixaTela.x1 - 6 && cx < caixaTela.x2 + 6 && cy > caixaTela.y1 - 6 && cy < caixaTela.y2 + 6;
    });
  }
  function pousosValidos() {
    const W = area.clientWidth, H = area.clientHeight;
    const { w, h } = tamanho();
    return pousos().filter((p) => p && p.x - w / 2 >= 0 && p.x + w / 2 <= W && p.y - h >= 0 && p.y <= H && !cobreBotao(p.x, p.y));
  }
  function pontoNoCeu() {
    const W = area.clientWidth, H = area.clientHeight;
    const c = ceu?.() || { x1: W * 0.1, y1: H * 0.06, x2: W * 0.9, y2: H * 0.35 };
    return { x: sorteio(c.x1, c.x2), y: sorteio(c.y1, c.y2) };
  }

  async function ciclo() {
    if (!vivo || !rodando) return;
    const opcoes = pousosValidos();
    // às vezes dá uma volta pelo céu antes de pousar
    if (!opcoes.length || Math.random() < 0.45) {
      const p = pontoNoCeu();
      await voarPara(p.x, p.y);
      if (!vivo || !rodando) return;
    }
    const lista = pousosValidos();
    const escolha = lista.filter((p) => p.nome !== pousoAtual?.nome);
    const destino = (escolha.length ? escolha : lista)[Math.floor(Math.random() * (escolha.length || lista.length))];
    if (destino) {
      await voarPara(destino.x, destino.y);
      if (!vivo || !rodando) return;
      pousoAtual = destino;
      caixa.dataset.estado = 'pousado';
      caixa.dataset.pouso = destino.nome || '';
    }
    timer = setTimeout(ciclo, destino ? sorteio(4000, 8500) : 300);
  }

  const api = {
    el: caixa,
    guia,
    get estado() { return caixa.dataset.estado; },
    voarPara,
    colocar: (px, py) => colocar(px, py, 0),
    /** começa a passear (de: ponto de partida, normalmente fora da tela) */
    iniciar({ de = null, atrasoMs = 600 } = {}) {
      rodando = true;
      if (de) colocar(de.x, de.y, 0);
      clearTimeout(timer);
      timer = setTimeout(ciclo, atrasoMs);
    },
    /** recalcula o pouso atual (a tela mudou de tamanho) */
    reacomodar() {
      if (!pousoAtual) return;
      const novo = pousos().find((p) => p.nome === pousoAtual.nome);
      if (novo && !cobreBotao(novo.x, novo.y)) { colocar(novo.x, novo.y, 0); pousoAtual = novo; }
      else { clearTimeout(timer); timer = setTimeout(ciclo, 50); }
    },
    pirueta() { animarClasse('pirueta', 900); },
    /** "Piu!" + pirueta + eco da última palavra da Ivy */
    piu() {
      som.tocar('piu');
      api.pirueta();
      asas(true); setTimeout(() => { if (vivo && caixa.dataset.estado !== 'voando') asas(false); }, 700);
      const eco = ultimaPalavra(voz.ultimaFala('ivy'));
      voz.parar();
      guia.dizer(eco ? `Piu! ${eco}! ${eco}!` : 'Piu piu!');
    },
    destruir() {
      vivo = false; rodando = false;
      cancelAnimationFrame(raf); clearTimeout(timer); clearInterval(bater);
      guia.destruir();
      caixa.remove();
    },
  };
  guia.aoTocar = () => api.piu();
  return api;
}
