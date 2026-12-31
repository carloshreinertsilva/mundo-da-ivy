// Mecânicas do jogo Bichos. Cada uma tem:
//   gerar(nivel, faixa, rng, estado) -> desafio { resposta, aceitas?, fala, ensino, chave?, bicho?, ... }
//   montar(api, d) -> instância { ajustar(), celebrar(d, alvo), errou?(d, alvo), apresentar?(d), novo?(d), destruir?() }
//   persistente: true quando a cena continua entre os desafios (onde mora, classificar)
//   erroNaoConta: true quando tocar no lugar errado é procurar, não errar (esconde-esconde)
// O ciclo (respostas, erros, dica, estrelas, cadência) fica em index.js; aqui só o que é próprio de cada brincadeira.
// `ensino` é UMA frase curta: é falada sem segurar o jogo.

import { el, aoTocar } from '../../core/ui.js';
import { imagemArte } from '../../core/recursos.js';
import { porExtenso } from '../../dados/falas.js';
import {
  FICHAS, GRUPOS, bichosDe, parecidos, sombrasIguais, FAMILIAS_SOMBRA, AMBIENTES, FLORESTA_OU_FAZENDA,
  CLASSES, MOVIMENTOS, COMIDAS, CONJUNTOS, PISTAS, satisfazTodas, textoPista,
} from './dados.js';
import { FALAS_BICHOS as F, oBicho, OBicho, doBicho, listaOu, nomeBicho, capitalizar } from './falas.js';
import { COBERTURAS, ONDAS, decorAmbiente, ICONES, iconePatas, ALTO_FALANTE } from './cenarios.js';
import { temSom } from './sons.js';

// sons que pedem um ouvido mais treinado (ficam fora da faixa de 3–4 anos)
const SOM_DIFICIL = ['papagaio', 'grilo', 'lobo', 'cobra', 'peru', 'coruja'];

// jeitos de ir para casa (onde mora)
const PULAM = ['coelho', 'canguru', 'sapo', 'grilo', 'macaco', 'esquilo'];
const RASTEJAM = ['cobra', 'minhoca', 'caracol'];
const VOAM = ['aguia', 'coruja', 'papagaio', 'passarinho', 'morcego', 'abelha', 'borboleta', 'joaninha'];

// ---------------- sorteios ----------------

/** escolhe um bicho da lista que ainda não saiu nesta rodada (se todos saíram, recomeça) */
function escolherNovo(rng, lista, estado) {
  let livres = lista.filter((n) => !estado.usados.has(n));
  if (!livres.length) { lista.forEach((n) => estado.usados.delete(n)); livres = lista; }
  const n = rng.escolher(livres);
  estado.usados.add(n);
  return n;
}

/** completa `base` com bichos da lista até ter `n`, sem parecidos entre si (e respeitando `pode`) */
function completar(rng, lista, base, n, { pode = () => true, iguais = parecidos } = {}) {
  const r = [...base];
  for (const c of rng.embaralhar([...lista])) {
    if (r.length >= n) break;
    if (r.some((x) => iguais(x, c)) || !pode(c)) continue;
    r.push(c);
  }
  return r;
}

const fichaDe = (n) => FICHAS[n] || {};

/** como o bicho vai até o lugar dele: voa, nada, pula, rasteja ou anda */
export function jeitoDeIr(nome, destino) {
  if (destino === 'voa' || destino === 'nada' || destino === 'anda') return destino; // classificar "anda, voa ou nada"
  const m = fichaDe(nome).move;
  if (destino === 'mar' || m === 'nada') return 'nada';
  if (m === 'voa' || VOAM.includes(nome)) return 'voa';
  if (RASTEJAM.includes(nome)) return 'rasteja';
  if (PULAM.includes(nome)) return 'pula';
  return 'anda';
}

// ---------------- peças de interface ----------------

/** cartão de bicho (opção de resposta) */
function cartaBicho(nome, { silhueta = false } = {}) {
  const img = imagemArte(nome, { classe: silhueta ? 'bic-silhueta' : '' });
  return el('button.opcao.bic-carta', { type: 'button', 'aria-label': silhueta ? 'sombra' : nomeBicho(nome) }, img);
}

