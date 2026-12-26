// Cena "Passear": a Amora anda (passinhos no lugar) e o cenário desliza em parallax (assets/bg/campo.webp,
// espelhado em ladrilhos para emendar sem costura). Aparecem coisas para ela cheirar e achar: um osso
// enterrado, uma borboleta e uma flor. Se a criança não tocar, o passeio espera na frente da coisa.

import { el, aoTocar } from '../../core/ui.js';
import { FALAS_AMORA } from './falas.js';
import { SVG } from './desenhos.js';
import { aleatorio, fim } from './utilitarios.js';
import { fantasma, voar } from './pecas.js';

const FUNDO = 'assets/bg/campo.webp';
const PROPORCAO_FUNDO = 1920 / 1072;
const SEQUENCIA = ['osso', 'borboleta', 'flor'];

export function cenaPassear(api, escopo) {
  const { ctx, som, fx } = api;
  const { tela, stage, barra } = api.moldura({ cena: 'passear' });
  const faixaFundo = el('div.amo-fundo-faixa');
  const grama = el('div.amo-grama-frente');
  const coisas = el('div.amo-coisas');
  const amora = api.criarAmora(escopo);
  api.marcar(amora.el, 'amora');
  stage.append(faixaFundo, coisas, amora.el, grama);
  api.raiz.append(tela);

  // barra: contador de achados (3 pegadinhas que viram estrelas)
  barra.dataset.modo = 'achados';
  const achadosEl = el('div.amo-achados', ...SEQUENCIA.map((id) => el('div.amo-achado', { dados: { achado: id }, html: ICONE_ACHADO(id, ctx) })));
  barra.append(achadosEl);

  let W = 0, H = 0, h = 0, xAmora = 0, chao = 0, ladrilho = 0;
  api.aoMedir(escopo, stage, (w, hh) => {
    W = w; H = hh;
    h = Math.min(H * 0.52, (W * (W > H ? 0.34 : 0.46)) / 0.805);
    amora.tamanho(h);
    chao = H * 0.1;
    xAmora = Math.max(10, W * 0.08);
    amora.el.style.left = `${xAmora}px`;
    amora.el.style.bottom = `${chao}px`;
    ladrilho = Math.ceil(H * PROPORCAO_FUNDO);
    const n = Math.ceil(W / ladrilho) + 3;
    faixaFundo.replaceChildren(...Array.from({ length: n + (n % 2) }, (_, i) => {
      const t = el('div.amo-ladrilho', { classe: i % 2 ? 'espelhado' : '' });
      t.style.width = `${ladrilho}px`;
      t.style.left = `${i * ladrilho}px`;
      t.style.backgroundImage = `url(${FUNDO})`;
      return t;
    }));
    for (const c of ativas) posicionarCoisa(c);
  });

  // ---------------- caminhada ----------------
  let deslocamento = 0;
  let andando = false;
  let pararPassos = null;
  let proximaEm = 260;
  let indice = 0;
  let achados = 0;
  const ativas = [];
  const VEL = 0.11; // px por ms (chão)

  function andar(sim) {
    if (sim === andando) return;
    andando = sim;
    if (sim) { pararPassos = amora.andarNoLugar(); stage.classList.add('andando'); }
    else { pararPassos?.(); pararPassos = null; stage.classList.remove('andando'); }
  }

  function criarCoisa(tipo) {
    const c = el('button.amo-coisa', { type: 'button', 'aria-label': tipo, dados: { coisa: tipo } });
    api.marcar(c, `coisa-${tipo}`);
    if (tipo === 'osso') c.innerHTML = SVG.monte;
    else if (tipo === 'borboleta') c.append(el('img.arte.amo-voando', { alt: '', src: ctx.arte('borboleta'), draggable: 'false' }));
    else c.append(el('img.arte', { alt: '', src: ctx.arte(['flor', 'girassol', 'tulipa'][Math.floor(Math.random() * 3)]), draggable: 'false' }));
    const item = { el: c, tipo, x: deslocamento + W + 60, achado: false };
    aoTocar(c, () => achar(item), { som: null, imediato: true });
    coisas.append(c);
    ativas.push(item);
    posicionarCoisa(item);
    return item;
  }
  function tamanhoCoisa(tipo) { return tipo === 'osso' ? h * 0.5 : tipo === 'borboleta' ? h * 0.34 : h * 0.38; }
  function posicionarCoisa(item) {
    const t = Math.max(72, tamanhoCoisa(item.tipo));
    item.el.style.width = `${t}px`;
    item.el.style.height = `${item.tipo === 'osso' ? t * 0.6 : t}px`;
    const y = item.tipo === 'borboleta' ? H - chao - h * 0.95 : H - chao - (item.tipo === 'osso' ? t * 0.5 : t * 0.95);
    item.el.style.top = `${y}px`;
    item.el.style.transform = `translateX(${item.x - deslocamento - t / 2}px)`;
  }
  /** onde a coisa para (bem na frente do focinho) */
  const pontoDeParada = () => xAmora + h * 0.805 * 1.05;

  let ocupado = false;
  escopo.quadro((dt) => {
    if (!W) return true;
    if (andando && !ocupado) {
      const proxima = ativas.find((c) => !c.achado);
      const limite = proxima ? proxima.x - pontoDeParada() - tamanhoCoisa(proxima.tipo) * 0.2 : Infinity;
      deslocamento = Math.min(deslocamento + VEL * dt, limite);
      if (proxima && deslocamento >= limite) esperar(proxima);
      if (deslocamento >= proximaEm && !proxima) {
        criarCoisa(SEQUENCIA[indice % SEQUENCIA.length] ?? 'flor');
        indice++;
        proximaEm = deslocamento + W * aleatorio(0.55, 0.8);
      }
    }
    faixaFundo.style.transform = `translateX(${-((deslocamento * 0.3) % (ladrilho * 2 || 1))}px)`;
    grama.style.backgroundPositionX = `${-deslocamento}px`;
    for (let i = ativas.length - 1; i >= 0; i--) {
      const c = ativas[i];
      posicionarCoisa(c);
      if (c.x - deslocamento < -200) { c.el.remove(); ativas.splice(i, 1); }
    }
    return true;
  });

  let esperando = null;
  function esperar(item) {
    if (esperando === item) return;
    esperando = item;
    andar(false);
    item.el.classList.add('chamando');
    amora.inclinar(8, 900);
    api.instrucao(FALAS_AMORA.passear);
  }

  async function achar(item) {
    if (item.achado || ocupado) return;
    ocupado = true;
    item.achado = true;
    som.tocar('pop');
    item.el.classList.remove('chamando');
    andar(false);
    const tipo = item.tipo;
    if (tipo === 'osso') {
      await amora.cheirar();
      for (let i = 0; i < 6; i++) amora.particula('terra', 520, 700, { dx: aleatorio(20, 90), dy: -aleatorio(20, 80), dur: 700, atraso: i * 70, tam: aleatorio(0.6, 1) });
      item.el.classList.add('cavado');
      const r = item.el.getBoundingClientRect();
      const f = fantasma(escopo, SVG.ossinho, r.left + r.width * 0.6, r.top + r.height * 0.3, h * 0.28);
      const boca = amora.paraTela(438, 372);
      await voar(f, boca.x, boca.y, { dur: 480, arco: 120, giro: 300, escala: 0.8 });
      f.remove();
      amora.pulinho({ vezes: 2 });
      amora.latir('Au au!');
    } else if (tipo === 'borboleta') {
      amora.inclinar(-10, 1600);
      amora.olhos(false);
      const img = item.el.querySelector('img');
      const r = item.el.getBoundingClientRect(), s = stage.getBoundingClientRect();
      const cabeca = amora.paraTela(380, 120);
      const dx = cabeca.x - (r.left + r.width / 2), dy = cabeca.y - (r.top + r.height / 2);
      await fim(img.animate([
        { transform: 'translate(0,0)' },
        { transform: `translate(${dx * 0.6}px, ${dy - 40}px) rotate(-15deg)`, offset: 0.3 },
        { transform: `translate(${dx - 50}px, ${dy}px) rotate(10deg)`, offset: 0.5 },
        { transform: `translate(${dx + 40}px, ${dy + 20}px) rotate(-10deg)`, offset: 0.7 },
        { transform: `translate(${dx * 0.5}px, ${-(r.top - s.top) - r.height}px) rotate(20deg)` },
      ], { duration: 1600, easing: 'ease-in-out', fill: 'forwards' }));
      amora.pulinho();
      amora.coracoes(4, { y: 160 });
    } else {
      await amora.cheirar();
      amora.dizer('Atchim!', { ms: 1200 });
      som.tocar('pop');
      await fim(amora.animar(amora.giro, [{ transform: 'none' }, { transform: 'rotate(-8deg) scale(1.05,.95)', offset: 0.3 }, { transform: 'none' }], { duration: 400 }));
      for (let i = 0; i < 7; i++) amora.particula('petala', 520, 330, { dx: aleatorio(-60, 120), dy: -aleatorio(30, 120), dur: 1200, atraso: i * 50, girar: aleatorio(-180, 180) });
      amora.abanar(1000);
    }
    som.tocar('estrela');
    api.falar(FALAS_AMORA.achou[tipo], { interromper: true });
    achados++;
    const marca = achadosEl.querySelector(`[data-achado="${tipo}"]`);
    if (marca) { marca.classList.add('achado'); fx.estrelas(marca, { quantidade: 5 }); }
    await escopo.aguardar(450);
    if (achados === 3) {
      api.falar(FALAS_AMORA.passeioBom);
      api.encher('alegria', 0.4);
      await escopo.aguardar(700);
      if (await api.verificarFesta(amora)) return;
    } else if (achados > 3 && achados % 3 === 0) api.encher('alegria', 0.08);
    esperando = null;
    ocupado = false;
    andar(true);
  }

  api.atalho('achados', () => achados);
  api.atalho('andando', () => andando);

  api.instrucao(FALAS_AMORA.passear);
  escopo.depois(500, () => andar(true));
}

function ICONE_ACHADO(id, ctx) {
  if (id === 'osso') return SVG.ossinho;
  return `<img class="arte" alt="" src="${ctx.arte(id === 'borboleta' ? 'borboleta' : 'flor')}" draggable="false">`;
}
