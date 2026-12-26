// O guia vivo (Ivy, Amora ou Leleco): respira, pisca, mexe a boca ao falar, mostra balão,
// pula ao comemorar; tocar nele repete a instrução atual.
//
//   const g = criarGuia('ivy', { lado: 'cima' | 'baixo' | 'direita' | 'esquerda', rosto: false });
//   tela.append(g.el);
//   await g.dizer('Oi!');      g.instrucao('Toca no três');   g.repetir();
//   g.dizer('Acha a vaca!', { figura: 'vaca' })   -> balão com a figura ao lado do texto
//   g.dizer('Apple!', { lang: 'en' })             -> fala em outro idioma (opções de voz: ver voz.js)
//   g.comemorar();  g.pensar();  g.girar();  g.acenar();  g.destruir();

import { voz } from './voz.js';
import { som } from './som.js';
import { verificarPersonagem, arquivosPersonagem, arteURL } from './recursos.js';
import { FALAS, umaDe } from '../dados/falas.js';

const SVG_SUBSTITUTO = {
  ivy: `<svg class="guia-svg" viewBox="0 0 200 340">
    <ellipse cx="160" cy="70" rx="26" ry="44" fill="#7A4A2A" stroke="#3B2440" stroke-width="5" transform="rotate(25 160 70)"/>
    <rect x="62" y="170" width="76" height="80" rx="26" fill="#F0508A" stroke="#3B2440" stroke-width="5"/>
    <path d="M44 250 Q100 210 156 250 L170 300 Q100 320 30 300 Z" fill="#F7A8C8" stroke="#3B2440" stroke-width="5"/>
    <rect x="72" y="296" width="18" height="34" rx="8" fill="#C98C65" stroke="#3B2440" stroke-width="4"/>
    <rect x="110" y="296" width="18" height="34" rx="8" fill="#C98C65" stroke="#3B2440" stroke-width="4"/>
    <circle cx="100" cy="100" r="70" fill="#C98C65" stroke="#3B2440" stroke-width="5"/>
    <path d="M30 96 Q34 24 100 24 Q168 24 170 96 Q150 60 100 58 Q56 58 30 96 Z" fill="#7A4A2A" stroke="#3B2440" stroke-width="5"/>
    <circle cx="60" cy="52" r="10" fill="#F0508A" stroke="#3B2440" stroke-width="4"/>
    <g class="olho-aberto"><ellipse cx="76" cy="104" rx="9" ry="12" fill="#3B2440"/><ellipse cx="124" cy="104" rx="9" ry="12" fill="#3B2440"/>
      <circle cx="79" cy="99" r="3.5" fill="#fff"/><circle cx="127" cy="99" r="3.5" fill="#fff"/></g>
    <g class="olho-fechado" fill="none" stroke="#3B2440" stroke-width="5" stroke-linecap="round"><path d="M66 106 Q76 114 86 106"/><path d="M114 106 Q124 114 134 106"/></g>
    <circle cx="62" cy="128" r="10" fill="#F28AA0" opacity=".6"/><circle cx="138" cy="128" r="10" fill="#F28AA0" opacity=".6"/>
    <path class="boca-fechada" d="M84 132 Q100 146 116 132" fill="none" stroke="#3B2440" stroke-width="5" stroke-linecap="round"/>
    <ellipse class="boca-aberta" cx="100" cy="138" rx="13" ry="11" fill="#8C2B47" stroke="#3B2440" stroke-width="4"/>
  </svg>`,
  amora: `<svg class="guia-svg" viewBox="0 0 220 260">
    <path d="M170 170 Q205 140 196 110" fill="none" stroke="#D9A066" stroke-width="18" stroke-linecap="round"/>
    <ellipse cx="110" cy="190" rx="70" ry="56" fill="#FFF3E0" stroke="#3B2440" stroke-width="5"/>
    <ellipse cx="54" cy="100" rx="26" ry="50" fill="#D9A066" stroke="#3B2440" stroke-width="5" transform="rotate(14 54 100)"/>
    <ellipse cx="166" cy="100" rx="26" ry="50" fill="#D9A066" stroke="#3B2440" stroke-width="5" transform="rotate(-14 166 100)"/>
    <circle cx="110" cy="96" r="62" fill="#FFF3E0" stroke="#3B2440" stroke-width="5"/>
    <path d="M90 40 L110 26 L130 40 L120 52 L100 52 Z" fill="#A77BCB" stroke="#3B2440" stroke-width="4"/>
    <g class="olho-aberto"><circle cx="86" cy="92" r="10" fill="#3B2440"/><circle cx="134" cy="92" r="10" fill="#3B2440"/>
      <circle cx="89" cy="88" r="3.5" fill="#fff"/><circle cx="137" cy="88" r="3.5" fill="#fff"/></g>
    <g class="olho-fechado" fill="none" stroke="#3B2440" stroke-width="5" stroke-linecap="round"><path d="M76 94 Q86 102 96 94"/><path d="M124 94 Q134 102 144 94"/></g>
    <ellipse cx="110" cy="114" rx="12" ry="9" fill="#3B2440"/>
    <path class="boca-fechada" d="M96 128 Q110 138 124 128" fill="none" stroke="#3B2440" stroke-width="5" stroke-linecap="round"/>
    <ellipse class="boca-aberta" cx="110" cy="134" rx="12" ry="10" fill="#E86A86" stroke="#3B2440" stroke-width="4"/>
  </svg>`,
  leleco: `<svg class="guia-svg" viewBox="0 0 220 200">
    <ellipse cx="110" cy="110" rx="70" ry="62" fill="#FFD23F" stroke="#3B2440" stroke-width="5"/>
    <g class="olho-aberto"><path d="M48 110 Q20 80 40 60 Q70 80 70 110 Z" fill="#3D6FD9" stroke="#3B2440" stroke-width="5"/></g>
    <g class="olho-fechado"><path d="M48 110 Q20 140 40 160 Q70 140 70 110 Z" fill="#3D6FD9" stroke="#3B2440" stroke-width="5"/></g>
    <circle cx="128" cy="92" r="10" fill="#3B2440"/><circle cx="131" cy="88" r="3.5" fill="#fff"/>
    <path class="boca-fechada" d="M160 100 L196 110 L160 120 Z" fill="#FF9F1C" stroke="#3B2440" stroke-width="4" stroke-linejoin="round"/>
    <g class="boca-aberta"><path d="M160 96 L196 98 L162 108 Z M162 112 L194 124 L160 122 Z" fill="#FF9F1C" stroke="#3B2440" stroke-width="4" stroke-linejoin="round"/></g>
  </svg>`,
};

