// Cena "Dormir": apagar a luz, cobrir com a cobertinha, cantiga de ninar curtinha (Brilha, brilha,
// estrelinha) e a Amora boceja e dorme (zzz). Fecha a visita com calma; o sol acorda e volta à casinha.

import { el, aoTocar } from '../../core/ui.js';
import { FALAS_AMORA } from './falas.js';
import { SVG } from './desenhos.js';
import { arrastavel, aleatorio, limitar, comVars } from './utilitarios.js';
import { botaoFerramenta, botaoGrande } from './pecas.js';

// "Brilha, brilha, estrelinha" (domínio público): [nota MIDI, duração em tempos]
const CANTIGA = [[72, 1], [72, 1], [79, 1], [79, 1], [81, 1], [81, 1], [79, 2], [77, 1], [77, 1], [76, 1], [76, 1], [74, 1], [74, 1], [72, 2]];
const TEMPO = 430;

export function cenaDormir(api, escopo) {
  const { som, fx } = api;
  const { tela, stage, barra } = api.moldura({ cena: 'dormir' });
  const janela = el('div.amo-janela.noite', el('div.amo-lua'), ...Array.from({ length: 6 }, (_, i) => comVars(el('i.amo-estrelinha'), { '--i': String(i) })));
  const abajur = el('button.amo-abajur', { type: 'button', 'aria-label': 'Abajur', html: SVG.lampada });
  api.marcar(abajur, 'abajur');
  stage.append(el('div.amo-quarto.noite', el('div.amo-parede.azul'), janela, el('div.amo-chao.madeira')));
  const amora = api.criarAmora(escopo, { visual: { laco: api.visual.laco } });
  const cama = el('div.amo-cama', { html: SVG.cama });
  const camaFundo = el('div.amo-cama-fundo');
  const coberta = el('div.amo-coberta', { html: SVG.coberta });
  api.marcar(coberta, 'coberta');
  const escuro = el('div.amo-escuro');
  const zzz = el('div.amo-zzz-camada');
  stage.append(abajur, camaFundo, amora.el, cama, coberta, escuro, zzz);
  api.raiz.append(tela);

  let W = 0, H = 0, h = 0, topoAmora = 0;
  let cobertura = 0; // 0 = coberta escondida, 1 = cobrindo até o pescoço
  api.aoMedir(escopo, stage, (w, hh) => {
    W = w; H = hh;
    h = Math.min(H * 0.72, (W * 0.5) / 0.805);
    amora.tamanho(h);
    const aw = h * 0.805;
    const chao = Math.max(8, H * 0.05);
    const esq = (W - aw) / 2 + W * 0.06;
    amora.el.style.left = `${esq}px`;
    amora.el.style.bottom = `${chao + h * 0.06}px`;
    topoAmora = H - chao - h * 0.06 - h;
    const cw = aw * 1.6;
    Object.assign(cama.style, { width: `${cw}px`, height: `${h * 0.26}px`, left: `${esq + aw / 2 - cw / 2}px`, bottom: `${chao}px` });
    Object.assign(camaFundo.style, { width: `${cw * 0.96}px`, height: `${h * 0.42}px`, left: `${esq + aw / 2 - cw * 0.48}px`, bottom: `${chao + h * 0.04}px` });
    Object.assign(coberta.style, { width: `${aw * 1.32}px`, height: `${h * 0.44}px`, left: `${esq + aw / 2 - aw * 0.66}px` });
    const ab = Math.max(72, h * 0.32);
    Object.assign(abajur.style, { width: `${ab}px`, height: `${ab}px`, left: `${Math.max(6, esq - ab * 1.3)}px`, bottom: `${chao}px` });
    posicionarCoberta(cobertura);
  });

  function posicionarCoberta(t) {
    cobertura = limitar(t, 0, 1);
    // escondida: começa abaixo do palco; coberta: topo no peito dela (y ≈ 470 na arte)
    const topoCoberto = topoAmora + h * (465 / 763);
    const topoEscondido = H + 10;
    coberta.style.top = `${topoEscondido + (topoCoberto - topoEscondido) * cobertura}px`;
  }

  // ---------------- etapas ----------------
  const ETAPAS = [
    { id: 'luz', svg: SVG.lampada, rotulo: 'Apagar a luz', fala: FALAS_AMORA.dormirLuz },
    { id: 'coberta', svg: SVG.coberta, rotulo: 'Cobertinha', fala: FALAS_AMORA.dormirCoberta },
    { id: 'musica', svg: SVG.caixinha, rotulo: 'Caixinha de música', fala: FALAS_AMORA.dormirMusica },
  ];
  let etapa = 0;
  let ocupado = false;
  const botoes = ETAPAS.map((e, i) => {
    const b = botaoFerramenta(escopo, {
      svg: e.svg, rotulo: e.rotulo, acao: e.id, marcar: api.marcar,
      aoTocar: () => fazer(e.id, b),
      aoArrastar: e.id === 'coberta' ? {
        comecar: () => { if (etapa !== 1 || ocupado) return; coberta.classList.add('segurando'); },
        mover: ({ dy }) => { if (etapa === 1 && !ocupado) posicionarCoberta(-dy / (H * 0.6)); },
        soltar: () => { coberta.classList.remove('segurando'); if (etapa === 1 && !ocupado) { if (cobertura > 0.45) cobrir(); else animarCoberta(0); } },
      } : null,
    });
    b.append(el('span.amo-passo', String(i + 1)));
    barra.append(b);
    fx.entrar(b, 120 + i * 90);
    return b;
  });
  function marcarEtapa() {
    botoes.forEach((b, i) => { b.classList.toggle('ativa', i === etapa); b.classList.toggle('feita', i < etapa); });
  }
  aoTocar(abajur, () => fazer('luz', abajur), { som: null });
  // a coberta também pode ser puxada direto no palco
  let base = 0;
  arrastavel(escopo, coberta, {
    aoComecar: () => { if (etapa !== 1 || ocupado) return false; base = cobertura; coberta.classList.add('segurando'); },
    aoMover: ({ dy }) => posicionarCoberta(base - dy / (H * 0.5)),
    aoSoltar: ({ moveu }) => { coberta.classList.remove('segurando'); if (!moveu || cobertura > 0.45) cobrir(); },
  });

  function fazer(id, alvo) {
    if (ocupado) { if (id === 'musica') notinha(alvo); else fx.pular(alvo); return; }
    const i = ETAPAS.findIndex((e) => e.id === id);
    if (i !== etapa) { fx.balancar(alvo); return; }
    if (id === 'luz') apagarLuz();
    else if (id === 'coberta') cobrir();
    else if (id === 'musica') cantar();
  }

  async function animarCoberta(para, ms = 700) {
    const de = cobertura;
    const t0 = performance.now();
    await new Promise((r) => escopo.quadro((_, t) => {
      const k = Math.min(1, (t - t0) / ms);
      const e = 1 - Math.pow(1 - k, 3);
      posicionarCoberta(de + (para - de) * e);
      if (k >= 1) { r(); return false; }
      return true;
    }));
  }

  async function apagarLuz() {
    ocupado = true;
    som.tocar('virar');
    stage.classList.add('luz-apagada');
    abajur.classList.add('apagado');
    await escopo.aguardar(250);
    amora.bocejar(); // boceja enquanto a próxima etapa já pode ser tocada
    avancar();
  }

  async function cobrir() {
    if (ocupado && etapa !== 1) return;
    ocupado = true;
    som.tocar('virar');
    await animarCoberta(1, 420);
    fx.pular(coberta);
    amora.carinho();
    await escopo.aguardar(150);
    avancar();
  }

  async function cantar() {
    ocupado = true;
    botoes[2].classList.add('tocando');
    // a cantiga toca sozinha: pausa a música de fundo do núcleo (se existir) e devolve no fim
    api.ctx.musicaDeFundo?.(false);
    escopo.aoLimpar(() => api.ctx.musicaDeFundo?.(true));
    api.falar('Brilha, brilha, estrelinha...', { interromper: true });
    const caixa = botoes[2];
    let t = 0;
    for (const [nota, tempos] of CANTIGA) {
      escopo.depois(t, () => {
        som.nota(nota, (tempos * TEMPO) / 1000 * 1.2, { vol: 0.1 });
        notinha(caixa);
      });
      t += tempos * TEMPO;
    }
    // balança devagarinho enquanto ouve
    amora.animar(amora.giro, [
      { transform: 'rotate(0deg)' }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(3deg)' }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(0deg)' },
    ], { duration: t, easing: 'ease-in-out' });
    await escopo.aguardar(t + 300);
    api.ctx.musicaDeFundo?.(true);
    botoes[2].classList.remove('tocando');
    await amora.bocejar();
    amora.dormindo(true);
    amora.quieta(true);
    stage.classList.add('dormindo');
    soltarZ();
    api.falar(FALAS_AMORA.dormirFim);
    avancar();
  }

  function notinha(origem) {
    const r = origem.getBoundingClientRect();
    const n = el('div.amo-notinha', { html: '<svg viewBox="0 0 40 50"><path d="M14 38 V8 L34 4 V32" fill="none" stroke="#3B2440" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="10" cy="39" rx="8" ry="6" fill="#FFE27A" stroke="#3B2440" stroke-width="3.5"/><ellipse cx="30" cy="33" rx="8" ry="6" fill="#FFE27A" stroke="#3B2440" stroke-width="3.5"/></svg>' });
    n.style.left = `${r.left + r.width / 2}px`; n.style.top = `${r.top}px`;
    document.body.append(n);
    escopo.aoLimpar(() => n.remove());
    const a = n.animate([
      { transform: 'translate(-50%,0) scale(.4)', opacity: 0 },
      { transform: `translate(calc(-50% + ${aleatorio(-20, 20)}px), -40px) scale(1) rotate(-10deg)`, opacity: 1, offset: 0.3 },
      { transform: `translate(calc(-50% + ${aleatorio(-50, 50)}px), -130px) scale(.8) rotate(12deg)`, opacity: 0 },
    ], { duration: 1600, easing: 'ease-out' });
    a.onfinish = () => n.remove();
  }

  function soltarZ() {
    if (!escopo.vivo || !stage.classList.contains('dormindo')) return;
    const p = amora.paraTela(470, 190), s = stage.getBoundingClientRect();
    const z = el('div.amo-z', 'z');
    z.style.left = `${p.x - s.left}px`; z.style.top = `${p.y - s.top}px`;
    z.style.fontSize = `${Math.max(22, h * 0.09)}px`;
    zzz.append(z);
    const a = z.animate([
      { transform: 'translate(0,0) scale(.5)', opacity: 0 },
      { transform: 'translate(14px,-30px) scale(1) rotate(-8deg)', opacity: 1, offset: 0.35 },
      { transform: 'translate(40px,-90px) scale(1.3) rotate(8deg)', opacity: 0 },
    ], { duration: 2600, easing: 'ease-out' });
    a.onfinish = () => z.remove();
    escopo.depois(1100, soltarZ);
  }

  function avancar() {
    etapa++;
    ocupado = false;
    marcarEtapa();
    if (etapa < ETAPAS.length) { api.instrucao(ETAPAS[etapa].fala); return; }
    // dormiu: só o solzinho para acordar (sem pressa)
    const sol = botaoGrande(escopo, { svg: SVG.sol, rotulo: 'Acordar', acao: 'acordar', marcar: api.marcar, aoTocar: acordar });
    barra.replaceChildren(sol);
    fx.entrar(sol, 600);
    api.atalho('dormindo', () => true);
  }

  async function acordar() {
    if (ocupado) return;
    ocupado = true;
    stage.classList.remove('dormindo', 'luz-apagada');
    abajur.classList.remove('apagado');
    amora.quieta(false);
    amora.dormindo(false);
    await animarCoberta(0, 350);
    amora.latir('Au au!');
    await amora.pulinho({ vezes: 2 });
    api.falar(FALAS_AMORA.acordar, { interromper: true });
    await escopo.aguardar(400);
    await api.ctx.voz.terminar(); // "bom dia" inteiro antes de voltar à casinha
    api.voltar();
  }

  api.atalho('etapa', () => ETAPAS[etapa]?.id || 'dormindo');

  marcarEtapa();
  api.instrucao(ETAPAS[0].fala);
}
