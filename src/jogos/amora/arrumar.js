// Cena "Escovar e enfeitar": a escova passa pelo pelo (brilhos) e a criança escolhe laço, óculos,
// chapéu, bandana e coleira. O que ela escolher fica salvo (ctx.salvar('visual')) e aparece nas
// próximas visitas. Os 4 primeiros itens de cada gaveta são grátis; os outros são do Clube (cadeado).

import { el, aoTocar } from '../../core/ui.js';
import { clubeAtivo, pedirAdulto } from '../../core/clube.js';
import { store } from '../../core/store.js';
import { FALAS_AMORA } from './falas.js';
import { SVG, GAVETAS, ORDEM_GAVETAS, GRATIS_POR_GAVETA, desenharEnfeite, CADEADO, NENHUM } from './desenhos.js';
import { noCorpo } from './boneca.js';
import { arrastavel, aleatorio } from './utilitarios.js';
import { fantasma, mover, botaoFerramenta } from './pecas.js';

const ICONE_GAVETA = {
  laco: () => desenharEnfeite('laco', GAVETAS.laco[1]),
  oculos: () => desenharEnfeite('oculos', GAVETAS.oculos[0]),
  chapeu: () => desenharEnfeite('chapeu', GAVETAS.chapeu[0]),
  bandana: () => desenharEnfeite('bandana', GAVETAS.bandana[0]),
  coleira: () => desenharEnfeite('coleira', GAVETAS.coleira[1]),
};

export const itemLiberado = (indice) => indice < GRATIS_POR_GAVETA || clubeAtivo();