let contadorGuias = 0;

const MAX_LINHAS = 3;

/** quanto o balão fica na tela depois de a fala terminar: ~45 ms por caractere, entre 2,5 e 6 s */
export function tempoNoBalao(texto) {
  return Math.max(2500, Math.min(6000, String(texto || '').length * 45));
}

/** conteúdo visual opcional do balão: nome de arte, URL de imagem, SVG em texto ou elemento */
function figuraDoBalao(f) {
  if (!f) return null;
  const caixa = document.createElement('span');
  caixa.className = 'balao-figura';
  if (f instanceof Node) caixa.append(f.cloneNode(true));
  else if (typeof f === 'string' && f.trim().startsWith('<')) caixa.innerHTML = f;
  else if (typeof f === 'string') {
    const url = /[/.:]/.test(f) ? f : arteURL(f);
    const img = document.createElement('img');
    img.alt = ''; img.src = url; img.draggable = false;
    caixa.append(img);
  } else return null;
  return caixa;
}

/**
 * @param {object} op
 *   lado: onde o balão prefere ficar; rosto: recorte de rosto (barra de topo); classe; tocavel;
 *   limites: { esquerda, direita, topo, baixo } (px da janela) ou função que os devolve — áreas que o
 *            balão não pode cobrir (o botão Voltar da tela já é evitado sozinho).
 */
