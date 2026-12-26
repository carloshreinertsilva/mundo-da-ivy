// Cena "Comer": escolher a comida certa (arrastar até a tigela ou tocar), encher o pote de água
// e contar os petiscos. Comida que não é de cachorro: a Amora faz cara de "eca" e a Ivy explica.

import { el, aoTocar } from '../../core/ui.js';
import { FALAS_AMORA } from './falas.js';
import { SVG } from './desenhos.js';
import { arrastavel, EXTENSO, sortear } from './utilitarios.js';
import { fantasma, mover, voar, centro, dentro, botaoGrande } from './pecas.js';

const BOAS = [
  { id: 'racao', svg: SVG.racao, naTigela: SVG.racaoNaTigela },
  { id: 'osso', arte: 'osso', naTigela: SVG.ossoNaTigela },
];
const RUINS = [
  { id: 'chocolate', arte: 'chocolate', fala: 'chocolate' },
  { id: 'uva', arte: 'uva', fala: 'uva' },
  { id: 'pirulito', arte: 'pirulito', fala: 'doce' },
  { id: 'bolo', arte: 'bolo', fala: 'doce' },
  { id: 'sorvete', arte: 'sorvete', fala: 'sorvete' },
  { id: 'sapato', svg: SVG.sapato, fala: 'sapato' },
  { id: 'meias', arte: 'meias', fala: 'meias' },
];