export function cenaArrumar(api, escopo) {
  const { ctx, som, fx, guia } = api;
  const { tela, stage, barra } = api.moldura({ cena: 'arrumar' });
  stage.append(el('div.amo-camarim', el('div.amo-parede.bolinhas'), el('div.amo-espelho'), el('div.amo-chao.tapete-rosa')));
  const amora = api.criarAmora(escopo);
  api.marcar(amora.el, 'amora');
  stage.append(amora.el);
  api.raiz.append(tela);

  api.aoMedir(escopo, stage, (W, H) => {
    const h = Math.min(H * 0.74, (W * 0.7) / 0.805);
    amora.tamanho(h);
    amora.el.style.left = `${(W - h * 0.805) / 2}px`;
    amora.el.style.bottom = `${Math.max(8, H * 0.06)}px`;
  });

  let gavetaAberta = null;
  let escovado = 0;
  let escovou = false;
  let enfeitou = false;
  const metaEscova = 2600;

  // ---------------- escovar ----------------
  let cursor = null, ultimo = null;
  function comecar(x, y) {
    cursor?.remove();
    cursor = fantasma(escopo, SVG.escova, x, y, 84, 'ferramenta escova');
    ultimo = null;
    passar(x, y);
  }
  function passar(x, y) {
    if (!cursor) return;
    mover(cursor, x, y, `rotate(${Math.sin(performance.now() / 90) * 10}deg)`);
    const p = amora.deTela(x, y);
    if (ultimo && noCorpo(p.x, p.y)) {
      const d = Math.hypot(p.x - ultimo.x, p.y - ultimo.y);
      escovado += d;
      if (Math.random() < Math.min(0.9, d / 30)) amora.brilhos(p.x, p.y, 1);
      if (Math.random() < 0.08) som.tocar('pincel');
    }
    ultimo = p;
    if (!escovou && escovado >= metaEscova) terminouEscova();
  }
  function soltar(toque) {
    if (toque && ultimo && noCorpo(ultimo.x, ultimo.y)) {
      escovado += 450;
      amora.brilhos(ultimo.x, ultimo.y, 4);
      som.tocar('brilho');
      if (!escovou && escovado >= metaEscova) terminouEscova();
    }
    const c = cursor; cursor = null;
    if (c) c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }).onfinish = () => c.remove();
  }
  arrastavel(escopo, stage, {
    aoComecar: ({ x, y }) => comecar(x, y),
    aoMover: ({ x, y }) => passar(x, y),
    aoSoltar: ({ moveu }) => soltar(!moveu),
  });

  async function escovarSozinho() {
    if (cursor) return;
    const pts = [];
    for (let l = 0; l < 6; l++) {
      const y = 180 + l * 100;
      for (let k = 0; k <= 6; k++) pts.push(amora.paraTela(150 + ((l % 2 ? 6 - k : k) / 6) * 400, y));
    }
    comecar(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length && escopo.vivo; i++) {
      for (let t = 1; t <= 3; t++) passar(pts[i - 1].x + ((pts[i].x - pts[i - 1].x) * t) / 3, pts[i - 1].y + ((pts[i].y - pts[i - 1].y) * t) / 3);
      await escopo.aguardar(30);
    }
    if (!escovou) { escovado = metaEscova; terminouEscova(); }
    soltar(false);
  }

  async function terminouEscova() {
    escovou = true;
    som.tocar('estrela');
    for (let i = 0; i < 8; i++) escopo.depois(i * 90, () => amora.brilhos(aleatorio(200, 520), aleatorio(160, 680), 2));
    amora.abanar(1000);
    api.falar(FALAS_AMORA.escovado, { interromper: true });
    api.encher('limpeza', 0.3);
    botaoEscova?.classList.add('feita');
    await escopo.aguardar(1200);
    if (!gavetaAberta) api.instrucao(FALAS_AMORA.escolherEnfeite);
  }

  // ---------------- gavetas ----------------
  let botaoEscova = null;
  function mostrarInicio() {
    gavetaAberta = null;
    barra.dataset.modo = 'grade';
    barra.replaceChildren();
    botaoEscova = botaoFerramenta(escopo, {
      svg: SVG.escova, rotulo: 'Escova', acao: 'escova', marcar: api.marcar,
      aoTocar: () => escovarSozinho(),
      aoArrastar: { comecar: (p) => comecar(p.x, p.y), mover: (p) => passar(p.x, p.y), soltar: () => soltar(false) },
    });
    if (escovou) botaoEscova.classList.add('feita');
    barra.append(botaoEscova);
    ORDEM_GAVETAS.forEach((g, i) => {
      const b = el('button.amo-botao.amo-gaveta', { type: 'button', 'aria-label': FALAS_AMORA.gavetas[g], html: ICONE_GAVETA[g](), dados: { gaveta: g } });
      api.marcar(b, `gaveta-${g}`);
      aoTocar(b, () => abrirGaveta(g), { som: 'abrir' });
      barra.append(b);
      fx.entrar(b, 80 + i * 50);
    });
  }

  function abrirGaveta(g) {
    gavetaAberta = g;
    barra.dataset.modo = 'itens';
    barra.replaceChildren();
    const voltar = el('button.amo-botao.amo-gaveta-voltar', { type: 'button', 'aria-label': 'Voltar às gavetas', html: '<svg viewBox="0 0 64 64" class="amo-svg"><path d="M38 14 L18 32 L38 50" fill="none" stroke="#3B2440" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>' });
    api.marcar(voltar, 'gavetas');
    aoTocar(voltar, () => mostrarInicio(), { som: 'toque' });
    barra.append(voltar);
    const nenhum = el('button.amo-botao.amo-item', { type: 'button', 'aria-label': 'Sem enfeite', html: NENHUM, dados: { item: '' } });
    api.marcar(nenhum, 'item-nenhum');
    aoTocar(nenhum, () => escolher(g, null, -1, nenhum), { som: null, imediato: true });
    barra.append(nenhum);
    GAVETAS[g].forEach((item, i) => {
      const b = el('button.amo-botao.amo-item', { type: 'button', 'aria-label': item.fala, html: desenharEnfeite(g, item), dados: { item: item.id, gaveta: g, indice: String(i) } });
      b.dataset.tipo = g;
      if (!itemLiberado(i)) {
        b.classList.add('trancado');
        b.append(el('span.amo-cadeado', { html: CADEADO }));
      }
      api.marcar(b, `item-${g}-${i}`);
      aoTocar(b, () => escolher(g, item, i, b), { som: null, imediato: true });
      barra.append(b);
      fx.entrar(b, 60 + i * 40);
    });
    marcarEscolhido();
  }

  function marcarEscolhido() {
    if (!gavetaAberta) return;
    const atual = api.visual[gavetaAberta] || '';
    barra.querySelectorAll('.amo-item').forEach((b) => b.classList.toggle('escolhido', (b.dataset.item || '') === atual));
  }

  function escolher(g, item, indice, botao) {
    if (item && !itemLiberado(indice)) {
      fx.balancar(botao);
      pedirAdulto(guia);
      return;
    }
    const v = { ...api.visual };
    if (!item || v[g] === item.id) {
      if (!item && !v[g]) { fx.balancar(botao); return; }
      delete v[g];
      if (g === 'laco') v.laco = '';
      som.tocar('sair');
      api.falar(FALAS_AMORA.tirarEnfeite, { interromper: true });
    } else {
      v[g] = item.id;
      if (g === 'laco') delete v.chapeu; // para o laço aparecer, tira o chapéu
      som.tocar('brilho');
      api.falar(item.fala, { interromper: true });
    }
    api.salvarVisual(v);
    amora.aplicarVisual(v);
    if (v[g]) amora.enfeiteNovo(g);
    fx.pular(botao);
    marcarEscolhido();
    if (Math.random() < 0.5) amora.girarNoLugar(); else amora.pulinho({ alto: 0.08 });
    amora.coracoes(3, { y: 160 });
    if (!enfeitou && v[g]) {
      enfeitou = true;
      api.encher('alegria', 0.3);
      escopo.depois(2200, async () => {
        await api.falar(FALAS_AMORA.enfeiteSalvo);
        api.verificarFesta(amora);
      });
    } else escopo.depois(1500, () => api.verificarFesta(amora));
  }

  // o Clube pode ser liberado por um adulto enquanto a gaveta está aberta
  const pararOuvir = store.ouvir((_e, motivo) => { if (motivo === 'clube' && gavetaAberta) abrirGaveta(gavetaAberta); });
  escopo.aoLimpar(pararOuvir);

  api.atalho('escovado', () => escovado);
  api.atalho('gaveta', () => gavetaAberta);

  mostrarInicio();
  api.instrucao(FALAS_AMORA.escovar);
}
