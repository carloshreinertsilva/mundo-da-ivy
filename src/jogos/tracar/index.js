// Jogo Escrever: seguir o tracejado com o dedo (linhas, formas, números, letras e palavras).
// Contrato do PLANO §6. Regras de ouro: nada "errado" — sair do caminho só não avança; levantar o dedo
// guarda o progresso; tolerância generosa por faixa; parado 6 s, a mãozinha mostra o próximo trecho.
//
// Validação do traço: o dedo "engata" só perto do PONTO ATUAL (anel verde). Engatado, o progresso segue a
// projeção do dedo no caminho, olhando só uma janela curta à frente, e só quando o dedo anda para a frente.
// Saiu do corredor (além de uma margem), o traço "solta": o progresso fica, mas é preciso voltar ao ponto
// atual. Assim atalho, rabisco e contramão não avançam; quem segue o caminho avança sem perceber nada disso.

import { niveisDaFaixa } from './niveis.js';
import { forma as resolverForma } from './formas.js';
import { montarForma, urlFigura, pontoNoTraco } from './desenho.js';
import { FALAS_TRACAR } from './falas.js';
import { FALAS, umaDe } from '../../dados/falas.js';
import { el, aoTocar } from '../../core/ui.js';
import { rotuloArte } from '../../core/recursos.js';

const TOLERANCIA = [0.14, 0.10, 0.07]; // raio de tolerância em fração do tamanho da forma, por faixa...
const RAIO_PX = [[40, 56], [30, 40], [26, 34]]; // ...com piso e teto em px de tela (um dedo tem ~40 px)
const JANELA = [2.0, 1.5, 1.5];         // quanto à frente do ponto atual o dedo pode puxar (em raios)
const MARGEM = [1.35, 1.2, 1.2];        // além de MARGEM × raio do caminho, o traço solta
const PARADO_MS = [6000, 12000, 20000]; // sem avançar: a mãozinha demonstra (falando só nas 3 primeiras vezes)
const COMEMORACAO_MS = 1000;            // forma pronta → próxima (um toque pula)
const VEL_LENTA = 400;                  // px/s: dedo deslizando devagar até a bolinha verde inicia o traço
const PARADA_MS = 150;                  // ...ou parando nela por esse tempo
const BICHOS = ['abelha', 'joaninha', 'borboleta', 'amora', 'pintinho', 'carro', 'peixe', 'caracol'];
const ESCALA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]; // pentatônica para as notinhas do progresso

const MAO_ICONE = `<svg viewBox="0 0 64 64" aria-hidden="true"><g transform="translate(24 8) rotate(-18)">
  <rect x="-9" y="20" width="40" height="34" rx="13" fill="#FFE1C4" stroke="#3B2440" stroke-width="4"/>
  <ellipse cx="-9" cy="37" rx="7" ry="11" fill="#FFE1C4" stroke="#3B2440" stroke-width="4" transform="rotate(-30 -9 37)"/>
  <rect x="-7" y="-4" width="14" height="40" rx="7" fill="#FFE1C4" stroke="#3B2440" stroke-width="4"/>
  <path d="M8 28 V22 M20 28 V20" stroke="#3B2440" stroke-width="3.5" stroke-linecap="round"/></g></svg>`;

