// Cena "Brincar": jogar a bolinha (ela corre com pulinhos, pega e traz), cabo de guerra com a
// cordinha e ensinar truques (sentar, rolar, dar a pata). Repetindo 3 vezes, ela aprende e ganha
// uma medalha no mural de truques (salvo para as próximas visitas).

import { el, aoTocar } from '../../core/ui.js';
import { FALAS_AMORA } from './falas.js';
import { SVG } from './desenhos.js';
import { arrastavel, aleatorio, limitar, fim } from './utilitarios.js';
import { centro } from './pecas.js';

const TRUQUES = [
  { id: 'sentar', svg: SVG.truqueSentar },
  { id: 'rolar', svg: SVG.truqueRolar },
  { id: 'pata', svg: SVG.pata },
];
const APRENDER = 3;

export function cenaBrincar(api, escopo) {
  const { ctx, som, fx } = api;
  const { tela, stage, barra } = api.moldura({ cena: 'brincar' });
  stage.append(el('div.amo-jardim'));
  const amora = api.criarAmora(escopo);
  api.marcar(amora.el, 'amora');
  const bola = el('button.amo-bola', { type: 'button', 'aria-label': 'Bolinha', html: SVG.bola });
  api.marcar(bola, 'bola');
  const cordaSvg = el('div.amo-corda-camada', { html: '<svg><path class="amo-corda-sombra"/><path class="amo-corda-fio"/></svg>' });
  const pegador = el('button.amo-pegador', { type: 'button', 'aria-label': 'Cordinha', html: '<svg viewBox="0 0 80 80" class="amo-svg"><circle cx="40" cy="40" r="30" fill="#3D6FD9" stroke="#3B2440" stroke-width="6"/><circle cx="40" cy="40" r="13" fill="#CDEFF5" stroke="#3B2440" stroke-width="5"/></svg>' });
  api.marcar(pegador, 'corda');
  const mural = el('div.amo-mural');
  stage.append(cordaSvg, amora.el, bola, pegador, mural);
  api.raiz.append(tela);

  let W = 0, H = 0, x0 = 0, chao = 0;
  let modo = 'bola';
  let ocupado = false;
  let ganhou = { bola: false, cabo: false, truque: false };
  const truques = { sentar: 0, rolar: 0, pata: 0, ...(api.ler('truques') || {}) };

  api.aoMedir(escopo, stage, (w, h) => {
    W = w; H = h;
    const alt = Math.min(H * 0.6, (W * (W > H ? 0.4 : 0.5)) / 0.805);
    amora.tamanho(alt);
    chao = Math.max(10, H * 0.07);
    x0 = Math.max(8, W * 0.06);
    amora.el.style.left = `${x0}px`;
    amora.el.style.bottom = `${chao}px`;
    const tb = Math.max(64, alt * 0.24);
    bola.style.width = bola.style.height = `${tb}px`;
    pegador.style.width = pegador.style.height = `${Math.max(72, alt * 0.26)}px`;
    if (!ocupado) posicionarBola();
    posicionarPegador();
    desenharCorda();
  });

  // ---------------- bolinha ----------------
  let bolaPos = { x: 0, y: 0 };
  function colocarBola(x, y) {
    bolaPos = { x, y };
    bola.style.transform = `translate(${x - bola.offsetWidth / 2}px, ${y - bola.offsetHeight / 2}px)`;
  }
  function posicionarBola() {
    const w = amora.altura * 0.805;
    colocarBola(x0 + w + bola.offsetWidth * 0.9, H - chao - bola.offsetHeight / 2);
  }
  async function jogarBola(destinoX) {
    if (ocupado || modo !== 'bola') return;
    ocupado = true;
    amora.calar();
    const tb = bola.offsetWidth;
    const alvoX = limitar(destinoX ?? W * aleatorio(0.68, 0.86), x0 + amora.altura * 0.805 + tb, W - tb * 0.7);
    const yChao = H - chao - tb / 2;
    som.tocar('virar');
    amora.inclinar(-8, 600);
    const de = { ...bolaPos };
    const alto = Math.min(H * 0.55, 260);
    // arco + dois quiques, com rotação
    await fim(bola.animate([
      { transform: `translate(${de.x - tb / 2}px, ${de.y - tb / 2}px) rotate(0deg)` },
      { transform: `translate(${(de.x + alvoX * 3) / 4 - tb / 2}px, ${yChao - alto - tb / 2}px) rotate(200deg)`, offset: 0.35 },
      { transform: `translate(${alvoX - 40 - tb / 2}px, ${yChao - tb / 2}px) rotate(400deg) scale(1.15,.85)`, offset: 0.62 },
      { transform: `translate(${alvoX - 18 - tb / 2}px, ${yChao - alto * 0.3 - tb / 2}px) rotate(500deg)`, offset: 0.78 },
      { transform: `translate(${alvoX - tb / 2}px, ${yChao - tb / 2}px) rotate(600deg) scale(1.08,.92)`, offset: 0.92 },
      { transform: `translate(${alvoX - tb / 2}px, ${yChao - tb / 2}px) rotate(620deg)` },
    ], { duration: 850, easing: 'cubic-bezier(.3,.6,.5,1)' }));
    colocarBola(alvoX, yChao);
    som.tocar('pop');
    amora.latir('Au!');
    // corre até a bola (boca dela fica a ~70% da largura)
    const w = amora.altura * 0.805;
    await amora.andarAte(alvoX - x0 - w * 0.7, { velocidade: 1.1 });
    // pega: abaixa e a bola vai para a boca
    amora.cheirar();
    await escopo.aguardar(220);
    bola.classList.add('escondida');
    const naBoca = el('div.amo-bola-na-boca', { html: SVG.bola });
    Object.assign(naBoca.style, amora.pct(438, 372));
    amora.sobre.append(naBoca);
    som.tocar('pop');
    await amora.andarAte(0, { velocidade: 1.1 });
    amora.virar(1);
    // solta a bola na frente da criança
    naBoca.remove();
    bola.classList.remove('escondida');
    posicionarBola();
    fx.pular(bola);
    amora.latir('Au au!');
    amora.abanar(1300);
    amora.coracoes(4);
    api.falar(FALAS_AMORA.bolinhaVolta, { interromper: true });
    api.encher('alegria', ganhou.bola ? 0.08 : 0.35);
    ganhou.bola = true;
    liberar();
    escopo.depois(1200, () => api.verificarFesta(amora));
  }
  // tocar joga para longe; arrastar e soltar joga na direção do gesto
  arrastavel(escopo, bola, {
    aoComecar: () => { if (modo !== 'bola') return false;
      if (ocupado) { som.tocar('pop'); amora.coracoes(1); return false; } // ela ainda está trazendo
      bola.classList.add('apertado'); },
    aoMover: ({ dx, dy }) => { bola.style.transform = `translate(${bolaPos.x + dx * 0.4 - bola.offsetWidth / 2}px, ${bolaPos.y + Math.min(0, dy) * 0.4 - bola.offsetHeight / 2}px)`; },
    aoSoltar: ({ dx, moveu }) => {
      bola.classList.remove('apertado');
      const destino = moveu ? bolaPos.x + Math.max(120, dx * 2.2) : undefined;
      jogarBola(destino);
    },
  });

  // ---------------- cabo de guerra ----------------
  let pegadorRepouso = { x: 0, y: 0 };
  let puxao = { x: 0, y: 0 };
  let puxoes = 0;
  function posicionarPegador() {
    const w = amora.altura * 0.805;
    const boca = { x: x0 + w * 0.71, y: H - chao - amora.altura * (1 - 372 / 763) };
    const p = (pegador.offsetWidth || 80) / 2;
    pegadorRepouso = { x: Math.min(W - p - 150, boca.x + Math.max(110, W * 0.22)), y: Math.min(H - p - 10, boca.y + amora.altura * 0.16) };
    pegadorRepouso.x = Math.max(boca.x + 70, pegadorRepouso.x);
    moverPegador(0, 0);
  }
  function moverPegador(dx, dy) {
    puxao = { x: dx, y: dy };
    const p = pegador.offsetWidth / 2;
    pegador.style.transform = `translate(${pegadorRepouso.x + dx - p}px, ${pegadorRepouso.y + dy - p}px)`;
    desenharCorda();
  }
  function desenharCorda() {
    if (modo !== 'cabo' || !W) return;
    const s = stage.getBoundingClientRect();
    const b = amora.paraTela(438, 372);
    const bx = b.x - s.left, by = b.y - s.top;
    const px = pegadorRepouso.x + puxao.x, py = pegadorRepouso.y + puxao.y;
    const tensao = limitar(Math.hypot(puxao.x, puxao.y) / 90, 0, 1);
    const cx = (bx + px) / 2, cy = Math.max(by, py) + 50 * (1 - tensao);
    const d = `M${bx} ${by} Q${cx} ${cy} ${px} ${py}`;
    cordaSvg.querySelectorAll('path').forEach((p) => p.setAttribute('d', d));
    // ela inclina na direção do puxão (e puxa de volta)
    amora.giro.style.transform = `rotate(${tensao * 9}deg) translateX(${tensao * 3}%)`;
  }
  async function puxou() {
    puxoes++;
    som.nota(55 + puxoes * 2, 0.25, { tipo: 'sino' });
    amora.dizer(puxoes % 2 ? 'Grrr!' : 'Rrr!', { ms: 900 });
    amora.falar(400);
    if (puxoes >= 5 && !ocupado) {
      ocupado = true;
      amora.giro.style.transform = '';
      // ela solta, cai sentadinha e faz festa
      await amora.pulinho({ alto: 0.1 });
      amora.latir('Au au!');
      amora.coracoes(5);
      api.falar(FALAS_AMORA.caboFim, { interromper: true });
      api.encher('alegria', ganhou.cabo ? 0.08 : 0.35);
      ganhou.cabo = true;
      puxoes = 0;
      liberar();
      escopo.depois(1400, () => api.verificarFesta(amora));
    }
  }
  let contouNesteArrasto = false;
  arrastavel(escopo, pegador, {
    aoComecar: () => { if (modo !== 'cabo' || ocupado) return false; contouNesteArrasto = false; pegador.classList.add('apertado'); },
    aoMover: ({ dx, dy }) => {
      const p = pegador.offsetWidth / 2;
      const lx = limitar(dx, -40, Math.min(130, W - p - 4 - pegadorRepouso.x)), ly = limitar(dy, -60, Math.min(90, H - p - 4 - pegadorRepouso.y));
      moverPegador(lx, ly);
      if (!contouNesteArrasto && Math.hypot(lx, ly) > 55) { contouNesteArrasto = true; puxou(); }
    },
    aoSoltar: async ({ moveu }) => {
      pegador.classList.remove('apertado');
      if (!moveu) {
        // toque: um puxão automático
        for (let i = 1; i <= 6; i++) { moverPegador(i * 16, i * 5); await escopo.aguardar(16); }
        puxou();
      }
      // volta com mola (ela puxa de volta)
      const de = { ...puxao };
      for (let i = 1; i <= 14; i++) {
        const t = i / 14, k = Math.cos(t * Math.PI * 2.2) * (1 - t);
        moverPegador(de.x * k, de.y * k);
        await escopo.aguardar(16);
      }
      moverPegador(0, 0);
    },
  });

  // ---------------- truques ----------------
  function desenharMural() {
    mural.replaceChildren(...TRUQUES.map((t) => {
      const aprendeu = truques[t.id] >= APRENDER;
      const m = el('div.amo-medalha', { classe: aprendeu ? 'ganha' : '', dados: { truque: t.id } });
      m.innerHTML = SVG.medalha + `<span class="amo-medalha-icone">${t.svg}</span>`;
      return m;
    }));
  }
  async function fazerTruque(t, cartao) {
    fx.pular(cartao);
    som.tocar('pop');
    if (ocupado) { aFazer = () => fazerTruque(t, cartao); return; } // fica para depois deste truque
    ocupado = true;
    api.falar(FALAS_AMORA.truqueNomes[t.id], { interromper: true });
    if (t.id === 'sentar') await amora.sentar();
    else if (t.id === 'rolar') await amora.rolar();
    else await amora.pata();
    som.tocar('certo');
    const antes = truques[t.id];
    truques[t.id] = antes + 1;
    api.salvar('truques', truques);
    atualizarCartao(cartao, t);
    amora.abanar(800);
    if (antes + 1 === APRENDER) {
      // aprendeu! a medalha voa do cartão para o mural
      som.tocar('vitoria');
      api.falar(FALAS_AMORA.truqueAprendeu);
      const slot = mural.querySelector(`[data-truque="${t.id}"]`);
      const de = centro(cartao), para = centro(slot);
      const f = el('div.amo-fantasma', { html: SVG.medalha });
      f.style.width = f.style.height = `${para.r.width}px`;
      document.body.append(f);
      escopo.aoLimpar(() => f.remove());
      await fim(f.animate([
        { transform: `translate(${de.x - para.r.width / 2}px, ${de.y - para.r.height / 2}px) scale(.4)` },
        { transform: `translate(${(de.x + para.x) / 2 - para.r.width / 2}px, ${Math.min(de.y, para.y) - 120}px) scale(1.6) rotate(20deg)`, offset: 0.5 },
        { transform: `translate(${para.x - para.r.width / 2}px, ${para.y - para.r.height / 2}px) scale(1)` },
      ], { duration: 900, easing: 'cubic-bezier(.3,.1,.4,1)', fill: 'forwards' }));
      f.remove();
      desenharMural();
      fx.estrelas(mural.querySelector(`[data-truque="${t.id}"]`), { quantidade: 8 });
      amora.festa();
    } else if (antes + 1 < APRENDER) {
      api.falar(FALAS_AMORA.truqueMais);
    } else amora.coracoes(3);
    if (!ganhou.truque) { ganhou.truque = true; api.encher('alegria', 0.35); }
    liberar();
    // no meio do aprendizado não interrompe com a festa (ela acontece ao ganhar a medalha ou na casinha)
    if (truques[t.id] >= APRENDER) escopo.depois(1500, () => api.verificarFesta(amora));
  }
  function atualizarCartao(c, t) {
    const n = Math.min(APRENDER, truques[t.id]);
    c.querySelectorAll('.amo-ponto').forEach((p, i) => p.classList.toggle('feito', i < n));
    c.classList.toggle('aprendido', truques[t.id] >= APRENDER);
  }

  // ---------------- modos (barra) ----------------
  const MODOS = [
    { id: 'bola', svg: SVG.bola, rotulo: 'Bolinha', fala: FALAS_AMORA.bolinha },
    { id: 'cabo', svg: SVG.corda, rotulo: 'Cabo de guerra', fala: FALAS_AMORA.cabo },
    { id: 'truques', svg: SVG.pata, rotulo: 'Truques', fala: FALAS_AMORA.truques },
  ];
  let aFazer = null; // último pedido feito enquanto ela estava ocupada (toque nenhum some)
  function liberar() {
    ocupado = false;
    const f = aFazer; aFazer = null;
    if (f) escopo.depois(0, f);
  }
  function escolherModo(id) {
    if (ocupado) {
      barra.querySelectorAll('.amo-modo').forEach((b, i) => b.classList.toggle('ativa', MODOS[i].id === id));
      aFazer = () => escolherModo(id);
      return;
    }
    modo = id;
    stage.dataset.modo = id;
    amora.giro.style.transform = '';
    barra.replaceChildren();
    barra.dataset.modo = id === 'truques' ? 'truques' : 'grade';
    if (id === 'truques') {
      const voltar = el('button.amo-botao.amo-gaveta-voltar', { type: 'button', 'aria-label': 'Outras brincadeiras', html: SVG.bola });
      api.marcar(voltar, 'modo-bola');
      aoTocar(voltar, () => escolherModo('bola'), { som: 'toque' });
      barra.append(voltar);
      TRUQUES.forEach((t, i) => {
        const c = el('button.amo-botao.amo-truque', { type: 'button', 'aria-label': FALAS_AMORA.truqueNomes[t.id], html: t.svg, dados: { truque: t.id } });
        c.append(el('span.amo-pontos', ...Array.from({ length: APRENDER }, () => el('i.amo-ponto'))));
        api.marcar(c, `truque-${t.id}`);
        atualizarCartao(c, t);
        aoTocar(c, () => fazerTruque(t, c), { som: null, imediato: true });
        barra.append(c);
        fx.entrar(c, 80 + i * 70);
      });
    } else {
      MODOS.forEach((m, i) => {
        const b = el('button.amo-botao.amo-modo', { type: 'button', 'aria-label': m.rotulo, html: m.svg, classe: m.id === id ? 'ativa' : '' });
        api.marcar(b, `modo-${m.id}`);
        aoTocar(b, () => escolherModo(m.id), { som: 'toque' });
        barra.append(b);
        fx.entrar(b, 60 + i * 60);
      });
    }
    if (id === 'cabo') { posicionarPegador(); desenharCorda(); }
    api.instrucao(MODOS.find((m) => m.id === id).fala);
  }

  api.atalho('modo', () => modo);
  api.atalho('truques', () => ({ ...truques }));
  api.atalho('ocupado', () => ocupado);

  desenharMural();
  escolherModo('bola');
  requestAnimationFrame(() => posicionarBola());
}