/** layout padrão: cena + fileira de cartas */
function layoutComCartas(api) {
  const cena = el('div.jogo-cena.bic-cena');
  const opcoes = el('div.bic-opcoes');
  const layout = el('div.jogo-layout.bic-layout', cena, opcoes);
  api.raiz.append(layout);
  return { layout, cena, opcoes };
}

function poeCartas(api, opcoesEl, nomes, opts) {
  opcoesEl.dataset.n = String(nomes.length);
  return nomes.map((n, i) => {
    const b = cartaBicho(n, opts);
    api.alvo(b, n);
    opcoesEl.append(b);
    api.ctx.fx.entrar(b, 180 + i * 90);
    return b;
  });
}

const medir = (e) => { const r = e.getBoundingClientRect(); return { W: r.width, H: r.height }; };
const centro = (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };

/** ícone de uma pista do "Quem sou eu?" (arte existente ou ícone de cenarios.js) */
function iconePista(chave) {
  const ico = PISTAS[chave]?.ico || 'nota-musical';
  if (ico.startsWith('svg:')) return el('span.bic-dica-ico', { html: ICONES[ico.slice(4)] || '' });
  return el('span.bic-dica-ico', imagemArte(ico, { alt: '' }));
}

/** viagem de um bicho de `origem` até `destino` (voando, nadando, pulando, rastejando ou andando); devolve Promise */
function viajar(api, origem, destino, nome, jeito) {
  const r0 = origem.getBoundingClientRect();
  const r1 = destino.getBoundingClientRect();
  const v = imagemArte(nome, { classe: 'bic-viajante' });
  v.dataset.jeito = jeito;
  Object.assign(v.style, { left: `${r0.left}px`, top: `${r0.top}px`, width: `${r0.width}px`, height: `${r0.height}px` });
  document.body.append(v);
  api.temporarios.add(v);
  origem.style.visibility = 'hidden';
  const dx = r1.left + r1.width / 2 - (r0.left + r0.width / 2);
  const dy = r1.top + r1.height / 2 - (r0.top + r0.height / 2);
  const s = Math.max(0.2, r1.width / Math.max(1, r0.width));
  const T = (f, ex = 0, ey = 0, rot = 0, esc = 1, ex2 = 1) =>
    ({ transform: `translate(${dx * f + ex}px, ${dy * f + ey}px) rotate(${rot}deg) scale(${(1 + (s - 1) * f) * esc * ex2}, ${(1 + (s - 1) * f) * esc})` });
  let quadros;
  if (jeito === 'voa') { // sobe batendo asas (balança e encolhe/estica) e plana até a casa
    quadros = [T(0), T(0.15, 0, -60, -12, 1.1, 0.9), T(0.3, 0, -95, 10, 1.1, 1.1), T(0.45, 0, -95, -10, 1.1, 0.9), T(0.6, 0, -70, 8, 1.05, 1.1), T(0.8, 0, -30, -4), T(1)];
  } else if (jeito === 'nada') { // ondas, inclinando o corpo
    quadros = [T(0), T(0.2, 0, 22, -14), T(0.4, 0, -22, 14), T(0.6, 0, 22, -14), T(0.8, 0, -16, 10), T(1)];
  } else if (jeito === 'pula') { // pulos altos
    quadros = [T(0), T(0.2, 0, -70, -6, 1.05), T(0.35, 0, 0, 0, 0.92), T(0.55, 0, -65, 6, 1.05), T(0.7, 0, 0, 0, 0.92), T(0.85, 0, -40, -4), T(1)];
  } else if (jeito === 'rasteja') { // estica e encolhe colado no chão
    quadros = [T(0), T(0.2, 0, 0, 0, 1, 1.25), T(0.35, 0, 0, 0, 1, 0.85), T(0.55, 0, 0, 0, 1, 1.25), T(0.7, 0, 0, 0, 1, 0.85), T(0.85, 0, 0, 0, 1, 1.15), T(1)];
  } else { // anda: passinhos, balançando de um lado para o outro
    quadros = [T(0), T(0.14, 0, -10, -9), T(0.28, 0, 0, 9), T(0.42, 0, -10, -9), T(0.56, 0, 0, 9), T(0.7, 0, -10, -9), T(0.85, 0, 0, 6), T(1)];
  }
  const anim = v.animate(quadros, { duration: 1100, easing: 'ease-in-out', fill: 'forwards' });
  return new Promise((resolve) => {
    let feito = false;
    const fim = () => { if (feito) return; feito = true; v.remove(); api.temporarios.delete(v); resolve(); };
    anim.finished.then(fim, fim);
    api.depois(1500, fim);
  });
}

