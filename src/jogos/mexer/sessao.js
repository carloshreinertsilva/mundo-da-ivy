// Motor de uma sessão do Mexe-Mexe (usado pela rodada e pela pausa ativa).
// Passos: aviso de segurança → movimentos / "A Amora mandou" / dança da estátua / sequências → respiração.
// Cada movimento: figura em pose (animada), fala curta, contagem visual (bolinhas/estrelas que enchem) e o
// botão grande "Consegui!" (autodeclaração; sem câmera, sem sensores). Errar não pune: na pegadinha a
// Amora ri e segue; "Fiquei parado" numa ordem de verdade só convida a fazer junto.
//
//   const s = criarSessao({ raiz, passos, faixa, rng, som, fx, guia, voz, debug, rapido, progresso,
//                           musicaDeFundo, aoFim });
//   s.iniciar();  s.destruir();
//   montarPassos(nivel, faixa, rng, { pausa })  -> lista de passos (pura; o e2e usa para contar)

import { el, botao } from '../../core/ui.js';
import { criarGuia } from '../../core/guia.js';
import { icone } from '../../core/icones.js';
import { MOVIMENTOS, GESTOS, RESPIRAR, DANCAR, movimento, falaDe, ordemMandou, ordemPegadinha } from './movimentos.js';
import { FALAS_MEXER as F, uma } from './falas.js';
import { criarFigura, precarregar } from './figura.js';
import { criarMusicaDanca } from './musica.js';
import { PARAM, MOVS_PAUSA } from './niveis.js';

// ---------------------------------------------------------------- passos
const POSES_ESTATUA = ['girafa', 'arvore', 'sapo', 'leleco', 'espreguicar'];
const SEQ_POOL = [['girafa', 'sapo', 'tatu', 'leleco', 'marchar', 'arvore', 'espreguicar', 'tocar_pes'],
  ['girafa', 'sapo', 'tatu', 'leleco', 'marchar', 'arvore', 'polichinelo', 'girar_bracos', 'tocar_pes', 'estatua']];

function poolMandou(faixa) {
  const ids = [...Object.keys(MOVIMENTOS), ...Object.keys(GESTOS)];
  return ids.filter((id) => {
    if (id === 'estatua') return false; // "Consegui!" e "Fiquei parado!" seriam os dois certos
    const m = movimento(id);
    return m.quem !== 'amora' && (m.faixaMin ?? 0) <= faixa && m.ordem;
  });
}

export function montarPassos(nivel, faixa, rng, { pausa = false } = {}) {
  const P = PARAM[faixa] || PARAM[0];
  const passos = [{ tipo: 'aviso', curto: pausa }];
  const partes = pausa
    ? [{ modo: 'alongar', movs: rng.amostra(MOVS_PAUSA.filter((id) => (movimento(id).faixaMin ?? 0) <= faixa), faixa === 2 ? 3 : 2) }]
    : nivel.partes || [];
  for (const parte of partes) {
    if (parte.modo === 'alongar') {
      for (const id of parte.movs) if (movimento(id) && (movimento(id).faixaMin ?? 0) <= faixa) passos.push({ tipo: 'mov', id });
    } else if (parte.modo === 'mandou') {
      passos.push({ tipo: 'mandou-intro' });
      const pool = rng.embaralhar(poolMandou(faixa));
      const n = parte.ordens;
      // pegadinhas: nunca na primeira ordem, nunca duas seguidas; só a partir de 5–6 anos
      const pegas = new Set();
      const p = faixa === 0 ? 0 : Math.min(parte.pegadinhas || 0, Math.floor(n / 2));
      const livres = rng.embaralhar(Array.from({ length: n - 1 }, (_, i) => i + 1));
      for (const i of livres) {
        if (pegas.size >= p) break;
        if (!pegas.has(i - 1) && !pegas.has(i + 1)) pegas.add(i);
      }
      for (let i = 0; i < n; i++) passos.push({ tipo: 'mandou', id: pool[i % pool.length], pegadinha: pegas.has(i) });
    } else if (parte.modo === 'estatua') {
      passos.push({ tipo: 'estatua-intro' });
      const poses = rng.embaralhar(POSES_ESTATUA);
      for (let i = 0; i < parte.rodadas; i++) {
        const [a, b] = P.danca;
        passos.push({ tipo: 'estatua', pose: parte.poses ? poses[i % poses.length] : null, danca: a + Math.round(rng() * (b - a)), ultima: i === parte.rodadas - 1 });
      }
    } else if (parte.modo === 'sequencia') {
      const pool = SEQ_POOL[faixa >= 1 ? 1 : 0].filter((id) => (movimento(id).faixaMin ?? 0) <= faixa);
      for (let i = 0; i < parte.seqs; i++) passos.push({ tipo: 'sequencia', ids: rng.amostra(pool, parte.tamanho), esconder: faixa >= 2 });
    }
  }
  passos.push({ tipo: 'respirar', n: pausa ? 2 : (nivel.respiros || P.respiros) });
  return passos;
}