export function criarGuia(quem = 'ivy', { lado = 'cima', rosto = false, classe = '', tocavel = true, limites = null } = {}) {
  const el = document.createElement('div');
  el.className = `guia guia-${quem}${rosto ? ' rosto' : ''} ${classe}`.trim();
  el.dataset.quem = quem;
  el.setAttribute('role', 'button');
  el.setAttribute('aria-label', quem === 'ivy' ? 'Ivy' : quem === 'amora' ? 'Amora' : 'Leleco');
  const pulo = document.createElement('div'); pulo.className = 'guia-pulo';
  const corpo = document.createElement('div'); corpo.className = 'guia-corpo';
  pulo.append(corpo); el.append(pulo);
  // atraso aleatório na respiração para Ivy e Amora não respirarem juntas
  corpo.style.animationDelay = `-${(Math.random() * 3).toFixed(2)}s`;

  const id = ++contadorGuias;
  let destruido = false;
  let instrucaoAtual = '';
  let figuraInstrucao = null;
  let vozInstrucao = {};
  let balao = null;
  let timerBalao = 0, timerPiscar = 0, timerBoca = 0;
  const pendentes = new Map(); // texto -> quantas falas iguais na fila (a mesma frase pode vir 2 vezes)
  const figuras = new Map(); // texto -> figura do balão

  // ---- arte (WebP) ou substituto (SVG) ----
  const arq = arquivosPersonagem(quem);
  const montarSvg = () => { corpo.innerHTML = SVG_SUBSTITUTO[quem] || SVG_SUBSTITUTO.ivy; };
  if (arq) {
    corpo.innerHTML = `<img class="guia-camada base" alt="" src="${arq.base}">` +
      `<img class="guia-camada piscando" alt="" src="${arq.piscando}">` +
      `<img class="guia-camada falando" alt="" src="${arq.falando}">`;
    verificarPersonagem(quem).then((ok) => { if (!ok && !destruido) montarSvg(); });
  } else montarSvg();

  // ---- piscar (2 a 6 s, às vezes piscada dupla) ----
  function piscar() {
    if (destruido) return;
    const dupla = Math.random() < 0.2;
    const fechar = (ms) => { el.classList.add('piscando'); setTimeout(() => el.classList.remove('piscando'), ms); };
    if (quem === 'leleco') { // o Leleco "pisca" batendo as asas
      [0, 160, 320].forEach((d) => setTimeout(() => !destruido && fechar(90), d));
    } else {
      fechar(120);
      if (dupla) setTimeout(() => !destruido && fechar(110), 260);
    }
    timerPiscar = setTimeout(piscar, 2000 + Math.random() * 4000);
  }
  timerPiscar = setTimeout(piscar, 800 + Math.random() * 2500);

  // ---- boca ----
  function bocaLiga() {
    clearTimeout(timerBoca);
    const mexer = () => {
      if (destruido) return;
      el.classList.toggle('falando');
      timerBoca = setTimeout(mexer, 85 + Math.random() * 110);
    };
    el.classList.add('falando');
    timerBoca = setTimeout(mexer, 120);
  }
  function bocaDesliga() { clearTimeout(timerBoca); el.classList.remove('falando'); }

  // ---- balão ----
  // Regras: nunca intercepta toques (pointer-events: none); nunca cobre o botão Voltar da tela (a borda
  // esquerda fica depois dele + folga) nem o que `limites()` reservar; cresce para baixo em até 3 linhas
  // (a letra encolhe até 14 px antes de passar disso); some com fade um pouco depois de a fala terminar
  // (tempoNoBalao: proporcional ao texto, mínimo 2,5 s) e volta ao tocar no guia (repetir).
  function mostrarBalao(texto, exibir = texto) {
    esconderBalao(true);
    const camadas = document.getElementById('camadas');
    if (!camadas || !el.isConnected) return;
    balao = document.createElement('div');
    balao.className = 'balao';
    balao.dataset.guia = String(id);
    const fig = figuraDoBalao(figuras.get(texto));
    if (fig) { balao.classList.add('com-figura'); balao.append(fig); }
    const t = document.createElement('span');
    t.className = 'balao-texto';
    t.textContent = exibir;
    balao.append(t);
    camadas.append(balao);
    posicionarBalao();
  }
  const ORDEM = {
    cima: ['cima', 'direita', 'esquerda', 'baixo'],
    baixo: ['baixo', 'esquerda', 'direita', 'cima'],
    direita: ['direita', 'cima', 'esquerda', 'baixo'],
    esquerda: ['esquerda', 'baixo', 'cima', 'direita'],
  };
  /** área livre para o balão (px da janela): margens, o botão Voltar da tela e os limites pedidos */
  function areaLivre(r) {
    const W = window.innerWidth, H = window.innerHeight, margem = 10;
    const lim = { esq: margem, dir: W - margem, topo: margem, baixo: H - margem };
    const voltar = el.closest('.tela')?.querySelector('[data-voltar], .botao[aria-label^="Voltar"]');
    if (voltar) {
      const v = voltar.getBoundingClientRect();
      // o guia está na mesma faixa do Voltar (barra de topo): o balão começa depois dele
      if (v.width && r.top < v.bottom + 30 && v.right < r.left) lim.esq = Math.max(lim.esq, v.right + 12);
    }
    const extra = typeof limites === 'function' ? (limites() || {}) : (limites || {});
    if (extra.esquerda != null) lim.esq = Math.max(lim.esq, extra.esquerda);
    if (extra.direita != null) lim.dir = Math.min(lim.dir, extra.direita);
    if (extra.topo != null) lim.topo = Math.max(lim.topo, extra.topo);
    if (extra.baixo != null) lim.baixo = Math.min(lim.baixo, extra.baixo);
    return lim;
  }
  function posicionarBalao() {
    if (!balao || !balao.isConnected) return;
    const r = el.getBoundingClientRect();
    const lim = areaLivre(r);
    const largura = lim.dir - lim.esq;
    balao.style.animation = 'none'; // mede sem a escala da animação de entrada
    const texto = balao.querySelector('.balao-texto');
    // mede com uma largura máxima e encolhe a letra até caber em MAX_LINHAS (mín. 14 px)
    const medirCom = (maxW) => {
      balao.style.width = '';
      balao.style.left = '0px'; balao.style.top = '0px';
      balao.style.maxWidth = `${Math.max(120, Math.min(440, maxW))}px`;
      balao.style.fontSize = '';
      let tam = parseFloat(getComputedStyle(balao).fontSize) || 20;
      const linhas = () => Math.round(texto.getBoundingClientRect().height / (tam * 1.2));
      while (linhas() > MAX_LINHAS && tam > 14) {
        tam = Math.max(14, tam - 1);
        balao.style.fontSize = `${tam}px`;
      }
      return balao.getBoundingClientRect();
    };
    const espaco = {
      cima: { maxW: largura, cabe: (b) => r.top - b.height - 18 >= lim.topo },
      baixo: { maxW: largura, cabe: (b) => r.bottom + b.height + 18 <= lim.baixo },
      direita: { maxW: lim.dir - r.right - 16, cabe: (b) => lim.dir - r.right - 16 >= Math.min(b.width, 130) },
      esquerda: { maxW: r.left - 16 - lim.esq, cabe: (b) => r.left - 16 - lim.esq >= Math.min(b.width, 130) },
    };
    let l = null, b = null;
    for (const op of ORDEM[lado] || ORDEM.cima) {
      const m = medirCom(espaco[op].maxW);
      if (espaco[op].cabe(m)) { l = op; b = m; break; }
    }
    if (!l) { l = 'baixo'; b = medirCom(largura); }
    balao.style.width = `${Math.ceil(b.width)}px`; // fixa a largura (não reflui ao posicionar)
    let x, y;
    balao.classList.remove('cauda-baixo', 'cauda-cima', 'cauda-esq', 'cauda-dir');
    const cx = r.left + r.width / 2;
    if (l === 'cima' || l === 'baixo') {
      x = Math.max(lim.esq, Math.min(lim.dir - b.width, cx - b.width / 2));
      y = l === 'cima' ? r.top - b.height - 16 : r.bottom + 16;
      y = Math.max(lim.topo, Math.min(lim.baixo - b.height, y));
      balao.classList.add(l === 'cima' ? 'cauda-baixo' : 'cauda-cima');
      balao.style.setProperty('--cauda-x', `${Math.max(22, Math.min(b.width - 22, cx - x))}px`);
      balao.style.setProperty('--origem', `${cx - x}px ${l === 'cima' ? '100%' : '0%'}`);
    } else {
      // a cauda aponta para a altura do rosto; o balão começa ali e cresce para baixo
      const cy = r.top + (rosto ? r.height * 0.5 : r.height * 0.28);
      y = cy - Math.min(b.height / 2, 30);
      y = Math.max(lim.topo, Math.min(lim.baixo - b.height, y));
      x = l === 'direita' ? r.right + 14 : r.left - b.width - 14;
      x = Math.max(lim.esq, Math.min(lim.dir - b.width, x));
      balao.classList.add(l === 'direita' ? 'cauda-esq' : 'cauda-dir');
      balao.style.setProperty('--cauda-y', `${Math.max(20, Math.min(b.height - 20, cy - y))}px`);
      balao.style.setProperty('--origem', l === 'direita' ? `0% ${cy - y}px` : `100% ${cy - y}px`);
    }
    balao.style.left = `${Math.round(x)}px`;
    balao.style.top = `${Math.round(y)}px`;
    void balao.offsetWidth;
    balao.style.animation = ''; // reinicia a entrada com mola
  }
  function esconderBalao(imediato = false) {
    clearTimeout(timerBalao);
    if (!balao) return;
    const b = balao; balao = null;
    if (imediato) { b.remove(); return; }
    b.classList.add('saindo');
    setTimeout(() => b.remove(), 420);
  }
  const aoRedimensionar = () => posicionarBalao();
  window.addEventListener('resize', aoRedimensionar);

  const cancelarVoz = voz.ouvir((ev) => {
    if (destruido || ev.quem !== quem || !pendentes.has(ev.texto)) return;
    if (ev.tipo === 'inicio') { mostrarBalao(ev.texto, ev.mostrar || ev.texto); bocaLiga(); }
    else {
      const n = (pendentes.get(ev.texto) || 1) - 1;
      if (n > 0) pendentes.set(ev.texto, n); else { pendentes.delete(ev.texto); figuras.delete(ev.texto); }
      bocaDesliga();
      clearTimeout(timerBalao);
      timerBalao = setTimeout(() => esconderBalao(), tempoNoBalao(ev.texto));
    }
  });

  const reiniciarAnimacao = (classe, ms) => {
    el.classList.remove(classe);
    void el.offsetWidth; // reinicia a animação
    el.classList.add(classe);
    setTimeout(() => el.classList.remove(classe), ms);
  };

  const api = {
    el,
    quem,
    /** fala (balão + voz, se ligada). opcoes.figura: nome de arte, caminho/URL de imagem, SVG ('<svg…') ou
     *  elemento, mostrado no balão ao lado do texto (ajuda quem ainda não lê). Resolve ao terminar. */
    dizer(texto, { figura, ...opcoesVoz } = {}) {
      if (!texto || destruido) return Promise.resolve();
      texto = String(texto);
      pendentes.set(texto, (pendentes.get(texto) || 0) + 1);
      if (figura) figuras.set(texto, figura); else figuras.delete(texto);
      // opcoesVoz: { lang, sempre } (jogo Idiomas) — ver voz.js
      return voz.falar(texto, { ...opcoesVoz, quem });
    },
    /** define o que o guia repete ao ser tocado (opcoes.figura vale também para a repetição) */
    instrucao(texto, { figura, ...opcoesVoz } = {}) { instrucaoAtual = texto || ''; figuraInstrucao = figura || null; vozInstrucao = opcoesVoz; },
    get instrucaoAtual() { return instrucaoAtual; },
    repetir() {
      if (!instrucaoAtual) return Promise.resolve();
      voz.parar();
      return api.dizer(instrucaoAtual, { ...vozInstrucao, figura: figuraInstrucao });
    },
    comemorar() { reiniciarAnimacao('pulando', 800); },
    pensar() { reiniciarAnimacao('pensando', 1650); },
    girar() { reiniciarAnimacao('girando', 950); },
    cutucar() { reiniciarAnimacao('cutucado', 520); },
    acenar() { reiniciarAnimacao('pulando', 800); },
    reposicionar: posicionarBalao,
    /** esconde o balão já (ex.: o jogo vai mostrar algo importante embaixo dele) */
    calarBalao() { esconderBalao(); },
    destruir() {
      destruido = true;
      clearTimeout(timerPiscar); clearTimeout(timerBoca); clearTimeout(timerBalao);
      window.removeEventListener('resize', aoRedimensionar);
      cancelarVoz();
      esconderBalao(true);
      el.remove();
    },
  };

  if (tocavel) {
    let ultimo = 0;
    el.addEventListener('pointerdown', (ev) => {
      ev.stopPropagation();
      som.destravar();
      const agora = performance.now();
      if (agora - ultimo < 400) return;
      ultimo = agora;
      api.cutucar();
      if (api.aoTocar) { api.aoTocar(); return; }
      if (instrucaoAtual) api.repetir();
      else {
        voz.parar();
        if (quem === 'amora') { som.tocar('latido'); api.girar(); api.dizer(umaDe(FALAS.amoraToque)); }
        else if (quem === 'leleco') { som.tocar('piu'); api.dizer('Piu piu!'); }
        else api.dizer(umaDe(FALAS.ivyToque));
      }
    });
  }

  return api;
}