export default {
  falas: FALAS_TRACAR, // frases fixas: baixadas ao abrir, para soarem na hora (voz.adiantar)
  id: 'tracar',
  nome: 'Escrever',
  cor: '#3D6FD9',
  tipo: 'rodada',
  estilo: new URL('./estilo.css', import.meta.url).href,

  niveis(faixa) { return niveisDaFaixa(faixa); },

  criar(ctx) {
    const { palco, nivel, faixa, rng, som, guia, fx } = ctx;
    const formas = nivel.formas.map(resolverForma);
    const total = formas.length;
    const semTracejado = !!nivel.semTracejado;
    const timers = new Set();
    let vivo = true;
    let raf = 0;
    let rafCamera = 0;

    const depois = (ms, fn) => { const t = setTimeout(() => { timers.delete(t); if (vivo) fn(); }, ms); timers.add(t); return t; };
    const aguardar = (ms) => new Promise((r) => depois(ms, r));

    // ---------------- estado ----------------
    let iForma = -1;
    let des = null;            // desenho atual (montarForma)
    let iTraco = 0;            // traço atual
    let idx = 0;               // índice do ponto amostrado até onde o traço foi pintado
    let R = 10, R2 = 100;      // tolerância (unidades do svg)
    let janela = 40;           // quantos pontos à frente o dedo pode puxar
    let atras = 10;            // quantos pontos para trás entram na busca do ponto mais perto
    let capEvento = 40;        // avanço máximo (em pontos) por evento do dedo
    let ponteiro = null;       // pointerId do dedo que está traçando (ignora os outros)
    let engatado = false;      // o dedo encostou no ponto atual e está dentro do corredor
    let ultimoEngatado = null; // último ponto do dedo engatado (svg)
    let lento = false;         // o último movimento do dedo foi devagar (px/s < VEL_LENTA)
    let ultimoEvT = 0, ultimoEvXY = null; // para medir a velocidade do dedo (tela)
    let esperaParada = 0;      // timer: dedo parado na bolinha verde inicia o traço
    let ultimo = null;         // último ponto do dedo (unidades do svg)
    let ultimoAvanco = 0;      // quando o traço avançou (ou a mãozinha terminou) pela última vez
    let nParado = 0;           // quantas demonstrações seguidas sem a criança avançar
    let foraDesde = 0;         // desde quando o dedo está longe do caminho
    let ultimaFalaVolta = 0;
    let travado = true;        // durante falas de início, transições e comemoração
    let usouAjuda = false;
    let demo = null;           // { inicio, s0, s1, dur }
    let notaFeita = 0;
    let figuraEl = null;
    let rastros = [];          // o que a criança traçou nesta forma (listas de pontos do svg)
    let rastroAtual = null;
    let pularComemoracao = null; // resolve a espera da comemoração (toque)
    let comemoracaoDesde = 0;
    const marcos = [];         // { tipo, t } para medir transições (debug)
    const marco = (tipo) => { if (ctx.debug) marcos.push({ tipo, t: performance.now(), forma: iForma }); };

    // ---------------- layout ----------------
    const raiz = el('div.trc-raiz');
    const quadro = el('div.trc-quadro');
    const ajuda = el('button.botao.redondo.anil.trc-ajuda', { type: 'button', 'aria-label': 'Ajuda', html: MAO_ICONE });
    const fila = el('div.trc-fila');
    const barra = el('div.trc-barra', ajuda, fila);
    raiz.append(quadro, barra);
    palco.append(raiz);
    palco.classList.add('trc-palco');

    const chips = formas.map((f) => {
      const c = el('div.trc-chip');
      if (f.tipo === 'pre' || f.tipo === 'caminho') {
        c.classList.add('desenho');
        c.innerHTML = `<svg viewBox="-6 -6 112 112" aria-hidden="true">${f.celulas[0].tracos.map((d) => `<path d="${d}"/>`).join('')}</svg>`;
      } else {
        c.textContent = f.rotulo;
        if (f.rotulo.length > 2) c.classList.add('palavra');
      }
      fila.append(c);
      return c;
    });

    // ---------------- coordenadas ----------------
    function paraSvg(cx, cy) {
      const m = des.svg.getScreenCTM();
      if (!m) return null;
      const p = new DOMPoint(cx, cy).matrixTransform(m.inverse());
      return { x: p.x, y: p.y };
    }
    function paraTela(x, y) {
      const m = des.svg.getScreenCTM();
      const p = new DOMPoint(x, y).matrixTransform(m);
      return { x: p.x, y: p.y };
    }
    function calcularTolerancia() {
      if (!des) return;
      const m = des.svg.getScreenCTM();
      const px = Math.max(0.01, m ? Math.hypot(m.a, m.b) : 4);
      // nas palavras, a referência é o tamanho de uma letra; em px de tela, entre o piso e o teto da faixa
      const [piso, teto] = RAIO_PX[faixa];
      const rpx = Math.min(teto, Math.max(piso, TOLERANCIA[faixa] * des.S * px));
      R = rpx / px;
      R2 = R * R;
      const t = des.tracos[iTraco];
      const passo = Math.max(0.01, t ? t.L / (t.pts.length - 1) : 1);
      janela = Math.max(2, Math.ceil((JANELA[faixa] * R) / passo));
      atras = Math.max(2, Math.ceil(R / passo));
      capEvento = Math.max(janela, Math.ceil((t ? t.L * 0.08 : 0) / passo));
    }
    // ---------------- câmera (palavras em tela estreita: mostra a letra da vez) ----------------
    function precisaCamera() {
      if (!des?.palavra) return false;
      const q = quadro.getBoundingClientRect();
      // só quando, com a palavra inteira na tela, cada letra ficaria pequena demais para o dedo
      const escala = Math.min((q.width - 16) / des.vb.w, (q.height - 16) / des.vb.h);
      return des.S * escala < 170;
    }
    function moverCamera(alvo, ms = 380) {
      if (rafCamera) cancelAnimationFrame(rafCamera);
      rafCamera = 0;
      if (!ms) { des.definirVisao(alvo); calcularTolerancia(); return Promise.resolve(); }
      const de = { ...des.visao }, d0 = des;
      const t0 = performance.now();
      return new Promise((resolver) => {
        const passo = (agora) => {
          if (!vivo || des !== d0) { resolver(); return; }
          const k = Math.min(1, (agora - t0) / ms);
          const e = 1 - (1 - k) ** 3;
          des.definirVisao({ x: de.x + (alvo.x - de.x) * e, y: de.y + (alvo.y - de.y) * e, w: de.w + (alvo.w - de.w) * e, h: de.h + (alvo.h - de.h) * e });
          if (k < 1) rafCamera = requestAnimationFrame(passo);
          else { rafCamera = 0; calcularTolerancia(); resolver(); }
        };
        rafCamera = requestAnimationFrame(passo);
      });
    }
    function ajustarCamera(animado) {
      if (!des) return;
      const t = des.tracos[Math.min(iTraco, des.tracos.length - 1)];
      const alvo = precisaCamera() && iTraco < des.tracos.length ? des.visaoDaCelula(t.celula) : des.vb;
      return moverCamera(alvo, animado ? 380 : 0);
    }

    const aoRedimensionar = () => { if (!travado) ajustarCamera(false); calcularTolerancia(); };
    window.addEventListener('resize', aoRedimensionar);

    // ---------------- traçado ----------------
    const tracoAtual = () => des?.tracos[iTraco];

    /** o ponto p (svg) está a até um raio do ponto atual do traço? */
    function pertoDoAtual(p, fator = 1) {
      const t = tracoAtual();
      if (!t || !p) return false;
      const q = t.pts[idx];
      return (q.x - p.x) ** 2 + (q.y - p.y) ** 2 <= R2 * fator * fator;
    }

    /** dedo encostado que parou dentro da bolinha verde de um traço não começado: inicia o traço */
    function armarParada() {
      if (esperaParada) return;
      const dono = ponteiro, traco = iTraco;
      esperaParada = depois(PARADA_MS, () => {
        esperaParada = 0;
        if (travado || engatado || ponteiro === null || ponteiro !== dono || iTraco !== traco || idx !== 0) return;
        if (pertoDoAtual(ultimo, 0.8)) { engatado = true; rastroAtual = null; foraDesde = 0; }
      });
    }

    function registrarRastro(p) {
      if (!rastroAtual) { rastroAtual = []; rastros.push(rastroAtual); }
      const u = rastroAtual.at(-1);
      if (!u || Math.hypot(u.x - p.x, u.y - p.y) >= R * 0.12) rastroAtual.push({ x: p.x, y: p.y });
    }

    /**
     * Dedo no ponto p (svg), vindo de `antes` (ou null, no toque). `limite`: índice máximo que este evento
     * pode alcançar. Devolve true se o dedo está engatado (perto do caminho, na vizinhança do ponto atual).
     */
    function aplicar(p, antes, limite = Infinity) {
      const t = tracoAtual();
      if (!t) return false;
      const pts = t.pts, n = pts.length;
      if (!engatado) {
        // só engata no ponto atual (nada de entrar pelo meio); voltando de um "solta", precisa chegar mais perto
        if (!pertoDoAtual(p, antes ? 0.8 : 1)) return false;
        // traço ainda não começado: começa encostando o dedo no pontinho verde (um risco que passa por ele não vale)
        // Deslizando até ela: inicia se vier devagar (faixa 0: de qualquer jeito) ou se parar nela.
        if (idx === 0 && antes && faixa > 0 && !lento) { chamarAtencao(false); armarParada(); return false; }
        engatado = true;
        rastroAtual = null;
      }
      // ponto do caminho mais perto do dedo, só na vizinhança do ponto atual (um pouco atrás, pouco à frente)
      let melhor = idx, melhorD = Infinity;
      const ini = Math.max(0, idx - atras), fim = Math.min(n - 1, idx + janela);
      for (let j = ini; j <= fim; j++) {
        const d = (pts[j].x - p.x) ** 2 + (pts[j].y - p.y) ** 2;
        if (d < melhorD) { melhorD = d; melhor = j; }
      }
      const margem = R * MARGEM[faixa];
      if (melhorD > margem * margem) { engatado = false; rastroAtual = null; return false; } // saiu do corredor: solta
      registrarRastro(p);
      ultimoEngatado = p;
      melhor = Math.min(melhor, limite, n - 1);
      if (melhor > idx && melhorD <= R2 && antes) {
        // só para a frente: o dedo tem de andar no sentido do caminho, a menos de ~50° dele
        // (contramão e risco atravessado não avançam)
        const vx = p.x - antes.x, vy = p.y - antes.y;
        const tx = pts[melhor].x - pts[idx].x, ty = pts[melhor].y - pts[idx].y;
        const mv = Math.hypot(vx, vy) * Math.hypot(tx, ty);
        if (mv > 0 && (vx * tx + vy * ty) / mv > 0.64) {
          idx = melhor;
          des.pintar(iTraco, pts[idx].s);
          ultimoAvanco = performance.now();
          nParado = 0;
          notinha(pts[idx].s / t.L);
        }
      }
      if (idx >= n - 1 || t.L - pts[idx].s <= R * 0.35) completarTraco();
      return true;
    }

    function notinha(fracao) {
      const k = Math.floor(fracao * 8);
      if (k > notaFeita) {
        notaFeita = k;
        som.nota(67 + ESCALA[Math.min(ESCALA.length - 1, k + iTraco)], 0.22, { vol: 0.08 });
      }
    }

    function chamarAtencao(falar) {
      const anel = des?.elementoCursor;
      if (!anel) return;
      if (!falar && anel.classList.contains('chamando')) return;
      anel.classList.add('chamando');
      depois(1400, () => anel.classList.remove('chamando'));
      const agora = performance.now();
      if (falar && !ctx.voz.falando && agora - ultimaFalaVolta > 7000) {
        ultimaFalaVolta = agora;
        guia.dizer(idx === 0 && iTraco === 0 ? FALAS_TRACAR.comecaAqui : umaDe(FALAS_TRACAR.volta, rng));
      }
    }

    function completarTraco() {
      const t = tracoAtual();
      des.pintar(iTraco, t.L);
      som.tocar('brilho');
      const fim = t.pts.at(-1);
      const brilho = el('div.trc-brilho');
      const q = quadro.getBoundingClientRect(), tela = paraTela(fim.x, fim.y);
      brilho.style.left = `${tela.x - q.left}px`; brilho.style.top = `${tela.y - q.top}px`;
      quadro.append(brilho);
      fx.estrelas(brilho, { quantidade: 5 });
      depois(700, () => brilho.remove());

      iTraco++;
      idx = 0;
      notaFeita = 0;
      rastroAtual = null;
      if (iTraco >= des.tracos.length) engatado = false;
      else {
        // o próximo traço começa onde o dedo está (como no "u"): segue sem precisar levantar
        const p0 = des.tracos[iTraco].pts[0];
        engatado = ponteiro !== null && !!ultimoEngatado && (p0.x - ultimoEngatado.x) ** 2 + (p0.y - ultimoEngatado.y) ** 2 <= R2;
      }
      if (iTraco >= des.tracos.length) { completarForma(); return; }
      des.atual(iTraco);
      calcularTolerancia();
      ultimoAvanco = performance.now();
      const novo = des.tracos[iTraco];
      if (novo.celula !== t.celula) {
        ajustarCamera(true);
        const dizerLetra = () => { if (vivo && !travado && tracoAtual() === novo) guia.dizer(`${FALAS_TRACAR.proximaLetra} ${novo.letra}!`); };
        if (ctx.voz.falando) ctx.voz.terminar().then(dizerLetra); else dizerLetra();
      } else if ((faixa === 0 || iTraco === 1) && !ctx.voz.falando) { // a instrução ainda tocando vale mais
        guia.dizer(umaDe(FALAS_TRACAR.proximoTraco, rng));
      }
    }

    function fraseFinal(f) {
      if (f.tipo === 'maiuscula' || f.tipo === 'minuscula') {
        const L = f.rotulo;
        return `${FALAS_TRACAR.letra} ${L}! ${L} ${FALAS_TRACAR.de} ${rotuloArte(f.figura)}!`;
      }
      return f.falaFim || umaDe(FALAS.acertos, rng);
    }

    function mostrarFigura(f) {
      if (!f.figura) return;
      const caixa = el('div.trc-figura');
      if (f.tipo === 'numero') {
        caixa.classList.add('quantidade');
        caixa.dataset.n = String(f.quantidade);
        for (let i = 0; i < f.quantidade; i++) {
          const im = el('img', { src: urlFigura(f.figura), alt: '', draggable: 'false' });
          im.style.animationDelay = `${i * 90}ms`;
          caixa.append(im);
        }
      } else {
        caixa.append(el('img', { src: urlFigura(f.figura), alt: f.figura.startsWith('personagem:') ? f.figura.slice(11) : rotuloArte(f.figura), draggable: 'false' }));
        if (f.tipo === 'maiuscula' || f.tipo === 'minuscula') {
          const palavra = rotuloArte(f.figura);
          const leg = el('div.trc-legenda');
          leg.append(el('b', f.tipo === 'maiuscula' ? palavra.charAt(0).toUpperCase() : palavra.charAt(0)), palavra.slice(1));
          caixa.append(leg);
        }
      }
      quadro.append(caixa);
      figuraEl = caixa;
    }

    async function completarForma() {
      travado = true;
      soltarPonteiro();
      pararDemo();
      marco('formaCompleta');
      const t0 = performance.now();
      const f = formas[iForma];
      const ultima = iForma === total - 1;
      comemoracaoDesde = t0;
      const toque = new Promise((r) => { pularComemoracao = r; });
      if (des.palavra && des.visao.w < des.vb.w - 0.01) await moverCamera(des.vb, 300);
      if (!vivo) return;
      des.completarTudo();
      des.mostrarTracoDaCrianca(rastros); // "a minha letra": o caminho que o dedo fez, por cima do modelo
      des.svg.classList.add('pronta');
      som.tocar('certo');
      guia.comemorar();
      fx.estrelas(quadro, { quantidade: 10 });
      chips[iForma].classList.remove('atual');
      chips[iForma].classList.add('feito');
      ctx.progresso(iForma + 1, total);
      depois(120, () => mostrarFigura(f));
      ctx.voz.parar();
      const falando = guia.dizer(fraseFinal(f));
      const resto = Math.max(350, COMEMORACAO_MS - (performance.now() - t0));
      if (ctx.voz.ligada) { await aguardar(resto); await ctx.voz.terminar(); } // a frase vai até o fim
      else await Promise.race([ultima ? Promise.race([falando, aguardar(2600)]) : aguardar(resto), toque]);
      pularComemoracao = null;
      if (!vivo) return;
      proximaForma();
    }

    // ---------------- ponteiro (dedo ou mouse) ----------------
    function soltarPonteiro() {
      if (ponteiro !== null) {
        try { quadro.releasePointerCapture(ponteiro); } catch { /* já solto */ }
      }
      ponteiro = null;
      engatado = false;
      rastroAtual = null;
      ultimo = null;
      ultimoEvXY = null; lento = false;
      des?.elementoCursor.classList.remove('arrastando');
    }

    /** passa a seguir este ponteiro (o anterior, se havia, é solto: era a palma ou um dedo parado longe) */
    function adotar(ev) {
      const velho = ponteiro;
      ponteiro = ev.pointerId;
      engatado = false;
      rastroAtual = null;
      ultimo = null;
      ultimoEvXY = null; lento = false;
      if (velho !== null && velho !== ev.pointerId) {
        try { quadro.releasePointerCapture(velho); } catch { /* já solto */ }
      }
      try { quadro.setPointerCapture(ev.pointerId); } catch { /* alguns navegadores não deixam */ }
      som.destravar?.();
      pararDemo();
      des.elementoCursor.classList.add('arrastando');
    }

    function aoApertar(ev) {
      if (ev.button !== undefined && ev.button > 0) return;
      // na comemoração, um toque pula para a próxima forma
      if (pularComemoracao && performance.now() - comemoracaoDesde > 250) { pularComemoracao(); pularComemoracao = null; }
      if (!des || travado) return;
      ev.preventDefault();
      calcularTolerancia();
      const p = paraSvg(ev.clientX, ev.clientY);
      if (!p) return;
      if (ponteiro === null) adotar(ev);
      // outro dedo já encostado (a palma, por exemplo) e longe do caminho: vale o que tocou no ponto atual
      else if (ponteiro !== ev.pointerId && !engatado && pertoDoAtual(p)) adotar(ev);
      else return; // segundo dedo enquanto o primeiro traça: ignora
      ultimo = p;
      if (aplicar(p, null)) foraDesde = 0;
      else { foraDesde = performance.now(); chamarAtencao(true); }
    }

    function aoMover(ev) {
      if (!des || travado) return;
      if (ev.pointerId !== ponteiro) {
        // dedo encostado que ainda não é o "da vez" (apoiado antes de destravar, ou junto com a palma):
        // é adotado quando chega perto do ponto atual
        if (!(ev.buttons & 1) || (ponteiro !== null && engatado)) return;
        const p = paraSvg(ev.clientX, ev.clientY);
        if (!pertoDoAtual(p)) return;
        adotar(ev);
        ultimo = p;
        if (aplicar(p, null)) foraDesde = 0;
        return;
      }
      ev.preventDefault();
      const eventos = ev.getCoalescedEvents?.() || [];
      const lista = eventos.length ? eventos : [ev];
      for (const e of lista) {
        if (travado || ponteiro === null) break;
        const p = paraSvg(e.clientX, e.clientY);
        if (!p) continue;
        // velocidade do dedo na tela (para saber se ele chegou devagar na bolinha verde)
        const dtv = (e.timeStamp || performance.now()) - ultimoEvT;
        if (ultimoEvXY && dtv > 0) lento = (Math.hypot(e.clientX - ultimoEvXY.x, e.clientY - ultimoEvXY.y) / dtv) * 1000 < VEL_LENTA;
        ultimoEvT = e.timeStamp || performance.now();
        ultimoEvXY = { x: e.clientX, y: e.clientY };
        // passadas rápidas: amostra os pontos intermediários do movimento (cada evento avança no máximo capEvento)
        const a = ultimo || p;
        const dist = Math.hypot(p.x - a.x, p.y - a.y);
        const passos = Math.max(1, Math.ceil(dist / (R * 0.4)));
        const limite = idx + capEvento;
        let perto = false;
        let antes = ultimo;
        for (let k = 1; k <= passos; k++) {
          const q = { x: a.x + ((p.x - a.x) * k) / passos, y: a.y + ((p.y - a.y) * k) / passos };
          const tracoAntes = iTraco;
          if (aplicar(q, antes, limite)) perto = true;
          antes = q;
          if (travado || iTraco !== tracoAntes) break;
        }
        ultimo = p;
        const agora = performance.now();
        if (perto) foraDesde = 0;
        else if (!foraDesde) foraDesde = agora;
        else if (agora - foraDesde > 1100) { chamarAtencao(agora - foraDesde > 2500); }
      }
    }

    function aoSoltar(ev) {
      if (ev.pointerId !== ponteiro) return;
      if (ev.type === 'pointerup') aoMover(ev); // dedo rápido: o último pedaço do caminho só vem ao soltar
      if (ponteiro === null) return;
      soltarPonteiro();
    }

    const aoPerderCaptura = (ev) => { if (ev.target === quadro) aoSoltar(ev); };
    quadro.addEventListener('pointerdown', aoApertar);
    quadro.addEventListener('pointermove', aoMover);
    quadro.addEventListener('pointerup', aoSoltar);
    quadro.addEventListener('pointercancel', aoSoltar);
    // a captura que o próprio toque deu a um pedaço do desenho se perde ao passar para cá: isso não é soltar o dedo
    quadro.addEventListener('lostpointercapture', aoPerderCaptura);
    const bloquear = (e) => { if (e.cancelable) e.preventDefault(); };
    raiz.addEventListener('touchmove', bloquear, { passive: false });
    raiz.addEventListener('gesturestart', bloquear);
    raiz.addEventListener('contextmenu', bloquear);

    // ---------------- demonstração (mãozinha) ----------------
    function pararDemo() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      demo = null;
      des?.pararDemonstracao();
    }
    function demonstrar() {
      const t = tracoAtual();
      if (!t || travado) return;
      pararDemo();
      const s0 = t.pts[idx].s;
      const s1 = Math.min(t.L, s0 + Math.max(des.S * 0.6, t.L * 0.45));
      const dur = Math.max(900, 1700 * ((s1 - s0) / (des.S * 0.8)));
      demo = { inicio: performance.now(), s0, s1, dur, traco: iTraco };
      const passo = (agora) => {
        if (!vivo || !demo) return;
        const u = (agora - demo.inicio) / demo.dur;
        if (u >= 1.35) { pararDemo(); ultimoAvanco = performance.now(); return; }
        const k = Math.min(1, u);
        const suave = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
        const a = u < 0.08 ? u / 0.08 : u > 1.05 ? Math.max(0, 1 - (u - 1.05) / 0.3) : 1;
        des.demonstrar(demo.traco, demo.s0, demo.s0 + (demo.s1 - demo.s0) * suave, a);
        raf = requestAnimationFrame(passo);
      };
      raf = requestAnimationFrame(passo);
    }

    aoTocar(ajuda, () => {
      if (travado) return;
      usouAjuda = true;
      fx.pular(ajuda);
      ctx.voz.parar();
      guia.dizer(FALAS_TRACAR.ajuda);
      demonstrar();
    }, { som: 'toque' });

    // parada: a mãozinha demonstra depois de 6 s, 12 s e 20 s (falando); depois, a cada 20 s, só a demonstração
    let falasParado = 0;
    const vigia = setInterval(() => {
      if (!vivo || travado || demo || !des) return;
      if (ponteiro !== null && engatado && foraDesde === 0) return; // está traçando agora
      if (performance.now() - ultimoAvanco > PARADO_MS[Math.min(nParado, PARADO_MS.length - 1)]) {
        if (nParado < PARADO_MS.length) {
          if (!ctx.voz.falando) guia.dizer(FALAS_TRACAR.parado);
          falasParado++;
        }
        nParado++;
        demonstrar();
      }
    }, 400);

    // ---------------- ciclo das formas ----------------
    async function proximaForma() {
      iForma++;
      if (iForma >= total) { terminar(); return; }
      travado = true;
      if (des) {
        quadro.classList.add('trocando');
        await aguardar(200);
        if (!vivo) return;
        quadro.classList.remove('trocando');
      }
      const f = formas[iForma];
      figuraEl?.remove();
      figuraEl = null;
      quadro.replaceChildren();
      des = montarForma(f, { faixa, semTracejado, bicho: rng.escolher(BICHOS) });
      des.svg.classList.add('entrando');
      quadro.append(des.svg);
      iTraco = 0; idx = 0; notaFeita = 0; nParado = 0;
      engatado = false; rastros = []; rastroAtual = null;
      ajustarCamera(false);
      chips.forEach((c, i) => c.classList.toggle('atual', i === iForma));
      quadro.dataset.forma = f.id;
      calcularTolerancia();
      requestAnimationFrame(() => calcularTolerancia());

      const fala = (semTracejado && iForma === 0 ? FALAS_TRACAR.semTracejado + ' ' : '') +
        f.fala + (iForma === 0 && !semTracejado && faixa === 0 ? ' ' + FALAS_TRACAR.comeco : '');
      guia.instrucao(fala);
      // na 1ª forma cala o que houver; nas outras, a instrução entra depois da frase de comemoração
      if (iForma === 0) ctx.voz.parar();
      const falando = guia.dizer(fala);
      // deixa traçar logo (a criança não precisa esperar a fala acabar)
      await aguardar(iForma === 0 ? 180 : 60);
      if (!vivo) return;
      travado = false;
      marco('liberado');
      ultimoAvanco = performance.now();
      falando.then(() => { if (vivo) ultimoAvanco = Math.max(ultimoAvanco, performance.now() - 1500); });
    }

    function terminar() {
      travado = true;
      // pedir ajuda não tira estrela (só fica registrado)
      depois(300, () => ctx.concluir({ estrelas: 3, extra: { ajuda: usouAjuda } }));
    }

    // ---------------- depuração (roteiros e2e) ----------------
    if (ctx.debug) {
      palco.__tracar = {
        /** pontos (coordenadas de tela) ao longo do traço atual, do começo ao fim */
        pontosDoTraco(passoPx = 6) {
          const t = tracoAtual();
          if (!t) return [];
          const m = des.svg.getScreenCTM();
          const esc = Math.hypot(m.a, m.b);
          const n = Math.max(2, Math.ceil((t.L * esc) / passoPx));
          return Array.from({ length: n + 1 }, (_, i) => {
            const p = pontoNoTraco(t.pts, (t.L * i) / n);
            return paraTela(p.x, p.y);
          });
        },
        pontoAtual() { const t = tracoAtual(); return t ? paraTela(t.pts[idx].x, t.pts[idx].y) : null; },
        raioPx() { const m = des.svg.getScreenCTM(); return R * Math.hypot(m.a, m.b); },
        marcos() { return marcos.slice(); },
        estado() {
          const t = tracoAtual();
          return {
            forma: iForma, formaId: formas[iForma]?.id, total, traco: iTraco, tracos: des?.tracos.length ?? 0,
            indice: idx, progresso: t ? t.pts[idx].s / t.L : 1, travado, usouAjuda, demonstrando: !!demo,
            engatado, falasParado, demonstracoes: nParado, comemorando: !!pularComemoracao,
            camera: !!des && des.visao.w < des.vb.w - 0.01,
            cameraAndando: !!rafCamera,
          };
        },
      };
    }

    ctx.progresso(0, total);
    depois(30, proximaForma);

    return {
      destruir() {
        vivo = false;
        timers.forEach(clearTimeout);
        timers.clear();
        clearInterval(vigia);
        if (raf) cancelAnimationFrame(raf);
        if (rafCamera) cancelAnimationFrame(rafCamera);
        raf = 0; rafCamera = 0;
        window.removeEventListener('resize', aoRedimensionar);
        quadro.removeEventListener('pointerdown', aoApertar);
        quadro.removeEventListener('pointermove', aoMover);
        quadro.removeEventListener('pointerup', aoSoltar);
        quadro.removeEventListener('pointercancel', aoSoltar);
        quadro.removeEventListener('lostpointercapture', aoPerderCaptura);
        raiz.removeEventListener('touchmove', bloquear);
        raiz.removeEventListener('gesturestart', bloquear);
        raiz.removeEventListener('contextmenu', bloquear);
        palco.classList.remove('trc-palco');
        delete palco.__tracar;
      },
    };
  },
};