/** quantos passos contam na barrinha de progresso */
export function totalDe(passos) {
  return passos.reduce((s, p) => s + (p.tipo === 'sequencia' ? p.ids.length : ['mov', 'mandou', 'estatua', 'respirar'].includes(p.tipo) ? 1 : 0), 0);
}

// ---------------------------------------------------------------- desenho do aviso de segurança
const OBJETOS_AVISO = [
  { e: '🪑', x: 8, y: 22 }, { e: '🪴', x: 86, y: 18 }, { e: '📺', x: 90, y: 74 }, { e: '🧸', x: 10, y: 78 },
];
function desenhoAviso(fig) {
  const objs = OBJETOS_AVISO.map((o, i) => el('div.mex-aviso-obj', { estilo: { left: `${o.x}%`, top: `${o.y}%`, '--atraso': `${i * 0.15}s` }, dados: { lado: o.x < 50 ? '-1' : '1' } },
    el('span.mex-aviso-emoji', o.e), el('span.mex-aviso-seta', { html: '<svg viewBox="0 0 24 24"><path d="M4 12h13m-5-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' })));
  return el('div.mex-aviso', el('div.mex-aviso-roda'), el('div.mex-aviso-fig', fig.el), ...objs);
}

// ---------------------------------------------------------------- sessão
export function criarSessao(o) {
  const { raiz, passos, faixa, rng, som, fx, guia, voz, debug = false, rapido = false, progresso, musicaDeFundo, aoFim, pausa = false } = o;
  const P = PARAM[faixa] || PARAM[0];
  const FATOR = rapido ? 0.05 : 1;
  const timers = new Set();
  let vivo = true;
  let feitos = 0;
  const total = totalDe(passos);
  let disseTocaConsegui = false;
  let pararDica = null;
  const musica = criarMusicaDanca(som);
  const PARADO = Symbol('parado');

  const checar = () => { if (!vivo) throw PARADO; };
  const esperar = (ms) => new Promise((ok) => {
    const t = setTimeout(() => { timers.delete(t); ok(); }, Math.max(0, ms * FATOR));
    timers.add(t);
  });

  // ---- montagem ----
  const figura = criarFigura();
  const placaEmoji = el('span.mex-placa-emoji');
  const placaNome = el('span.mex-placa-nome');
  const placa = el('div.mex-placa', placaEmoji, placaNome);
  const seloMandou = el('div.mex-selo', el('span', 'A Amora mandou'));
  const grito = el('div.mex-grito');
  const notas = el('div.mex-notas', ...['♪', '♫', '♪', '♬'].map((n, i) => el('span', { estilo: { '--i': i } }, n)));
  const respiro = el('div.mex-respiro', el('span.mex-respiro-emoji'));
  const figArea = el('div.mex-fig-area', figura.el, respiro, notas, grito);
  const seq = el('div.mex-seq');
  const contador = el('div.mex-contador');
  const amora = criarGuia('amora', { lado: 'direita' });
  const amoraCaixa = el('div.mex-amora', amora.el);
  const cena = el('div.mex-cena', placa, seloMandou, figArea, seq, contador, amoraCaixa);
  const acoes = el('div.mex-acoes');
  const caixa = el('div.mex-layout', cena, acoes);
  raiz.append(caixa);
  raiz.dataset.faixa = String(faixa);
  figura.ritmo(P.ritmo);

  precarregar([...passos.flatMap((p) => (p.id ? [movimento(p.id)] : p.ids ? p.ids.map(movimento) : [])), RESPIRAR, DANCAR, MOVIMENTOS.estatua,
    { quem: 'ivy', poses: ['aviao'] }]);

  function etapa(nome) { raiz.dataset.etapa = nome; }
  function mostrarPlaca(emoji, nome) {
    placaEmoji.textContent = emoji || '';
    placaNome.textContent = nome || '';
    placa.classList.remove('entra'); void placa.offsetWidth; placa.classList.add('entra');
  }
  function mostrarFigura(def) {
    raiz.dataset.figQuem = def.quem || 'ivy';
    return figura.mostrar(def);
  }

  // ---- fala ----
  async function falar(texto, quem = 'ivy', { esperarFim = true } = {}) {
    if (!texto) return;
    if (rapido) voz.parar();
    const g = quem === 'amora' ? amora : guia;
    const p = g.dizer(texto);
    if (!esperarFim) return;
    await Promise.race([p, esperar(rapido ? 3000 : 7000)]);
    checar();
  }

  // ---- contador (bolinhas / estrelas) ----
  function montarContador(n, { tipo = 'bolinha' } = {}) {
    contador.replaceChildren();
    contador.dataset.n = String(n);
    contador.dataset.tipo = tipo;
    contador.classList.toggle('oculto', !n);
    for (let i = 0; i < n; i++) {
      const b = el('div.mex-bolinha', { html: faixa === 0 || tipo === 'estrela' ? icone('estrela') : `<b>${i + 1}</b>` });
      contador.append(b);
    }
  }
  function encher(i) {
    const b = contador.children[i];
    if (!b) return;
    b.classList.add('cheia');
    som.nota(67 + [0, 2, 4, 5, 7, 9, 11, 12, 14, 16][i % 10], 0.22, { vol: 0.12 });
  }

  // ---- botões ----
  function criarBotao(tipo) {
    const DEF = {
      consegui: { icone: 'ok', texto: 'Consegui!', classe: 'grande grama' },
      parado: { icone: '<span class="mex-btn-emoji" aria-hidden="true">🗿</span>', texto: 'Fiquei parado!', classe: 'grande ceu' },
      congelei: { icone: '<span class="mex-btn-emoji" aria-hidden="true">❄️</span>', texto: 'Congelei!', classe: 'grande anil' },
      pronto: { icone: 'ok', texto: 'Pronto!', classe: 'grande grama' },
    }[tipo];
    const b = botao({ ...DEF, classe: `${DEF.classe} mex-botao mex-${tipo} desligado`, som: null });
    b.dataset.acao = tipo;
    return b;
  }
  function mostrarBotoes(tipos) {
    pararDica?.(); pararDica = null;
    const bs = tipos.map(criarBotao);
    acoes.replaceChildren(...bs);
    acoes.dataset.n = String(bs.length);
    return bs;
  }
  function ligar(bs, certo) {
    for (const b of bs) {
      b.classList.remove('desligado');
      if (debug) { if (b.dataset.acao === certo) b.dataset.certa = 'sim'; else delete b.dataset.certa; }
    }
  }
  function desligar(bs) { for (const b of bs) { b.classList.add('desligado'); delete b.dataset.certa; } }
  /** espera um toque em um dos botões; resolve com o tipo tocado */
  function esperarToque(bs) {
    return new Promise((ok, falha) => {
      let feito = false;
      const ouvir = (b) => (ev) => {
        if (feito || b.classList.contains('desligado') || ev.button > 0) return;
        feito = true;
        bs.forEach((x) => x.removeEventListener('pointerdown', fns.get(x)));
        b.classList.add('apertado'); setTimeout(() => b.classList.remove('apertado'), 140);
        ok(b.dataset.acao);
      };
      const fns = new Map(bs.map((b) => [b, ouvir(b)]));
      bs.forEach((b) => b.addEventListener('pointerdown', fns.get(b)));
      // destruído no meio: a promessa nunca resolve (o laço para em checar())
      cancelaveis.add(() => falha(PARADO));
    });
  }
  const cancelaveis = new Set();

  function avancar() {
    feitos++;
    progresso?.(feitos, total);
  }

  async function celebrar(b, texto) {
    som.tocar('certo');
    if (b) fx.estrelas(b, { quantidade: 7 });
    figura.pular();
    guia.comemorar();
    avancar();
    await falar(texto || uma(F.elogios, rng));
  }

  // ---------------------------------------------------------------- etapas
  async function aviso(p) {
    etapa('aviso');
    raiz.dataset.modo = 'aviso';
    mostrarPlaca('🙌', 'Espaço livre');
    const fig = criarFigura();
    fig.mostrar({ quem: 'ivy', poses: ['aviao'], anim: 'balancar', emoji: '' });
    figura.el.replaceWith(desenhoAviso(fig));
    montarContador(0);
    const [pronto] = mostrarBotoes(['pronto']);
    await falar(F.aviso);
    if (!p.curto) await falar(F.avisoBracos, 'ivy', { esperarFim: false });
    ligar([pronto], 'pronto');
    pararDica = fx.pulsar(pronto);
    guia.instrucao(F.aviso);
    await esperarToque([pronto]); checar();
    som.tocar('pop');
    raiz.querySelector('.mex-aviso')?.replaceWith(figura.el);
    if (!pausa) await falar(F.avisoPronto, 'ivy', { esperarFim: false });
  }

  /** contagem de um movimento; resolve quando acaba (ou quando `parar()` for chamado) */
  function contar(def, n, { ms } = {}) {
    let parar = false;
    let aoMetade = null;
    let passou = false;
    const metade = Math.max(1, Math.ceil(n / 2));
    const promessa = (async () => {
      for (let i = 0; i < n && !parar; i++) {
        figura.passo(i);
        encher(i);
        if (i + 1 === metade) { passou = true; aoMetade?.(); }
        await esperar(ms ?? (def.tipo === 'segurar' ? 1000 : P.ritmo));
        if (!vivo) return;
      }
    })();
    return {
      promessa,
      aoMetade: (fn) => { aoMetade = fn; if (passou) fn(); },
      parar: () => { parar = true; },
    };
  }

  async function passoMovimento(p) {
    const def = movimento(p.id);
    etapa('mov');
    raiz.dataset.modo = 'alongar';
    raiz.dataset.mov = p.id;
    mostrarPlaca(def.emoji, def.nome);
    await mostrarFigura(def); checar();
    const n = def.tipo === 'segurar' ? P.segurar : P.contagem;
    montarContador(n, { tipo: def.tipo === 'segurar' ? 'estrela' : 'bolinha' });
    const [b] = mostrarBotoes(['consegui']);
    const fala = falaDe(def, faixa);
    guia.instrucao(fala);
    await falar(fala);
    const c = contar(def, n);
    c.aoMetade(() => ligar([b], 'consegui'));
    const toque = esperarToque([b]);
    const r = await Promise.race([toque, c.promessa.then(() => 'fim')]); checar();
    if (r === 'fim') {
      ligar([b], 'consegui');
      pararDica = fx.pulsar(b);
      if (!disseTocaConsegui || faixa === 0) { disseTocaConsegui = true; falar(F.tocaConsegui, 'ivy', { esperarFim: false }); }
      await toque; checar();
    } else c.parar();
    pararDica?.(); pararDica = null;
    desligar([b]);
    await celebrar(b, def.bom);
  }

  async function passoMandouIntro() {
    etapa('mandou-intro');
    raiz.dataset.modo = 'mandou';
    mostrarPlaca('🐶', 'A Amora mandou');
    await mostrarFigura({ quem: 'amora', poses: ['sentada'], anim: 'balancar', emoji: '🐶' }); checar();
    montarContador(0);
    mostrarBotoes([]);
    amora.acenar?.();
    som.tocar('latido');
    await falar(faixa === 0 ? F.mandouIntro0 : F.mandouIntro, 'amora');
  }

  async function passoMandou(p) {
    const def = movimento(p.id);
    etapa('mandou');
    raiz.dataset.modo = 'mandou';
    raiz.dataset.mov = p.id;
    raiz.dataset.pegadinha = p.pegadinha ? 'sim' : 'nao';
    raiz.classList.toggle('mex-mandou-real', !p.pegadinha);
    mostrarPlaca(def.emoji, def.nome);
    await mostrarFigura(def); checar();
    montarContador(0);
    const bs = mostrarBotoes(faixa === 0 ? ['consegui'] : ['consegui', 'parado']);
    const certo = p.pegadinha ? 'parado' : 'consegui';
    const fala = p.pegadinha ? ordemPegadinha(def) : ordemMandou(def);
    amora.instrucao?.(fala);
    await falar(fala, 'amora');
    // um tempinho para fazer o movimento antes de responder
    for (let i = 0; i < P.mandouBatidas; i++) { figura.passo(i); await esperar(P.ritmo * 0.8); checar(); }
    for (;;) {
      ligar(bs, certo);
      const r = await esperarToque(bs); checar();
      const b = bs.find((x) => x.dataset.acao === r);
      desligar(bs);
      if (!p.pegadinha && r === 'consegui') { amora.comemorar(); await celebrar(b, def.bom); return; }
      if (p.pegadinha && r === 'parado') {
        som.tocar('certo'); fx.estrelas(b, { quantidade: 7 }); amora.comemorar(); avancar();
        await falar(F.pegadinhaBem, 'amora');
        return;
      }
      if (p.pegadinha && r === 'consegui') {
        // pegadinha: a Amora ri e segue (errar não pune)
        som.tocar('latido'); amora.girar?.(); avancar();
        await falar(F.pegadinha, 'amora');
        return;
      }
      // ordem de verdade e a criança ficou parada: convida a fazer junto e pergunta de novo
      som.tocar('pop');
      await falar(F.mandouSim, 'amora');
      for (let i = 0; i < P.mandouBatidas; i++) { figura.passo(i); await esperar(P.ritmo * 0.8); checar(); }
    }
  }

  async function passoEstatuaIntro() {
    etapa('estatua-intro');
    raiz.dataset.modo = 'estatua';
    mostrarPlaca('💃', 'Dança da estátua');
    await mostrarFigura(DANCAR); checar();
    montarContador(0);
    mostrarBotoes([]);
    await falar(F.estatuaIntro);
  }

  async function passoEstatua(p) {
    etapa('estatua-danca');
    raiz.dataset.modo = 'estatua';
    raiz.classList.add('dancando');
    mostrarPlaca('💃', 'Dança!');
    await mostrarFigura(DANCAR); checar();
    figura.ritmo(450);
    montarContador(0);
    const [b] = mostrarBotoes(['congelei']);
    musicaDeFundo?.(false);
    musica.tocar();
    falar(uma(F.dancar, rng), 'ivy', { esperarFim: false });
    // dança: a figura alterna no compasso até a música parar de surpresa
    const fim = performance.now() + p.danca * FATOR;
    let i = 0;
    while (performance.now() < fim) { figura.passo(i++); await esperar(Math.min(450, Math.max(30, (fim - performance.now()) / FATOR))); checar(); }
    musica.parar();
    raiz.classList.remove('dancando');
    etapa('estatua-congela');
    som.tocar('pop');
    const def = p.pose ? movimento(p.pose) : MOVIMENTOS.estatua;
    const texto = p.pose ? F.estatuaPose[p.pose] : F.estatua;
    grito.textContent = p.pose ? `${def.emoji} ${texto}` : texto;
    grito.classList.remove('visivel'); void grito.offsetWidth; grito.classList.add('visivel');
    mostrarPlaca(p.pose ? def.emoji : '🗿', p.pose ? def.nome : 'Estátua');
    figura.ritmo(P.ritmo);
    await mostrarFigura({ ...def, anim: 'parado' }); checar();
    voz.parar();
    falar(texto, 'ivy', { esperarFim: false });
    ligar([b], 'congelei');
    pararDica = fx.pulsar(b);
    const lembrete = setTimeout(() => { if (vivo) falar(F.tocaCongelei, 'ivy', { esperarFim: false }); }, 6000 * FATOR);
    timers.add(lembrete);
    await esperarToque([b]); checar();
    clearTimeout(lembrete);
    pararDica?.(); pararDica = null;
    desligar([b]);
    grito.classList.remove('visivel');
    som.tocar('certo');
    fx.estrelas(b, { quantidade: 6 });
    // fica paradinho enquanto as estrelas enchem
    montarContador(P.congela, { tipo: 'estrela' });
    falar(uma(F.congelou, rng), 'ivy', { esperarFim: false });
    for (let k = 0; k < P.congela; k++) { encher(k); await esperar(1000); checar(); }
    guia.comemorar();
    figura.pular();
    avancar();
    musicaDeFundo?.(true);
    if (!p.ultima) await falar(F.descongela);
    else await falar(uma(F.elogios, rng));
  }

  async function passoSequencia(p) {
    const defs = p.ids.map(movimento);
    etapa('sequencia-mostra');
    raiz.dataset.modo = 'sequencia';
    mostrarPlaca('🔢', 'Sequência');
    montarContador(0);
    mostrarBotoes([]);
    const cartas = defs.map((d) => el('div.mex-seq-carta', el('span.mex-seq-emoji', d.emoji), el('span.mex-seq-nome', d.nome)));
    seq.replaceChildren(...cartas);
    seq.classList.add('visivel');
    await falar(F.sequenciaIntro);
    for (let i = 0; i < defs.length; i++) {
      cartas.forEach((c, k) => c.classList.toggle('atual', k === i));
      await mostrarFigura(defs[i]); checar();
      guia.dizer(defs[i].nome);
      await esperar(1400); checar();
    }
    cartas.forEach((c) => c.classList.remove('atual'));
    if (p.esconder) cartas.forEach((c) => c.classList.add('escondida'));
    await falar(F.sequenciaLembra);
    etapa('sequencia');
    for (let i = 0; i < defs.length; i++) {
      const def = defs[i];
      raiz.dataset.mov = p.ids[i];
      cartas.forEach((c, k) => { c.classList.toggle('atual', k === i); if (k === i) c.classList.remove('escondida'); });
      mostrarPlaca(def.emoji, def.nome);
      await mostrarFigura(def); checar();
      const n = Math.max(3, Math.round((def.tipo === 'segurar' ? P.segurar : P.contagem) / 2));
      montarContador(n, { tipo: def.tipo === 'segurar' ? 'estrela' : 'bolinha' });
      const [b] = mostrarBotoes(['consegui']);
      const c = contar(def, n);
      c.aoMetade(() => ligar([b], 'consegui'));
      const toque = esperarToque([b]);
      const r = await Promise.race([toque, c.promessa.then(() => 'fim')]); checar();
      if (r === 'fim') { ligar([b], 'consegui'); pararDica = fx.pulsar(b); await toque; checar(); } else c.parar();
      pararDica?.(); pararDica = null;
      desligar([b]);
      cartas[i].classList.add('feita');
      som.tocar('certo');
      fx.estrelas(b, { quantidade: 5 });
      figura.pular();
      avancar();
    }
    guia.comemorar();
    await falar(uma(F.elogios, rng));
    seq.classList.remove('visivel');
    seq.replaceChildren();
  }

  async function passoRespirar(p) {
    etapa('respirar');
    raiz.dataset.modo = 'respirar';
    mostrarPlaca(RESPIRAR.emoji, RESPIRAR.nome);
    await mostrarFigura(RESPIRAR); checar();
    montarContador(p.n, { tipo: 'estrela' });
    const [b] = mostrarBotoes(['consegui']);
    guia.instrucao(F.respirarIntro);
    await falar(F.respirarIntro);
    const emoji = respiro.firstChild;
    respiro.classList.add('visivel');
    respiro.style.setProperty('--dur', `${Math.round(P.inspira * FATOR)}ms`);
    for (let i = 0; i < p.n; i++) {
      respiro.classList.remove('expira'); respiro.classList.add('inspira');
      emoji.textContent = '🌸';
      falar(F.cheiraFlor, 'ivy', { esperarFim: false });
      await esperar(P.inspira); checar();
      respiro.classList.remove('inspira'); respiro.classList.add('expira');
      emoji.textContent = '🕯️';
      falar(F.sopraVela, 'ivy', { esperarFim: false });
      await esperar(P.inspira); checar();
      encher(i);
    }
    respiro.classList.remove('inspira', 'expira', 'visivel');
    ligar([b], 'consegui');
    pararDica = fx.pulsar(b);
    falar(F.respirarFim, 'ivy', { esperarFim: false });
    await esperarToque([b]); checar();
    pararDica?.(); pararDica = null;
    desligar([b]);
    som.tocar('certo');
    fx.estrelas(b, { quantidade: 8 });
    guia.comemorar();
    avancar();
  }

  const ETAPAS = {
    aviso, mov: passoMovimento, 'mandou-intro': passoMandouIntro, mandou: passoMandou,
    'estatua-intro': passoEstatuaIntro, estatua: passoEstatua, sequencia: passoSequencia, respirar: passoRespirar,
  };

  async function rodar() {
    try {
      progresso?.(0, total);
      for (const p of passos) {
        raiz.classList.add('trocando');
        await esperar(180); checar();
        raiz.classList.remove('trocando');
        delete raiz.dataset.pegadinha;
        raiz.classList.remove('mex-mandou-real');
        await ETAPAS[p.tipo](p);
        checar();
      }
      etapa('fim');
      if (!pausa) await falar(uma(F.fim, rng));
      checar();
      aoFim?.();
    } catch (e) {
      if (e !== PARADO) console.error('[mexer] sessão', e);
    }
  }

  return {
    iniciar() { rodar(); },
    destruir() {
      vivo = false;
      musica.parar();
      pararDica?.();
      timers.forEach((t) => clearTimeout(t));
      timers.clear();
      cancelaveis.forEach((f) => f());
      amora.destruir();
    },
  };
}