export function cenaComer(api, escopo) {
  const { ctx, som, fx } = api;
  const { tela, stage, barra } = api.moldura({ cena: 'comer' });
  stage.append(el('div.amo-cozinha', el('div.amo-azulejos'), el('div.amo-chao.madeira')));

  const amora = api.criarAmora(escopo);
  const tigela = el('div.amo-tigela', { html: SVG.tigela });
  const conteudo = el('div.amo-tigela-conteudo');
  tigela.append(conteudo);
  const pote = el('div.amo-tigela.amo-pote', { html: SVG.pote });
  const agua = el('div.amo-agua', el('div.amo-agua-nivel'));
  pote.append(agua);
  api.marcar(tigela, 'tigela');
  api.marcar(pote, 'pote');
  const contador = el('div.amo-contador');
  stage.append(amora.el, tigela, pote, contador);
  raizAppend();
  function raizAppend() { api.raiz.append(tela); }

  // layout: Amora à esquerda, tigela e pote no chão, à direita dela
  api.aoMedir(escopo, stage, (W, H) => {
    const h = Math.min(H * 0.68, (W * 0.7) / 0.805);
    amora.tamanho(h);
    const w = h * 0.805;
    const chao = Math.max(10, H * 0.07);
    const tw = Math.min(h * 0.42, W * 0.3);
    // tigela na frente das patinhas (um pouco por cima dela), pote ao lado
    let esq = Math.max(6, W * 0.03);
    let xt = esq + w * 0.56;
    const sobra = xt + tw * 2.1 - (W - 6);
    if (sobra > 0) { esq = Math.max(2, esq - sobra); xt = esq + w * 0.56; }
    amora.el.style.left = `${esq}px`;
    amora.el.style.bottom = `${chao}px`;
    for (const [i, t] of [tigela, pote].entries()) {
      t.style.width = `${tw}px`;
      t.style.left = `${Math.min(W - tw - 4, xt + i * tw * 1.06)}px`;
      t.style.bottom = `${chao - tw * 0.16}px`;
    }
  });

  let fase = 'comida';

  // ---------------- 1) escolher a comida ----------------
  function imagem(item) {
    if (item.svg) return el('div.amo-item-svg', { html: item.svg });
    const i = el('img.arte', { alt: '', src: ctx.arte(item.arte), draggable: 'false' });
    return i;
  }
  function htmlItem(item) {
    return item.svg ? item.svg : `<img class="arte" alt="" src="${ctx.arte(item.arte)}" draggable="false">`;
  }

  function montarComidas() {
    barra.replaceChildren();
    barra.dataset.modo = 'opcoes';
    const n = [3, 4, 4][api.faixa] ?? 3;
    const boa = sortear(BOAS);
    const ruins = [...RUINS].sort(() => Math.random() - 0.5).slice(0, n - 1);
    const lista = [boa, ...ruins].sort(() => Math.random() - 0.5);
    lista.forEach((item, i) => {
      const certa = item === boa;
      const b = el('button.opcao.amo-comida', { type: 'button', 'aria-label': item.id, dados: { comida: item.id } }, imagem(item));
      if (ctx.debug) { b.dataset.acao = certa ? 'comida-certa' : 'comida-errada'; if (certa) b.dataset.certa = 'sim'; }
      barra.append(b);
      fx.entrar(b, 120 + i * 80);
      let f = null;
      arrastavel(escopo, b, {
        aoComecar: ({ x, y }) => {
          if (fase !== 'comida') return false;
          b.classList.add('apertado');
          som.tocar('toque');
          f = fantasma(escopo, htmlItem(item), x, y, b.offsetWidth * 0.9, 'segurando');
          b.classList.add('vazia');
        },
        aoMover: ({ x, y }) => { if (f) { mover(f, x, y); tigela.classList.toggle('alvo', dentro(x, y, tigela, 40) || dentro(x, y, amora.el)); } },
        aoSoltar: async ({ x, y, moveu }) => {
          b.classList.remove('apertado');
          tigela.classList.remove('alvo');
          if (!f) return;
          const fant = f; f = null;
          const alvo = centro(tigela);
          // toque simples (ou soltar perto da tigela/Amora) leva a comida até a tigela
          if (!moveu || dentro(x, y, tigela, 40) || dentro(x, y, amora.el)) {
            if (certa) fase = 'comendo';
            await voar(fant, alvo.x, alvo.y - alvo.r.height * 0.25, { dur: moveu ? 160 : 320, arco: moveu ? 30 : 90, escala: 0.8 });
            if (certa) await comeu(item, fant, b);
            else await recusou(item, fant, b);
          } else {
            const volta = centro(b);
            await voar(fant, volta.x, volta.y, { dur: 220, arco: 20 });
            fant.remove();
            b.classList.remove('vazia');
          }
        },
      });
    });
  }

  async function recusou(item, fant, botao) {
    som.tocar('erro');
    amora.cheirar();
    await escopo.aguardar(250);
    amora.eca();
    api.falar(FALAS_AMORA.comerErrado[item.fala] || FALAS_AMORA.comerErrado.doce, { interromper: true });
    await escopo.aguardar(500);
    if (!botao.isConnected) { fant.remove(); return; } // já acertou outra enquanto isso
    const volta = centro(botao);
    await voar(fant, volta.x, volta.y, { dur: 300, arco: 60, giro: -20 });
    fant.remove();
    botao.classList.remove('vazia');
    botao.classList.add('nao-e');
    fx.balancar(botao);
  }

  async function comeu(item, fant, botao) {
    fant.remove();
    botao.classList.add('certa');
    som.tocar('certo');
    conteudo.innerHTML = item.naTigela;
    conteudo.classList.remove('sumindo');
    fx.pular(tigela);
    api.falar(FALAS_AMORA.comerCerto[item.id], { interromper: true });
    await escopo.aguardar(120);
    amora.dizer(FALAS_AMORA.nhac, { ms: 1400 });
    som.tocar('mordida');
    conteudo.classList.add('sumindo');
    await amora.comer(3);
    som.tocar('pop');
    amora.abanar(1300);
    amora.coracoes(4);
    api.encher('barriguinha', 0.4);
    await escopo.aguardar(150);
    iniciarAgua();
  }

  // ---------------- 2) encher o pote de água ----------------
  let nivelAgua = 0;
  function iniciarAgua() {
    fase = 'agua';
    barra.replaceChildren();
    barra.dataset.modo = 'ferramentas';
    const jarra = el('button.amo-botao.amo-ferramenta.amo-jarra', { type: 'button', 'aria-label': 'Jarra de água', html: SVG.jarra });
    api.marcar(jarra, 'jarra');
    barra.append(jarra);
    fx.entrar(jarra, 100);
    api.instrucao(FALAS_AMORA.agua);
    let f = null;
    arrastavel(escopo, jarra, {
      aoComecar: ({ x, y }) => {
        if (fase !== 'agua') return false;
        // encostou, já enche: cada toque soma um terço do pote, mesmo com a jarra ainda despejando
        som.tocar('agua');
        fx.pular(jarra);
        meta = Math.min(1, Math.max(meta, nivelAgua) + 0.36);
        jarraSozinha();
      },
      aoMover: ({ x, y, moveu }) => {
        if (fase !== 'agua') return;
        if (!f && moveu) { f = fantasma(escopo, SVG.jarra, x, y, jarra.offsetWidth, 'segurando'); jarra.classList.add('vazia'); }
        if (!f) return;
        const sobre = dentro(x, y + 40, pote, 50);
        mover(f, x, y, sobre ? 'rotate(-35deg)' : '');
        if (sobre) despejar(0.012);
      },
      aoSoltar: () => { f?.remove(); f = null; jarra.classList.remove('vazia'); },
    });

    // a jarra vai sozinha até o pote e despeja até alcançar o que os toques pediram
    let meta = 0, despejando = false;
    async function jarraSozinha() {
      if (despejando) return;
      despejando = true;
      const p = centro(pote), j0 = centro(jarra);
      const fant = fantasma(escopo, SVG.jarra, j0.x, j0.y, jarra.offsetWidth, 'segurando');
      // a água começa a subir junto com o voo
      const jarrada = (async () => {
        let parado = 0;
        while (fase === 'agua' && parado < 12) {
          if (nivelAgua < meta) { parado = 0; despejar(0.045); } else parado++;
          await escopo.aguardar(30);
        }
      })();
      await voar(fant, p.x - p.r.width * 0.15, p.y - p.r.height * 1.1, { dur: 220, arco: 50 });
      const base = `translate(${fant._x - fant.offsetWidth / 2}px, ${fant._y - fant.offsetHeight / 2}px)`;
      fant.animate([{ transform: base }, { transform: `${base} rotate(-40deg)` }], { duration: 160, easing: 'cubic-bezier(.34,1.4,.64,1)', fill: 'forwards' });
      const jato = jatoDeAgua(p.x - p.r.width * 0.3, fant._y + fant.offsetHeight * 0.1, p.y);
      await jarrada;
      jato.remove();
      fant.remove();
      despejando = false;
    }
  }
  function jatoDeAgua(x, y0, y1) {
    const j = el('div.amo-jato');
    j.style.left = `${x}px`; j.style.top = `${y0}px`; j.style.height = `${Math.max(10, y1 - y0)}px`;
    document.body.append(j);
    escopo.aoLimpar(() => j.remove());
    return j;
  }
  function despejar(q) {
    if (fase !== 'agua' || nivelAgua >= 1) return;
    nivelAgua = Math.min(1, nivelAgua + q);
    agua.style.setProperty('--nivel', String(nivelAgua));
    if (Math.random() < 0.3) som.nota(72 + Math.round(nivelAgua * 12), 0.12, { vol: 0.06 });
    if (nivelAgua >= 1) { fase = 'bebendo'; beber(); }
  }
  async function beber() {
    document.querySelectorAll('.amo-fantasma').forEach((f) => f.remove());
    barra.replaceChildren();
    await escopo.aguardar(80);
    fx.pular(pote);
    api.falar(FALAS_AMORA.aguaCheia, { interromper: true });
    amora.dizer('Lep lep!', { ms: 1600 });
    await amora.comer(2);
    agua.style.setProperty('--nivel', '0.45');
    amora.abanar(1000);
    api.encher('barriguinha', 0.3);
    await escopo.aguardar(120);
    iniciarPetiscos();
  }

  // ---------------- 3) contar os petiscos ----------------
  function iniciarPetiscos() {
    fase = 'petiscos';
    const total = [3, 4, 5][api.faixa] ?? 3;
    let jogados = 0; // ossinhos já tocados (os voos acontecem ao mesmo tempo: nenhum toque se perde)
    let dados = 0;   // ossinhos que chegaram na boca
    contador.replaceChildren(...Array.from({ length: total }, () => el('span.amo-contador-osso', { html: SVG.ossinho })));
    contador.classList.add('visivel');
    barra.replaceChildren();
    const pote2 = el('button.amo-botao.amo-ferramenta', { type: 'button', 'aria-label': 'Pote de petiscos', html: SVG.potePetisco });
    api.marcar(pote2, 'petisco');
    barra.append(pote2);
    fx.entrar(pote2, 100);
    api.instrucao(`${FALAS_AMORA.petiscos} ${EXTENSO[total]} ossinhos!`);
    aoTocar(pote2, async () => {
      if (jogados >= total) return;
      jogados++;
      fx.pular(pote2);
      const de = centro(pote2);
      const f = fantasma(escopo, SVG.ossinho, de.x, de.y, Math.min(70, de.r.width * 0.7));
      const boca = amora.paraTela(430, 360);
      amora.pulinho({ alto: 0.08, dur: 360 });
      await voar(f, boca.x, boca.y, { dur: 340, arco: 120, giro: 360, escala: 0.6 });
      f.remove();
      dados++;
      amora.falar(300);
      som.nota(64 + dados * 3, 0.3);
      contador.children[dados - 1]?.classList.add('dado');
      ctx.voz.parar();
      ctx.voz.falar(EXTENSO[dados]);
      amora.brilhos(430, 340, 2);
      if (dados >= total) {
        await escopo.aguardar(450);
        api.falar(`${EXTENSO.slice(1, total + 1).join(', ')} ${FALAS_AMORA.petiscosFim}`);
        amora.abanar(1400);
        amora.coracoes(5);
        api.encher('barriguinha', 0.3);
        await escopo.aguardar(700);
        terminar();
      }
    }, { som: 'pop', imediato: true, intervalo: 60 });
  }

  async function terminar() {
    fase = 'fim';
    if (await api.verificarFesta(amora)) return;
    // "de novo" recomeça a cena; a casinha fica no botão do topo
    barra.replaceChildren(botaoGrande(escopo, { svg: SVG.tigela, rotulo: 'Comer de novo', acao: 'de-novo', marcar: api.marcar, aoTocar: () => reiniciar() }));
    fx.entrar(barra.firstChild, 80);
  }
  function reiniciar() {
    fase = 'comida';
    nivelAgua = 0;
    agua.style.setProperty('--nivel', '0');
    conteudo.innerHTML = '';
    contador.classList.remove('visivel');
    montarComidas();
    api.instrucao(FALAS_AMORA.comerEscolher);
  }

  // atalhos de teste
  api.atalho('fase', () => fase);

  montarComidas();
  api.instrucao(FALAS_AMORA.comerEscolher);
}
