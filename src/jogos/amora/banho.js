// Cena "Banho": esfregar (a espuma aparece onde o dedo passa, só no corpo dela), enxaguar com o
// chuveirinho, secar com a toalha e a Amora se sacode espirrando gotas. Bolhas no ar para estourar.
// Cada ferramenta também funciona com um toque simples (modo automático) para os de 3–4 anos.

import { el } from '../../core/ui.js';
import { FALAS_AMORA } from './falas.js';
import { SVG } from './desenhos.js';
import { ARTE_W, ARTE_H, noCorpo, imagemDaArte } from './boneca.js';
import { arrastavel, aleatorio, comVars } from './utilitarios.js';
import { fantasma, mover, botaoFerramenta, botaoGrande } from './pecas.js';

const CW = 307, CH = 382;            // resolução dos canvas (metade da arte)
const K = CW / ARTE_W;               // arte -> canvas

export function cenaBanho(api, escopo) {
  const { som, fx } = api;
  const { tela, stage, barra } = api.moldura({ cena: 'banho' });
  stage.append(el('div.amo-banheiro', el('div.amo-azulejos.azul'), el('div.amo-chao.piso')));

  const amora = api.criarAmora(escopo, { visual: { laco: api.visual.laco } });
  const banheira = el('div.amo-banheira', { html: SVG.banheira });
  const espumaBorda = el('div.amo-espuma-borda');
  banheira.prepend(espumaBorda);
  for (let i = 0; i < 9; i++) espumaBorda.append(comVars(el('i'), { '--i': String(i) }));
  const bolhasEl = el('div.amo-bolhas');
  stage.append(amora.el, banheira, bolhasEl);
  api.raiz.append(tela);
  api.marcar(amora.el, 'amora');

  // canvas de espuma e de gotas, dentro da Amora (acompanham a respiração e os pulos)
  const espuma = el('canvas.amo-canvas', { width: CW, height: CH });
  const molhado = el('canvas.amo-canvas', { width: CW, height: CH });
  amora.sobre.prepend(espuma, molhado);
  const ge = espuma.getContext('2d', { willReadFrequently: true });
  const gm = molhado.getContext('2d');
  const arte = imagemDaArte();

  api.aoMedir(escopo, stage, (W, H) => {
    const h = Math.min(H * 0.76, (W * 0.74) / 0.805);
    amora.tamanho(h);
    const w = h * 0.805;
    const chao = Math.max(6, H * 0.04);
    amora.el.style.left = `${(W - w) / 2}px`;
    amora.el.style.bottom = `${chao + h * 0.02}px`;
    const bw = Math.min(W * 0.96, w * 1.55);
    banheira.style.width = `${bw}px`;
    banheira.style.height = `${h * 0.3}px`;
    banheira.style.left = `${(W - bw) / 2}px`;
    banheira.style.bottom = `${chao - 2}px`;
  });

  // ---------------- amostras do corpo (para medir quanto tem de espuma) ----------------
  let amostras = null;
  function prepararAmostras() {
    amostras = [];
    // só a parte visível acima da borda da banheira (o resto fica escondido e não conta)
    for (let y = 6; y < ARTE_H * 0.7; y += 12) for (let x = 6; x < ARTE_W; x += 12) if (noCorpo(x, y)) amostras.push([Math.floor(x * K), Math.floor(y * K)]);
  }
  function cobertura() {
    if (!amostras) prepararAmostras();
    if (!amostras.length) return 0;
    const d = ge.getImageData(0, 0, CW, CH).data;
    let n = 0;
    for (const [x, y] of amostras) if (d[(y * CW + x) * 4 + 3] > 80) n++;
    return n / amostras.length;
  }
  function recortarNoCorpo(g) {
    if (!arte.complete || !arte.naturalWidth) return;
    g.save();
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(arte, 0, 0, CW, CH);
    g.restore();
  }

  // ---------------- efeitos das ferramentas ----------------
  function bolhaDeEspuma(x, y, r) {
    ge.beginPath(); ge.arc(x * K, y * K, r * K, 0, Math.PI * 2);
    ge.fillStyle = 'rgba(255,255,255,.97)'; ge.fill();
    ge.lineWidth = 1.1; ge.strokeStyle = 'rgba(143,216,232,.75)'; ge.stroke();
    ge.beginPath(); ge.arc((x - r * 0.35) * K, (y - r * 0.35) * K, r * 0.22 * K, 0, Math.PI * 2);
    ge.fillStyle = 'rgba(205,239,245,.95)'; ge.fill();
  }
  function esfregar(x, y, forte = false) {
    const n = forte ? 16 : 4;
    const raio = forte ? 70 : 26;
    let fez = false;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, d = Math.random() * raio;
      const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
      if (!noCorpo(px, py)) continue;
      bolhaDeEspuma(px, py, aleatorio(11, forte ? 26 : 22));
      fez = true;
    }
    if (fez) {
      recortarNoCorpo(ge);
      if (Math.random() < 0.18) som.tocar('pincel');
      if (Math.random() < 0.12) soltarBolha();
    }
    return fez;
  }

  const gotas = []; // gotas no pelo (para a toalha)
  function desenharGotas() {
    gm.clearRect(0, 0, CW, CH);
    for (const g of gotas) {
      const x = g.x * K, y = g.y * K, r = g.r * K;
      gm.beginPath();
      gm.moveTo(x, y - r * 1.6);
      gm.quadraticCurveTo(x + r, y - r * 0.2, x + r * 0.9, y + r * 0.3);
      gm.arc(x, y + r * 0.3, r * 0.9, 0, Math.PI);
      gm.quadraticCurveTo(x - r, y - r * 0.2, x, y - r * 1.6);
      gm.fillStyle = 'rgba(143,216,232,.95)'; gm.fill();
      gm.lineWidth = 1.2; gm.strokeStyle = 'rgba(61,111,217,.9)'; gm.stroke();
      gm.beginPath(); gm.arc(x - r * 0.3, y, r * 0.25, 0, Math.PI * 2); gm.fillStyle = '#fff'; gm.fill();
    }
    recortarNoCorpo(gm);
  }
  function enxaguar(x, y) {
    ge.save();
    ge.globalCompositeOperation = 'destination-out';
    for (const [dx, dy, r] of [[0, 0, 36], [0, 40, 30], [-14, 80, 24], [14, 110, 20]]) {
      ge.beginPath(); ge.arc((x + dx) * K, (y + dy) * K, r * K, 0, Math.PI * 2); ge.fill();
    }
    ge.restore();
    if (gotas.length < 70 && Math.random() < 0.5) {
      const gx = x + aleatorio(-40, 40), gy = y + aleatorio(-10, 80);
      if (noCorpo(gx, gy)) { gotas.push({ x: gx, y: gy, r: aleatorio(7, 12) }); desenharGotas(); }
    }
    pingar();
  }
  function secar(x, y, raio = 60) {
    let tirou = 0;
    for (let i = gotas.length - 1; i >= 0; i--) {
      const g = gotas[i];
      if ((g.x - x) ** 2 + (g.y - y) ** 2 < raio * raio) { gotas.splice(i, 1); tirou++; }
    }
    if (tirou) { desenharGotas(); if (Math.random() < 0.5) amora.brilhos(x, y, 1); }
    return tirou;
  }

  // ---------------- chuvinha do chuveiro (gotas DOM recicladas) ----------------
  const chuva = [];
  let ultimaGota = 0;
  function pingar() {
    const agora = performance.now();
    if (!cursor || agora - ultimaGota < 40) return;
    ultimaGota = agora;
    let g = chuva.find((x) => !x._ativa);
    if (!g) {
      if (chuva.length >= 26) return;
      g = el('div.amo-pingo');
      document.body.append(g);
      escopo.aoLimpar(() => g.remove());
      chuva.push(g);
    }
    g._ativa = true;
    const x = cursor._x - cursor.offsetWidth * 0.18 + aleatorio(-14, 14), y = cursor._y + cursor.offsetHeight * 0.05;
    g.style.left = `${x}px`; g.style.top = `${y}px`;
    const a = g.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: `translateY(${aleatorio(70, 120)}px)`, opacity: 0 }], { duration: 420, easing: 'cubic-bezier(.5,0,1,1)' });
    a.onfinish = () => { g._ativa = false; };
  }

  // ---------------- bolhas no ar (para estourar) ----------------
  let bolhasNoAr = 0;
  function soltarBolha() {
    if (!escopo.vivo || bolhasNoAr >= 4) return;
    const r = banheira.getBoundingClientRect(), s = stage.getBoundingClientRect();
    const b = el('button.amo-bolha', { type: 'button', 'aria-label': 'Bolha' });
    api.marcar(b, 'bolha');
    const tam = aleatorio(40, 62);
    b.style.width = b.style.height = `${tam}px`;
    b.style.left = `${r.left - s.left + aleatorio(0.1, 0.9) * r.width - tam / 2}px`;
    b.style.top = `${r.top - s.top - tam * 0.3}px`;
    b.style.setProperty('--sobe', `${-(r.top - s.top) - tam}px`);
    b.style.setProperty('--dur', `${aleatorio(6, 9).toFixed(1)}s`);
    b.style.setProperty('--balanco', `${aleatorio(14, 30).toFixed(0)}px`);
    bolhasEl.append(b);
    bolhasNoAr++;
    let estourou = false;
    const remover = () => { if (b.isConnected) { b.remove(); bolhasNoAr--; } };
    b.addEventListener('animationend', (ev) => { if (ev.animationName === 'amo-bolha-sobe') remover(); });
    // sem stopPropagation: estourar uma bolha não pode impedir o dedo de continuar esfregando
    b.addEventListener('pointerdown', () => {
      if (estourou) return;
      estourou = true;
      som.tocar('pop');
      b.classList.add('estourou');
      escopo.depois(260, remover);
    });
  }
  const timerBolhas = () => { soltarBolha(); escopo.depois(aleatorio(900, 1500), timerBolhas); };
  escopo.depois(600, timerBolhas);

  // ---------------- etapas ----------------
  const ETAPAS = [
    { id: 'esfregar', svg: SVG.sabonete, rotulo: 'Sabonete', fala: FALAS_AMORA.banhoEsfregar },
    { id: 'enxaguar', svg: SVG.chuveirinho, rotulo: 'Chuveirinho', fala: FALAS_AMORA.banhoEnxaguar },
    { id: 'secar', svg: SVG.toalha, rotulo: 'Toalha', fala: FALAS_AMORA.banhoSecar },
  ];
  let etapa = 0;
  let automatico = false;
  let terminado = false;
  const meta = [0.42, 0.48, 0.52][api.faixa] ?? 0.45;

  const botoes = ETAPAS.map((e, i) => {
    const b = botaoFerramenta(escopo, {
      svg: e.svg, rotulo: e.rotulo, acao: e.id, marcar: api.marcar,
      aoTocar: () => { if (i === etapa && !terminado) usarAutomatico(); else if (!terminado) api.ctx.fx.balancar(b); },
      aoArrastar: {
        comecar: (p) => { if (i === etapa && !terminado && !automatico) comecarTraco(p.x, p.y); },
        mover: (p) => tracar(p.x, p.y),
        soltar: () => terminarTraco(),
      },
    });
    b.dataset.etapa = e.id;
    b.append(el('span.amo-passo', String(i + 1)));
    barra.append(b);
    fx.entrar(b, 120 + i * 90);
    return b;
  });
  function marcarEtapa() {
    botoes.forEach((b, i) => {
      b.classList.toggle('ativa', i === etapa && !terminado);
      b.classList.toggle('feita', i < etapa || terminado);
    });
  }

  // ---------------- traço com o dedo (no palco ou arrastando a ferramenta) ----------------
  let cursor = null;
  let ultimo = null;
  let distancia = 0;
  function comecarTraco(x, y) {
    if (terminado || automatico) return false;
    cursor?.remove();
    cursor = fantasma(escopo, ETAPAS[etapa].svg, x, y, 86, `ferramenta ${ETAPAS[etapa].id}`);
    ultimo = null;
    distancia = 0;
    tracar(x, y);
  }
  function tracar(x, y) {
    if (!cursor) return;
    mover(cursor, x, y, ETAPAS[etapa].id === 'secar' ? `rotate(${Math.sin(performance.now() / 80) * 12}deg)` : '');
    const p = amora.deTela(x, y + (ETAPAS[etapa].id === 'enxaguar' ? cursor.offsetHeight * 0.35 : 0));
    const passos = ultimo ? Math.max(1, Math.ceil(Math.hypot(p.x - ultimo.x, p.y - ultimo.y) / 14)) : 1;
    for (let i = 1; i <= passos; i++) {
      const q = ultimo ? { x: ultimo.x + ((p.x - ultimo.x) * i) / passos, y: ultimo.y + ((p.y - ultimo.y) * i) / passos } : p;
      aplicar(q.x, q.y, false);
    }
    if (ultimo) distancia += Math.hypot(p.x - ultimo.x, p.y - ultimo.y);
    ultimo = p;
    verificarDepressa();
  }
  function terminarTraco(toque = false) {
    if (!cursor) return;
    if (toque && ultimo) aplicar(ultimo.x, ultimo.y, true);
    const c = cursor; cursor = null;
    c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }).onfinish = () => c.remove();
    verificar();
  }
  function aplicar(x, y, forte) {
    const id = ETAPAS[etapa]?.id;
    if (id === 'esfregar') esfregar(x, y, forte);
    else if (id === 'enxaguar') { enxaguar(x, y); if (forte) { enxaguar(x - 40, y - 20); enxaguar(x + 40, y - 20); } }
    else if (id === 'secar') secar(x, y, forte ? 110 : 60);
  }

  arrastavel(escopo, stage, {
    aoComecar: ({ x, y }) => comecarTraco(x, y),
    aoMover: ({ x, y }) => tracar(x, y),
    aoSoltar: ({ moveu }) => terminarTraco(!moveu),
  });

  let ultimaVerificacao = 0;
  function verificarDepressa() {
    const agora = performance.now();
    if (agora - ultimaVerificacao < 220) return;
    ultimaVerificacao = agora;
    verificar();
  }
  function progressoEtapa() {
    const id = ETAPAS[etapa]?.id;
    if (id === 'esfregar') return cobertura() / meta;
    if (id === 'enxaguar') return 1 - cobertura() / 0.08 + (cobertura() < 0.08 ? 1 : 0);
    if (id === 'secar') return gotas.length <= 3 ? 1 : 0;
    return 0;
  }
  let avancando = false;
  function verificar() {
    if (avancando || terminado) return;
    if (progressoEtapa() >= 1) avancar();
  }

  async function avancar() {
    avancando = true;
    const id = ETAPAS[etapa].id;
    cursor?.remove(); cursor = null;
    som.tocar('certo');
    fx.estrelas(botoes[etapa], { quantidade: 5 });
    if (id === 'esfregar') {
      amora.latir('Au!');
      amora.abanar(900);
      api.encher('limpeza', 0.35);
    } else if (id === 'enxaguar') {
      ge.clearRect(0, 0, CW, CH);
      // garante gotinhas bem visíveis para a toalha
      while (gotas.length < 26) {
        const x = aleatorio(120, 560), y = aleatorio(120, 720);
        if (noCorpo(x, y)) gotas.push({ x, y, r: aleatorio(8, 12) });
      }
      desenharGotas();
      amora.olhos(true); escopo.depois(500, () => amora.olhos(false));
      api.encher('limpeza', 0.35);
    } else if (id === 'secar') {
      gotas.length = 0; desenharGotas();
      api.encher('limpeza', 0.3);
    }
    await escopo.aguardar(250);
    etapa++;
    marcarEtapa();
    avancando = false;
    if (etapa < ETAPAS.length) {
      api.instrucao(ETAPAS[etapa].fala);
      return;
    }
    // sacudir!
    terminado = true;
    marcarEtapa();
    api.falar(FALAS_AMORA.banhoSacudir);
    await escopo.aguardar(120);
    espirrar();
    await amora.sacudir();
    amora.brilhos(380, 300, 4); amora.brilhos(320, 580, 4);
    amora.latir('Au au!');
    amora.pulinho({ vezes: 2 });
    api.falar(FALAS_AMORA.banhoFim);
    await escopo.aguardar(700);
    if (await api.verificarFesta(amora)) return;
    // "de novo" recomeça a cena inteira; a casinha fica no botão do topo
    barra.replaceChildren(botaoGrande(escopo, { svg: SVG.sabonete, rotulo: 'Banho de novo', acao: 'de-novo', marcar: api.marcar, aoTocar: () => api.ir('banho') }));
    fx.entrar(barra.firstChild, 80);
  }

  /** gotas espirrando para todos os lados quando ela se sacode */
  function espirrar() {
    const c = amora.paraTela(330, 420);
    for (let i = 0; i < 22; i++) {
      const g = el('div.amo-pingo.grande');
      g.style.left = `${c.x}px`; g.style.top = `${c.y}px`;
      document.body.append(g);
      escopo.aoLimpar(() => g.remove());
      const ang = (i / 22) * Math.PI * 2 + aleatorio(-0.2, 0.2);
      const d = amora.altura * aleatorio(0.45, 0.75);
      const a = g.animate([
        { transform: 'translate(0,0) scale(.4)', opacity: 1 },
        { transform: `translate(${Math.cos(ang) * d}px, ${Math.sin(ang) * d * 0.8}px) scale(1) rotate(${(ang * 180) / Math.PI + 90}deg)`, opacity: 1, offset: 0.6 },
        { transform: `translate(${Math.cos(ang) * d * 1.15}px, ${Math.sin(ang) * d * 0.8 + 60}px) scale(.6) rotate(${(ang * 180) / Math.PI + 90}deg)`, opacity: 0 },
      ], { duration: 900, delay: aleatorio(0, 500), easing: 'cubic-bezier(.2,.8,.4,1)', fill: 'both' });
      a.onfinish = () => g.remove();
    }
  }

  // ---------------- modo automático (toque na ferramenta) ----------------
  async function usarAutomatico() {
    if (automatico || terminado || avancando) return;
    automatico = true;
    const id = ETAPAS[etapa].id;
    if (id === 'enxaguar') som.tocar('agua');
    // zigue-zague por cima do corpo, de cima para baixo
    const pontos = [];
    const linhas = 7;
    for (let l = 0; l < linhas; l++) {
      const y = 150 + (l / (linhas - 1)) * 560;
      const ida = l % 2 === 0;
      for (let k = 0; k <= 8; k++) {
        const x = 110 + ((ida ? k : 8 - k) / 8) * 460;
        pontos.push(amora.paraTela(x, id === 'enxaguar' ? y - 70 : y));
      }
    }
    automatico = false;
    comecarTraco(pontos[0].x, pontos[0].y);
    automatico = true;
    for (let i = 1; i < pontos.length && escopo.vivo && !avancando; i++) {
      const a = pontos[i - 1], b = pontos[i];
      for (let t = 1; t <= 3; t++) tracar(a.x + ((b.x - a.x) * t) / 3, a.y + ((b.y - a.y) * t) / 3);
      if (id === 'esfregar' && i % 4 === 0) { const p = amora.deTela(b.x, b.y); esfregar(p.x, p.y, true); }
      await escopo.aguardar(28);
    }
    automatico = false;
    terminarTraco(true);
    if (!avancando && progressoEtapa() < 1) {
      // garante o fim da etapa no toque (sem frustrar os pequenos)
      if (id === 'esfregar') for (let i = 0; i < 40 && cobertura() < meta; i++) esfregar(aleatorio(120, 560), aleatorio(120, 720), true);
      if (id === 'enxaguar') ge.clearRect(0, 0, CW, CH);
      if (id === 'secar') { gotas.length = 0; desenharGotas(); }
      verificar();
    }
  }

  // atalhos de teste
  api.atalho('espuma', () => cobertura());
  api.atalho('gotas', () => gotas.length);
  api.atalho('etapa', () => (terminado ? 'fim' : ETAPAS[etapa].id));

  marcarEtapa();
  api.instrucao(ETAPAS[0].fala);
}