// ---------------- destinos (onde mora e classificar) ----------------
// Cena que fica entre os desafios: um bicho chega no alto e a criança toca no lugar certo.

function montarDestinos(api, d, destinos, classeExtra) {
  const chegada = el('div.bic-chegada');
  const nomeChip = el('div.bic-nome');
  const pedestal = el('div.bic-pedestal');
  chegada.append(pedestal, nomeChip);
  const caixas = el('div.bic-destinos', { dados: { n: String(destinos.length) } });
  const paineis = destinos.map((dst, i) => {
    const moradores = el('div.bic-moradores');
    const b = el('button.bic-destino', { type: 'button', classe: dst.classe, 'aria-label': dst.rotulo },
      dst.fundo || null, el('span.bic-rotulo', dst.icone ? el('span.bic-rotulo-ico', { html: dst.icone }) : null, el('span', dst.rotulo)), moradores);
    api.alvo(b, dst.valor);
    b.style.animationDelay = `${120 + i * 110}ms`;
    caixas.append(b);
    return { b, moradores };
  });
  const raiz = el('div.bic-palco-destinos', { classe: classeExtra }, chegada, caixas);
  api.raiz.append(raiz);
  let img = null;

  const inst = {
    ajustar() {
      const { W, H } = api.area();
      const deitado = W > H * 1.15;
      raiz.classList.toggle('deitado', deitado);
      // deitado: um painel ao lado do outro; em pé: faixas (até 3) ou 2×2
      const n = destinos.length;
      const cols = deitado ? n : n >= 4 ? 2 : 1;
      caixas.style.setProperty('--cols', String(cols));
      const rows = Math.ceil(n / cols);
      // em pé, a chegada divide a altura com as faixas: cada faixa precisa de pelo menos ~96 px
      const sobra = deitado ? H : H - rows * 96 - (rows - 1) * 10 - 40;
      const c = deitado ? Math.min(W * 0.2, H * 0.42, 190) : Math.min(H * 0.16, W * 0.38, 160, sobra);
      raiz.style.setProperty('--chegada', `${Math.max(64, Math.floor(c))}px`);
      // moradores: cabem uns 6 por painel, abaixo do nome
      const r = paineis[0].b.getBoundingClientRect();
      const topo = paineis[0].moradores.offsetTop || 48;
      const m = Math.max(28, Math.min(58, (r.width - 16) / 3.4, (r.height - topo - 8) / 2.2));
      raiz.style.setProperty('--morador', `${Math.floor(m)}px`);
    },
    novo(dn) {
      img?.remove();
      img = imagemArte(dn.bicho, { classe: 'bic-chegando' });
      pedestal.replaceChildren(img);
      nomeChip.textContent = nomeBicho(dn.bicho);
      nomeChip.classList.remove('entra'); void nomeChip.offsetWidth; nomeChip.classList.add('entra');
    },
    async celebrar(dn, alvo) {
      const painel = paineis.find((p) => p.b === alvo);
      const mini = imagemArte(dn.bicho, { classe: 'bic-morador' });
      mini.style.visibility = 'hidden';
      painel.moradores.append(mini);
      await viajar(api, img, mini, dn.bicho, jeitoDeIr(dn.bicho, dn.jeito ?? alvo.dataset.valor));
      mini.style.visibility = '';
      mini.classList.add('chegou');
      api.ctx.fx.pular(alvo);
      const c = centro(mini);
      api.ctx.fx.confete(c.x, c.y, { quantidade: 30 });
    },
  };
  inst.novo(d);
  return inst;
}

/** escolhe o destino menos usado até agora e um bicho dele */
function sortearParaDestinos(rng, estado, porDestino, d0 = {}) {
  const chaves = Object.keys(porDestino).filter((k) => porDestino[k].length);
  const menor = Math.min(...chaves.map((k) => estado.contagem[k] || 0));
  const candidatos = chaves.filter((k) => (estado.contagem[k] || 0) === menor && k !== estado.ultimoDestino);
  const k = rng.escolher(candidatos.length ? candidatos : chaves);
  estado.contagem[k] = (estado.contagem[k] || 0) + 1;
  estado.ultimoDestino = k;
  return { ...d0, valor: k, bicho: escolherNovo(rng, porDestino[k], estado) };
}

// ---------------- "Quem sou eu?": opções que só uma resposta satisfaz ----------------

/** gera { resposta, dicas, opcoes } garantindo que NENHUMA opção errada satisfaz todas as dicas mostradas */
export function gerarQuemSou(rng, estado, nDicas, nOpcoes) {
  const lista = Object.keys(FICHAS).filter((n) => (FICHAS[n].dicas || []).length >= 2);
  for (let tentativa = 0; tentativa < 30; tentativa++) {
    const r = escolherNovo(rng, lista, estado);
    const dicas = fichaDe(r).dicas.slice(0, nDicas);
    const opcoes = completar(rng, lista, [r], nOpcoes, { pode: (c) => !satisfazTodas(c, dicas) });
    if (opcoes.length === nOpcoes && satisfazTodas(r, dicas)) return { resposta: r, dicas, opcoes: rng.embaralhar(opcoes) };
  }
  throw new Error('quemsou: não achei opções sem ambiguidade');
}

// ---------------- as mecânicas ----------------

export const MECANICAS = {
  // ======== Quem é pela sombra? ========
  sombra: {
    gerar(nv, faixa, rng, estado) {
      const lista = bichosDe(nv.bichos, (f) => f.sombra);
      const alvos = lista.filter((n) => FICHAS[n].sombraAlvo !== false); // silhuetas pouco reconhecíveis não viram pergunta
      const r = escolherNovo(rng, alvos, estado);
      let opcoes;
      if (nv.dificil) { // mesma família de silhueta (mais parecidas), mas nunca iguais
        const fam = FAMILIAS_SOMBRA.find((g) => g.includes(r)) || lista;
        const daFamilia = fam.filter((n) => lista.includes(n));
        opcoes = completar(rng, daFamilia, [r], nv.opcoes, { iguais: sombrasIguais });
        if (opcoes.length < nv.opcoes) opcoes = completar(rng, lista, opcoes, nv.opcoes, { iguais: sombrasIguais });
      } else {
        opcoes = completar(rng, lista, [r], nv.opcoes);
      }
      return {
        resposta: r, opcoes: rng.embaralhar(opcoes), inversa: !!nv.inversa,
        fala: nv.inversa ? `${F.sombraInversa} ${doBicho(r)}?` : F.sombra,
        ensino: fichaDe(r).fato,
      };
    },
    montar(api, d) {
      const { cena, opcoes } = layoutComCartas(api);
      const figura = imagemArte(d.resposta, { classe: d.inversa ? 'bic-figura' : 'bic-figura bic-sombra' });
      const holofote = el('div.bic-holofote', figura);
      cena.append(holofote);
      poeCartas(api, opcoes, d.opcoes, { silhueta: d.inversa });
      return {
        ajustar() {
          const { W, H } = medir(cena);
          holofote.style.setProperty('--h', `${Math.floor(Math.max(120, Math.min(W - 30, H - 30, 460)))}px`);
          api.ajustarCartas(opcoes, d.opcoes.length);
        },
        async celebrar(dd, alvo) {
          if (dd.inversa) {
            alvo.querySelector('img')?.classList.add('acesa');
            api.ctx.fx.pular(figura);
          } else {
            figura.classList.add('acesa');
            holofote.classList.add('aceso');
          }
          const c = centro(figura);
          api.ctx.fx.confete(c.x, c.y, { quantidade: 45 });
        },
      };
    },
  },

  // ======== Quem faz esse som? ========
  som: {
    gerar(nv, faixa, rng, estado) {
      const lista = bichosDe(nv.bichos, (f, n) => !!f.som && temSom(n) && (faixa > 0 || !SOM_DIFICIL.includes(n)));
      const r = escolherNovo(rng, lista, estado);
      const opcoes = rng.embaralhar(completar(rng, lista, [r], nv.opcoes));
      const f = fichaDe(r);
      return {
        resposta: r, opcoes, som: f.som, ler: !!nv.ler,
        fala: nv.ler ? F.lerBalao : `${F.quemFaz} ${f.som}?`,
        ensino: `${OBicho(r)} faz ${f.som}!`,
      };
    },
    montar(api, d) {
      const { cena, opcoes } = layoutComCartas(api);
      const balao = el('div.bic-balao-som', el('span', d.som));
      // botão grande "ouvir de novo": toca o som sintetizado do bicho
      const ouvir = el('button.bic-ouvir', { type: 'button', 'aria-label': F.ouvirDeNovo },
        el('span.bic-ouvir-ico', { html: ALTO_FALANTE }), el('span.bic-ouvir-txt', F.ouvirDeNovo));
      aoTocar(ouvir, () => {
        api.ctx.fx.pular(ouvir);
        api.ctx.voz.parar();
        api.tocarBicho(d.resposta);
        balao.classList.remove('tocando'); void balao.offsetWidth; balao.classList.add('tocando');
      });
      cena.append(el('div.bic-som', balao, ouvir));
      poeCartas(api, opcoes, d.opcoes);
      let falou = false;
      return {
        ajustar() {
          const { W, H } = medir(cena);
          const letras = Math.max(4, d.som.length);
          const fonte = Math.max(30, Math.min(110, (W * 0.8) / (letras * 0.62), H * 0.24));
          balao.style.setProperty('--fonte', `${Math.floor(fonte)}px`);
          ouvir.style.setProperty('--b', `${Math.floor(Math.max(80, Math.min(120, H * 0.3)))}px`);
          api.ajustarCartas(opcoes, d.opcoes.length);
        },
        async apresentar(dd) {
          if (falou) return;
          falou = true;
          // primeiro o som do bicho, depois a pergunta (no "Lê o balão" o som só toca no botão)
          if (!dd.ler) {
            balao.classList.add('tocando');
            const ms = api.tocarBicho(dd.resposta);
            await api.aguardar(Math.min(ms, 1400) + 150);
            if (!api.vivo() || balao.classList.contains('respondido')) return;
          }
          api.ctx.guia.dizer(dd.fala);
        },
        async celebrar(dd, alvo) {
          balao.classList.add('respondido');
          alvo.append(el('span.bic-mini-balao', dd.som));
          api.ctx.fx.pular(alvo);
        },
      };
    },
  },

  // ======== Esconde-esconde ========
  esconde: {
    erroNaoConta: true, // abrir a moita errada é procurar: não tira estrela
    gerar(nv, faixa, rng, estado) {
      const lista = nv.cobertura === 'nuvem' ? bichosDe('ceu') : bichosDe(nv.bichos, (f) => f.espia);
      const r = escolherNovo(rng, lista, estado);
      const escondidos = rng.embaralhar(completar(rng, lista, [r], nv.n || 3));
      const primeira = !estado.jaEscondeu;
      estado.jaEscondeu = true;
      return {
        resposta: r, escondidos, cobertura: nv.cobertura || 'moita', espiar: nv.espiar || 0,
        fala: `${primeira ? F.esconderam + ' ' : ''}${F.cade} ${oBicho(r)}?`,
        ensino: fichaDe(r).fato,
      };
    },
    montar(api, d) {
      const grade = el('div.bic-esconderijos');
      const cena = el('div.bic-esconde', { classe: `cob-${d.cobertura}` }, el('div.bic-sol'), grade);
      api.raiz.append(cena);
      const descer = [0, 3, 5][Math.max(0, Math.min(2, d.espiar))];
      let alvoEl = null;
      d.escondidos.forEach((nome, i) => {
        const espiando = el('div.bic-espiando', imagemArte(nome));
        espiando.style.setProperty('--dx', `${api.rng.int(-14, 14)}%`);
        espiando.style.setProperty('--giro', `${api.rng.int(-16, 16)}deg`);
        espiando.style.setProperty('--desce', `${descer}%`);
        const b = el('button.bic-esconderijo', { type: 'button', 'aria-label': d.cobertura },
          espiando, el('div.bic-cobertura', { html: COBERTURAS[d.cobertura] }));
        b.style.setProperty('--dy', `${(i % 2 ? 1 : -1) * api.rng.int(0, 6)}px`);
        b.style.animationDelay = `${100 + i * 110}ms`;
        api.alvo(b, nome);
        grade.append(b);
        if (nome === d.resposta) alvoEl = b;
      });
      // pista: de tempos em tempos o bicho procurado espia mais alto e a moita dele mexe
      let achado = false;
      const mexer = () => {
        if (achado || !api.vivo() || !alvoEl?.isConnected) return;
        alvoEl.classList.remove('mexendo'); void alvoEl.offsetWidth; alvoEl.classList.add('mexendo');
        alvoEl.dataset.mexeu = String((+alvoEl.dataset.mexeu || 0) + 1);
        api.depois(1000, () => alvoEl.classList.remove('mexendo'));
        api.depois(3400, mexer);
      };
      api.depois(2600, mexer);
      return {
        ajustar() {
          // grade com mais de uma coluna sempre que der (fica com cara de paisagem, não de fila)
          const { W, H } = medir(cena);
          const n = d.escondidos.length;
          let melhor = { s: 0, cols: 1 };
          for (let cols = 1; cols <= n; cols++) {
            const rows = Math.ceil(n / cols);
            const s = Math.min(240, (W - 28) / (cols * 1.24), (H - 40) / (rows * 1.3));
            const nota = s * (n >= 3 && cols === 1 ? 0.6 : 1);
            if (nota > melhor.nota || !melhor.nota) melhor = { s, cols, nota };
          }
          const s = Math.floor(Math.max(92, melhor.s));
          grade.style.setProperty('--s', `${s}px`);
          grade.style.width = `${melhor.cols * s + (melhor.cols - 1) * Math.ceil(s * 0.22) + 4}px`;
        },
        errou(dd, alvo) {
          alvo.classList.add('aberto');
          return `${capitalizar(nomeBicho(alvo.dataset.valor))}! ${F.procuraDeNovo}`;
        },
        async celebrar(dd, alvo) {
          achado = true;
          alvo.classList.remove('mexendo');
          alvo.classList.add('aberto', 'achado');
          const c = centro(alvo);
          api.ctx.fx.confete(c.x, c.y, { quantidade: 50 });
        },
        destruir() { achado = true; },
      };
    },
  },

  // ======== Onde mora? ========
  mora: {
    persistente: true,
    gerar(nv, faixa, rng, estado) {
      const amb = nv.ambientes;
      // bichos que também aparecem na fazenda ficam fora quando fazenda e floresta estão na tela
      const ambiguo = (n) => amb.includes('fazenda') && amb.includes('floresta') && FLORESTA_OU_FAZENDA.includes(n);
      const porDestino = {};
      for (const a of amb) porDestino[a] = Object.keys(FICHAS).filter((n) => FICHAS[n].mora === a && !ambiguo(n));
      const { valor, bicho } = sortearParaDestinos(rng, estado, porDestino);
      const primeira = !estado.jaMorou;
      estado.jaMorou = true;
      const tambem = fichaDe(bicho).moraTambem;
      const aceitas = tambem && amb.includes(tambem) ? [valor, tambem] : [valor];
      return {
        chave: 'mora:' + amb.join(','), resposta: valor, aceitas, bicho, jeito: null, ambientes: amb,
        fala: `${F.ondeMora} ${oBicho(bicho)}?${primeira ? ' ' + F.tocaNaCasa : ''}`,
        ensino: aceitas.length > 1
          ? `${OBicho(bicho)} mora ${AMBIENTES[valor].fala} e nada ${AMBIENTES[tambem].fala}!`
          : `${OBicho(bicho)} mora ${AMBIENTES[valor].fala}!`,
      };
    },
    montar(api, d) {
      const destinos = d.ambientes.map((a) => ({
        valor: a, rotulo: AMBIENTES[a].rotulo, classe: `amb-${a}`,
        fundo: el('div.bic-fundo', { html: (a === 'mar' ? `<div class="bic-ondas">${ONDAS}</div>` : '') + decorAmbiente(a) }),
      }));
      return montarDestinos(api, d, destinos, 'bic-mora');
    },
  },

  // ======== Classificar ========
  classificar: {
    persistente: true,
    gerar(nv, faixa, rng, estado) {
      const campo = { move: 'move', classe: 'classe', patas: 'patas', come: 'come' }[nv.criterio];
      const porDestino = {};
      for (const c of nv.caixas) porDestino[c] = Object.keys(FICHAS).filter((n) => FICHAS[n][campo] === c);
      estado.nClassificar = (estado.nClassificar || 0) + 1;
      let escolha;
      const truques = Object.keys(FICHAS).filter((n) => FICHAS[n].curiosidade && nv.caixas.includes(FICHAS[n][campo]) && !estado.usados.has(n));
      if (nv.truque && (estado.nClassificar === 3 || estado.nClassificar === 5) && truques.length) {
        const bicho = rng.escolher(truques);
        estado.usados.add(bicho);
        escolha = { valor: FICHAS[bicho][campo], bicho };
      } else {
        escolha = sortearParaDestinos(rng, estado, porDestino);
      }
      const { valor, bicho } = escolha;
      const f = fichaDe(bicho);
      const O = OBicho(bicho);
      let fala, ensino;
      if (nv.criterio === 'move') {
        fala = `${O} ${listaOu(nv.caixas.map((c) => MOVIMENTOS[c].verbo))}?`;
        ensino = `${O} ${MOVIMENTOS[valor].verbo}!`;
      } else if (nv.criterio === 'classe') {
        fala = `${O} é ${listaOu(nv.caixas.map((c) => CLASSES[c].rotulo.toLowerCase()))}?`;
        ensino = f.curiosidade || `${O} é ${CLASSES[valor].rotulo.toLowerCase()}!`;
      } else if (nv.criterio === 'patas') {
        fala = `${F.quantasPatas} ${oBicho(bicho)}?`;
        ensino = `${O} tem ${porExtenso(valor, { feminino: true })} patas!`;
      } else {
        fala = `${O} ${F.come}`;
        ensino = `${O} come ${COMIDAS[valor].fala}!`;
      }
      return {
        chave: `classificar:${nv.criterio}:${nv.caixas.join(',')}`, resposta: String(valor), bicho,
        jeito: nv.criterio === 'move' ? valor : null, criterio: nv.criterio, caixas: nv.caixas, fala, ensino,
      };
    },
    montar(api, d) {
      const destinos = d.caixas.map((c) => {
        let rotulo, icone;
        if (d.criterio === 'move') { rotulo = MOVIMENTOS[c].rotulo; icone = ICONES[c]; }
        else if (d.criterio === 'classe') { rotulo = CLASSES[c].rotulo; icone = ICONES[c]; }
        else if (d.criterio === 'patas') { rotulo = `${c} patas`; icone = iconePatas(c); }
        else { rotulo = COMIDAS[c].rotulo; icone = ICONES[c]; }
        return { valor: String(c), rotulo, icone, classe: `caixa-${String(c)}`, fundo: el('div.bic-marca', { html: icone }) };
      });
      return montarDestinos(api, d, destinos, 'bic-classificar');
    },
  },

  // ======== Quem é diferente? ========
  diferente: {
    gerar(nv, faixa, rng, estado) {
      const opcoesConj = (nv.conjuntos || ['mar']).filter((c) => c !== estado.ultimoConjunto);
      const chave = rng.escolher(opcoesConj.length ? opcoesConj : nv.conjuntos);
      estado.ultimoConjunto = chave;
      const C = CONJUNTOS[chave];
      const membros = rng.amostra(C.membros, 3);
      const intrusos = C.intrusos.filter((n) => !estado.usados.has(n));
      const intruso = rng.escolher(intrusos.length ? intrusos : C.intrusos);
      estado.usados.add(intruso);
      const curiosa = faixa >= 2 && fichaDe(intruso).curiosidade;
      return {
        resposta: intruso, membros, opcoes: rng.embaralhar([...membros, intruso]), conjunto: chave,
        // o critério é sempre dito ("Um deles não mora no gelo"): sem ele, "diferente" teria várias respostas
        fala: faixa >= 2 ? C.pergunta : `${F.quemDiferente} ${C.criterio}`,
        chip: C.chip,
        ensino: curiosa || C.explica(OBicho(intruso), intruso),
      };
    },
    montar(api, d) {
      const chip = el('div.jogo-pergunta.bic-chip', d.chip);
      const grade = el('div.bic-grade4');
      const cena = el('div.jogo-cena.bic-diferente', chip, grade);
      api.raiz.append(cena);
      const cartas = poeCartas(api, grade, d.opcoes);
      return {
        ajustar() {
          const { W, H } = medir(cena);
          const deitado = W > H * 1.3;
          const cols = deitado ? 4 : 2, rows = deitado ? 1 : 2;
          const s = Math.max(84, Math.min(220, (W - 40 - (cols - 1) * 16) / cols, (H - 100 - (rows - 1) * 16) / rows));
          grade.style.setProperty('--s', `${Math.floor(s)}px`);
          grade.style.gridTemplateColumns = `repeat(${cols}, var(--s))`;
        },
        async celebrar(dd, alvo) {
          cartas.forEach((c) => { if (c !== alvo) c.classList.add('bic-juntos'); });
          chip.textContent = CONJUNTOS[dd.conjunto].nomeGrupo;
          chip.classList.add('respondida');
          api.ctx.fx.pular(alvo);
        },
      };
    },
  },

  // ======== Quem sou eu? ========
  quemsou: {
    gerar(nv, faixa, rng, estado) {
      const { resposta: r, dicas, opcoes } = gerarQuemSou(rng, estado, nv.dicas || 3, nv.opcoes);
      const textos = dicas.map(textoPista);
      return {
        resposta: r, opcoes, dicas, textos,
        fala: `${F.quemSouEu} ${textos.join(' ')}`,
        ensino: fichaDe(r).fato,
      };
    },
    montar(api, d) {
      const { cena, opcoes } = layoutComCartas(api);
      const frente = el('div.bic-misterio-frente', '?');
      const verso = el('div.bic-misterio-verso', imagemArte(d.resposta));
      const misterio = el('div.bic-misterio', el('div.bic-misterio-giro', frente, verso));
      const lista = el('ol.bic-dicas', d.dicas.map((k, i) => el('li.bic-dica', { dados: { pista: k } }, iconePista(k), el('span.bic-dica-txt', d.textos[i]))));
      const bloco = el('div.bic-quemsou', misterio, lista);
      cena.append(bloco);
      poeCartas(api, opcoes, d.opcoes);
      let parar = false;
      return {
        ajustar() {
          const { W, H } = medir(cena);
          const deitado = W > H * 1.2;
          bloco.classList.toggle('deitado', deitado);
          const m = deitado ? Math.min(H * 0.6, W * 0.3, 220) : Math.min(H * 0.3, W * 0.42, 200);
          bloco.style.setProperty('--m', `${Math.floor(Math.max(72, m))}px`);
          api.ajustarCartas(opcoes, d.opcoes.length);
        },
        async apresentar(dd) {
          const { guia } = api.ctx;
          await Promise.race([guia.dizer(F.quemSouEu), api.aguardar(2500)]);
          const itens = [...lista.children];
          for (let i = 0; i < itens.length; i++) {
            if (parar || !api.vivo()) return;
            itens[i].classList.add('visivel');
            await Promise.race([guia.dizer(dd.textos[i]), api.aguardar(5000)]);
          }
        },
        async celebrar() {
          parar = true;
          [...lista.children].forEach((li) => li.classList.add('visivel'));
          misterio.classList.add('revelado');
        },
      };
    },
  },
};

export const TIPOS = Object.keys(MECANICAS);
export { GRUPOS };
