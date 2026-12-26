// Desenhar: mesa de desenho livre em <canvas> (tipo 'livre').
// - Buffer lógico escolhido na 1ª abertura, proporcional à área. Redimensionar pouco só muda a escala de
//   exibição; girar o aparelho refaz a folha no formato novo (ocupando a área toda) e copia o desenho
//   para o centro dela pixel a pixel, sem reamostrar (a folha cresce se o desenho não couber).
// - Duas camadas: papel (fundo desenhado em código + guia pontilhado) e desenho (transparente; a borracha
//   apaga só o desenho). A Galeria recebe as duas juntas em JPEG ≤ 800 px.
// - Pointer Events com captura, eventos agrupados (coalesced), vários dedos ao mesmo tempo.
// - Desfazer guarda só o retângulo alterado em cada passo (historico.js).
// - Armazenamento cheio nunca perde o desenho em silêncio: o rascunho e a obra nova ganham espaço
//   trocando as obras mais antigas do próprio Desenhar (teto de TETO_OBRAS na Galeria).
// Contrato: PLANO §6 e src/jogos/_modelo/LEIAME.md.

import { el, aoTocar } from '../../core/ui.js';
import { criarTransbordo } from '../../core/transbordo.js';
import { arteURL, rotuloArte } from '../../core/recursos.js';
import { liberado, pedirAdulto, clubeAtivo } from '../../core/clube.js';
import { store } from '../../core/store.js';
import { ir } from '../../core/navegacao.js';
import { umaDe } from '../../dados/falas.js';
import { FALAS_DESENHAR as F } from './falas.js';
import { CORES, PINCEIS, TAMANHOS, CARIMBOS, GUIAS_PREFERIDAS } from './dados.js';
import { criarMotor, novoTraco } from './pinceis.js';
import { PAPEIS, desenharPapel, miniaturaPapel, carregarGuia } from './papeis.js';
import { criarHistorico } from './historico.js';
import { ICONES } from './icones.js';

export { FALAS_DESENHAR } from './falas.js';

const LIMITE_GALERIA_PX = 700;      // lado maior da imagem guardada na Galeria
const ALVO_OBRA = 56000;            // tamanho desejado do dataURL da obra (~40 KB)
const TETO_OBRAS = 24;              // obras do Desenhar na Galeria; passou disso, a mais antiga sai
const INTERVALO_RASCUNHO_MS = 15000;
const LIMITE_BUFFER_PX = 2.6e6;     // teto de pixels da folha (ao girar, ela pode crescer para caber o desenho)
const MAX_DEDOS = 2;                // traços ao mesmo tempo (o resto é palma/pulso apoiado)
const AREA_PALMA = 60;              // toque com largura/altura acima disto (px CSS) é palma

/** tamanho do buffer lógico para uma área de W×H pixels de tela */
function dimensoesBuffer(w, h) {
  // dpr efetivo até 1,5: traço de giz/lápis não precisa de mais, e a memória agradece
  const dpr = Math.min(1.5, window.devicePixelRatio || 1);
  const longo = Math.max(960, Math.min(1600, Math.round(Math.max(w, h) * dpr)));
  const aspecto = Math.max(0.6, Math.min(2, w / h));
  return aspecto >= 1
    ? { w: longo, h: Math.round(longo / aspecto) }
    : { w: Math.round(longo * aspecto), h: longo };
}

export default {
  falas: F, // frases fixas: baixadas ao abrir, para soarem na hora (voz.adiantar)
  id: 'desenhar',
  nome: 'Desenhar',
  cor: '#4FC3DC',
  tipo: 'livre',
  estilo: new URL('./estilo.css', import.meta.url).href,

  // jogo livre: a ilha abre direto a mesa (um único "nível")
  niveis() { return [{ id: 'mesa', nome: 'Mesa de desenho livre' }]; },

  criar(ctx) {
    const { palco, faixa, som, guia, fx } = ctx;
    const pequeno = faixa === 0;
    const timers = new Set();
    let vivo = true;
    const depois = (ms, fn) => { const t = setTimeout(() => { timers.delete(t); if (vivo) fn(); }, ms); timers.add(t); return t; };
    const aguardar = (ms) => new Promise((r) => depois(ms, r));

    // ---------------- estado ----------------
    const estado = {
      modo: 'pincel',            // 'pincel' | 'borracha' | 'carimbo'
      pincel: 'lapis',
      cor: CORES[4].hex,         // azul
      tam: pequeno ? 2 : 1,
      carimbo: null,             // item de CARIMBOS
      papel: 'branco',
      guiaId: null,
    };
    let W = 0, H = 0;
    let c2d = null, motor = null, hist = null;
    let sujo = false;             // mudou desde o último rascunho salvo
    let versaoRascunho = 0;
    let restaurando = false;
    let voltouDoRascunho = false;
    let concluindo = false;
    let guiaImg = null;
    let indiceColorir = null;

    // ---------------- DOM ----------------
    const raiz = el('div.des-raiz', { dados: { faixa: String(faixa) } });
    const mesa = el('div.des-mesa');
    const folha = el('div.des-folha');
    const cPapel = el('canvas.des-papel');
    const cDesenho = el('canvas.des-desenho', { 'aria-label': 'folha de desenho' });
    const camadaFx = el('div.des-fx');
    const linhaEspelho = el('div.des-linha-espelho');
    folha.append(cPapel, cDesenho, linhaEspelho, camadaFx);
    mesa.append(folha);
    const ferr = el('div.des-ferr');
    const cores = el('div.des-cores');
    const acoes = el('div.des-acoes');
    raiz.append(mesa, ferr, cores, acoes);
    palco.append(raiz);
    palco.closest('.rodada')?.classList.add('des-rodada');

    function botaoFerr(icone, rotulo, dados, fn, classe = '') {
      const b = el('button.des-bt', { type: 'button', 'aria-label': rotulo, dados, classe, html: ICONES[icone] || '' });
      aoTocar(b, () => fn(b));
      return b;
    }
    function ponCadeado(b, bloqueado) {
      b.classList.toggle('bloqueado', bloqueado);
      let c = b.querySelector('.des-cadeado');
      if (bloqueado && !c) { c = el('span.des-cadeado', { html: ICONES.cadeado }); b.append(c); }
      if (!bloqueado && c) c.remove();
    }
    function pedirClube(b) {
      fx.balancar(b);
      pedirAdulto(guia, { aoLiberar: () => ir('pais', { secao: 'clube' }) });
    }
    const falar = (texto) => { ctx.voz.parar(); guia.dizer(texto); };

    // ---- ferramentas ----
    const btCarimbos = botaoFerr('carimbos', 'Carimbos', { ferramenta: 'carimbos' }, () => abrirCarimbos());
    const btBorracha = botaoFerr('borracha', 'Borracha', { ferramenta: 'borracha' }, () => {
      estado.modo = 'borracha';
      atualizarUI();
      falar(F.borracha);
    });
    ferr.append(btCarimbos, btBorracha);
    const btPinceis = PINCEIS.slice(0, pequeno ? 3 : PINCEIS.length).map((p, i) => {
      const b = botaoFerr(p.id, p.nome, { pincel: p.id, indice: String(i) }, () => {
        if (!liberado('pincel', i)) { pedirClube(b); return; }
        estado.modo = 'pincel';
        estado.pincel = p.id;
        atualizarUI();
        falar(F.pinceis[p.id]);
      });
      ferr.append(b);
      return b;
    });
    let btLixeira = null;
    if (!pequeno) {
      ferr.append(
        botaoFerr('papel', 'Trocar a folha', { ferramenta: 'papel' }, () => abrirPapeis()),
        botaoFerr('ideia', 'Ideia de desenho', { ferramenta: 'ideia' }, (b) => darIdeia(b)),
      );
      btLixeira = botaoFerr('lixeira', 'Apagar tudo', { ferramenta: 'lixeira' }, (b) => lixeira(b), 'des-lixeira');
      ferr.append(btLixeira);
    }

    // ---- cores (na faixa 0, só as 8 principais: menos opções, alvos grandes) ----
    const btCores = CORES.slice(0, pequeno ? 8 : CORES.length).map((cor) => {
      const b = el('button.des-cor', { type: 'button', 'aria-label': cor.nome, dados: { cor: cor.hex } });
      b.style.setProperty('--c', cor.hex);
      if (cor.hex === '#FFFFFF') b.classList.add('clara');
      aoTocar(b, () => {
        estado.cor = cor.hex;
        if (estado.modo !== 'pincel') estado.modo = 'pincel';
        atualizarUI();
        fx.pular(b);
        falar(cor.nome);
      }, { som: 'pop' });
      cores.append(b);
      return b;
    });

    // ---- ações ----
    // tamanho do traço: um botão (mostra o tamanho atual) que abre uma bolha com as 3 opções grandes
    const DIAMETROS = [12, 22, 34];
    const btTamanhos = [];
    let btTam = null;
    const popTam = el('div.des-tam-pop', { role: 'group', 'aria-label': 'Tamanho do traço' });
    function fecharTamanhos() { popTam.classList.remove('aberto'); btTam?.classList.remove('ativo'); }
    function abrirTamanhos() {
      fecharPainel();
      const rr = raiz.getBoundingClientRect(), rb = btTam.getBoundingClientRect();
      const deitado = rr.width > rr.height;
      popTam.classList.toggle('deitado', deitado);
      popTam.classList.add('aberto');
      btTam.classList.add('ativo');
      const pw = popTam.offsetWidth, ph = popTam.offsetHeight;
      let x, y;
      if (deitado) { x = rb.left - rr.left - pw - 10; y = rb.top - rr.top + rb.height / 2 - ph / 2; }
      else { x = rb.left - rr.left + rb.width / 2 - pw / 2; y = rb.top - rr.top - ph - 10; }
      popTam.style.left = `${Math.round(Math.max(4, Math.min(rr.width - pw - 4, x)))}px`;
      popTam.style.top = `${Math.round(Math.max(4, Math.min(rr.height - ph - 4, y)))}px`;
    }
    const foraDosTamanhos = (e) => {
      if (popTam.classList.contains('aberto') && !popTam.contains(e.target) && !btTam?.contains(e.target)) fecharTamanhos();
    };
    if (!pequeno) {
      btTam = el('button.des-bt.des-bt-tam', { type: 'button', 'aria-label': 'Tamanho do traço', dados: { acao: 'tamanho' } }, el('i'));
      aoTocar(btTam, () => { if (popTam.classList.contains('aberto')) fecharTamanhos(); else abrirTamanhos(); });
      TAMANHOS.forEach((t, i) => {
        const b = el('button.des-tam', { type: 'button', 'aria-label': `traço ${t.nome}`, dados: { tam: String(i) } }, el('i'));
        b.style.setProperty('--d', `${DIAMETROS[i]}px`);
        aoTocar(b, () => { estado.tam = i; atualizarUI(); fx.pular(btTam); fecharTamanhos(); falar(F.tamanhos[i]); });
        popTam.append(b);
        btTamanhos.push(b);
      });
      acoes.append(btTam);
      raiz.append(popTam);
      document.addEventListener('pointerdown', foraDosTamanhos, true);
    }
    const btDesfazer = botaoFerr('desfazer', 'Desfazer', { acao: 'desfazer' }, (b) => desfazer(b));
    acoes.append(btDesfazer);
    let btRefazer = null;
    if (!pequeno) {
      btRefazer = botaoFerr('refazer', 'Refazer', { acao: 'refazer' }, (b) => refazer(b));
      acoes.append(btRefazer);
    }
    const btPronto = botaoFerr('pronto', 'Pronto!', { acao: 'pronto' }, () => pronto(), 'des-pronto');
    acoes.append(btPronto);

    let barras = []; // barras de ferramentas e cores (montadas mais abaixo, com o encaixe)
    function atualizarCadeados() {
      btPinceis.forEach((b, i) => ponCadeado(b, !liberado('pincel', i)));
      painelAtual?.atualizar?.();
    }

    function atualizarUI() {
      raiz.style.setProperty('--cor-atual', estado.cor);
      btPinceis.forEach((b) => b.classList.toggle('ativo', estado.modo === 'pincel' && b.dataset.pincel === estado.pincel));
      btBorracha.classList.toggle('ativo', estado.modo === 'borracha');
      btCarimbos.classList.toggle('ativo', estado.modo === 'carimbo');
      btCores.forEach((b) => b.classList.toggle('ativa', b.dataset.cor === estado.cor && estado.modo === 'pincel'));
      btTamanhos.forEach((b, i) => b.classList.toggle('ativo', i === estado.tam));
      barras.forEach(({ t }) => t.marcar());
      btTam?.style.setProperty('--d', `${DIAMETROS[estado.tam] || DIAMETROS[1]}px`);
      linhaEspelho.classList.toggle('visivel', estado.modo === 'pincel' && estado.pincel === 'espelho');
      folha.dataset.modo = estado.modo;
      // miniatura do carimbo escolhido no botão
      let mini = btCarimbos.querySelector('.des-bt-mini');
      if (estado.carimbo) {
        if (!mini) { mini = el('img.des-bt-mini', { alt: '' }); btCarimbos.append(mini); }
        mini.src = srcCarimbo(estado.carimbo);
      } else mini?.remove();
      atualizarHistorico();
    }
    function atualizarHistorico() {
      btDesfazer.classList.toggle('apagado', !hist?.podeDesfazer);
      btRefazer?.classList.toggle('apagado', !hist?.podeRefazer);
    }

    // ---------------- buffer e encaixe na tela ----------------
    function medidas(w, h) {
      W = w; H = h;
      cPapel.width = cDesenho.width = w;
      cPapel.height = cDesenho.height = h;
      c2d = cDesenho.getContext('2d');
      const escala = motor?.escala || 1;
      motor = criarMotor(c2d, { largura: w, altura: h });
      motor.escala = escala;
      motor.aoSujar = (a, b, c, d) => hist?.marcar(a, b, c, d);
      folha.style.aspectRatio = `${w} / ${h}`;
    }
    function criarBuffers(w, h) {
      medidas(w, h);
      hist?.destruir();
      hist = criarHistorico(cDesenho, { limite: 10, folhas: 3 });
      pintarPapel();
    }

    /** caixa (em pixels do buffer) do que está desenhado, ou null se a folha está vazia */
    function caixaDoDesenho() {
      const d = c2d.getImageData(0, 0, W, H).data;
      let x0 = W, y0 = H, x1 = -1, y1 = -1;
      for (let y = 0; y < H; y++) {
        let i = (y * W) * 4 + 3;
        for (let x = 0; x < W; x++, i += 4) {
          if (d[i]) {
            if (x < x0) x0 = x;
            if (x > x1) x1 = x;
            if (y < y0) y0 = y;
            y1 = y;
          }
        }
      }
      return x1 < 0 ? null : { x0, y0, x1: x1 + 1, y1: y1 + 1 };
    }

    /**
     * Girou a tela: refaz a folha no formato da área nova (para ocupar o espaço todo) e põe o desenho de
     * volta pixel a pixel, centrado. Se o desenho não couber, a folha cresce (sem reamostrar); só se
     * passar do teto de memória o desenho é reduzido (raro) e o desfazer recomeça.
     */
    function reencaixar(novo) {
      gravarPendentes();
      terminarTracos();
      const caixa = caixaDoDesenho();
      if (!caixa && !hist.podeDesfazer && !hist.podeRefazer) { criarBuffers(novo.w, novo.h); return; }
      const cx = caixa || { x0: W >> 1, y0: H >> 1, x1: W >> 1, y1: H >> 1 };
      const bw = cx.x1 - cx.x0, bh = cx.y1 - cx.y0;
      const f = Math.max(1, bw / novo.w, bh / novo.h);
      let nw = Math.ceil(novo.w * f), nh = Math.ceil(novo.h * f);
      let k = 1;
      if (nw * nh > LIMITE_BUFFER_PX) {
        const r = Math.sqrt(LIMITE_BUFFER_PX / (nw * nh));
        nw = Math.floor(nw * r); nh = Math.floor(nh * r);
        k = Math.min(1, nw / Math.max(1, bw), nh / Math.max(1, bh));
      }
      const copia = document.createElement('canvas');
      copia.width = W; copia.height = H;
      copia.getContext('2d').drawImage(cDesenho, 0, 0);
      const W0 = W, H0 = H;
      medidas(nw, nh);
      if (k === 1) {
        // a folha antiga fica centrada; se o desenho sair da folha nova, empurra para dentro
        let dx = Math.round((nw - W0) / 2), dy = Math.round((nh - H0) / 2);
        if (cx.x0 + dx < 0) dx = -cx.x0; else if (cx.x1 + dx > nw) dx = nw - cx.x1;
        if (cx.y0 + dy < 0) dy = -cx.y0; else if (cx.y1 + dy > nh) dy = nh - cx.y1;
        c2d.drawImage(copia, dx, dy);
        hist.deslocar(dx, dy);
      } else {
        const w = bw * k, h = bh * k;
        c2d.imageSmoothingQuality = 'high';
        c2d.drawImage(copia, cx.x0, cx.y0, bw, bh, (nw - w) / 2, (nh - h) / 2, w, h);
        hist.limpar();
        hist.sincronizar();
      }
      copia.width = copia.height = 0;
      pintarPapel();
      sujo = true;
      atualizarHistorico();
    }

    function pintarPapel() {
      if (!W) return;
      const cp = cPapel.getContext('2d');
      cp.clearRect(0, 0, W, H);
      desenharPapel(cp, estado.papel, W, H, guiaImg);
      folha.dataset.papel = estado.papel;
    }

    // pequena cópia para saber se há algo desenhado (reaproveitada)
    const amostra = document.createElement('canvas');
    const ca = amostra.getContext('2d', { willReadFrequently: true });
    function desenhoVazio() {
      if (!W) return true;
      amostra.width = 120; amostra.height = Math.max(1, Math.round(120 * H / W));
      ca.clearRect(0, 0, amostra.width, amostra.height);
      ca.drawImage(cDesenho, 0, 0, amostra.width, amostra.height);
      const d = ca.getImageData(0, 0, amostra.width, amostra.height).data;
      for (let i = 3; i < d.length; i += 4) if (d[i] > 3) return false;
      return true;
    }

    let retangulo = null; // posição da folha na tela (atualizada a cada toque)
    function ajustar() {
      if (!vivo) return;
      const r = mesa.getBoundingClientRect();
      if (r.width < 40 || r.height < 40) return;
      const borda = 8;
      const aw = r.width - borda, ah = r.height - borda;
      if (!W) {
        const salvo = lerRascunho();
        const d = salvo?.w && salvo?.h ? { w: salvo.w, h: salvo.h } : dimensoesBuffer(aw, ah);
        criarBuffers(d.w, d.h);
        if (salvo) restaurar(salvo);
      } else if (!restaurando && !concluindo) {
        // formato da área mudou bastante (girou): a folha passa a ocupar a área nova, desenho preservado
        const novo = dimensoesBuffer(aw, ah);
        const mudou = Math.abs(Math.log((novo.w / novo.h) / (W / H))) > 0.15;
        if (mudou) reencaixar(novo);
      }
      const k = Math.min(aw / W, ah / H);
      folha.style.width = `${Math.floor(W * k)}px`;
      folha.style.height = `${Math.floor(H * k)}px`;
      motor.escala = W / Math.max(1, Math.floor(W * k));
      retangulo = null;
    }

    // ---------------- barras de ferramentas e cores: nada rola com o dedo ----------------
    // Os itens crescem até ITEM_MAX quando sobra espaço; se nem com ITEM_MIN couberem todos, os do fim vão
    // para trás de um botão "mais" (src/core/transbordo.js), que abre uma janelinha com o resto.
    const ITEM_MIN = 64, ITEM_MAX = 72, VAO_MIN = 6;
    barras = [
      criarTransbordo(ferr, { onde: raiz, rotulo: 'Mais ferramentas', classe: 'des-bt des-mais' }),
      criarTransbordo(cores, { onde: raiz, rotulo: 'Mais cores', classe: 'des-cor des-mais des-mais-cores' }),
    ].map((t, i) => ({ barra: i ? cores : ferr, t }));
    function encaixarBarra({ barra, t }) {
      if (t.aberta) return;
      const vertical = getComputedStyle(raiz).getPropertyValue('--eixo').trim() === 'y';
      const cs = getComputedStyle(barra);
      const total = vertical ? barra.clientHeight : barra.clientWidth;
      if (total < ITEM_MIN) return;
      // 1) com o menor tamanho, decide quem fica à vista
      barra.style.setProperty('--item', `${ITEM_MIN}px`);
      barra.style.setProperty('--vao-item', `${VAO_MIN}px`);
      t.encaixar();
      // 2) os que ficaram crescem para ocupar a barra (sem passar de ITEM_MAX)
      const itens = [...barra.children].filter((b) => b.offsetParent !== null);
      if (!itens.length) return;
      const perp = new Set(itens.map((b) => Math.round(vertical ? b.offsetLeft : b.offsetTop))).size || 1;
      const linhas = Math.ceil(itens.length / perp);
      const ini = parseFloat(vertical ? cs.paddingTop : cs.paddingLeft) || 0;
      const fim = parseFloat(vertical ? cs.paddingBottom : cs.paddingRight) || 0;
      const s = Math.max(ITEM_MIN, Math.min(ITEM_MAX, (total - ini - fim - (linhas - 1) * VAO_MIN) / linhas));
      barra.style.setProperty('--item', `${Math.floor(s)}px`);
    }
    function aoRedimensionar() {
      if (!vivo) return;
      barras.forEach(encaixarBarra);
      ajustar();
      if (popTam.classList.contains('aberto')) fecharTamanhos();
    }
    const observador = new ResizeObserver(() => aoRedimensionar());
    observador.observe(mesa);
    observador.observe(raiz);

    // ---------------- desenho com o dedo ----------------
    const tracos = new Map();
    const reserva = Array.from({ length: MAX_DEDOS + 1 }, novoTraco);
    let sx = 1, sy = 1, ox = 0, oy = 0;
    function medirFolha() {
      retangulo = cDesenho.getBoundingClientRect();
      ox = retangulo.left; oy = retangulo.top;
      sx = W / Math.max(1, retangulo.width); sy = H / Math.max(1, retangulo.height);
    }
    function tamanhoTraco() { return pequeno ? 16 : TAMANHOS[estado.tam].traco; }
    function tamanhoCarimbo() { return pequeno ? 112 : TAMANHOS[estado.tam].carimbo; }

    function ehPalma(e) {
      return e.pointerType === 'touch' && ((e.width || 0) > AREA_PALMA || (e.height || 0) > AREA_PALMA);
    }
    function aoApertar(e) {
      if (!W || concluindo) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      // rejeição de palma: toque de área grande (mão apoiada) e mais de 2 dedos ao mesmo tempo
      if (ehPalma(e)) return;
      som.destravar?.();
      medirFolha();
      const x = (e.clientX - ox) * sx, y = (e.clientY - oy) * sy;
      if (estado.modo === 'carimbo' && estado.carimbo) { carimbar(x, y); return; }
      if (tracos.size >= MAX_DEDOS) return;
      const tr = reserva.find((t) => !t.ativo);
      if (!tr) return;
      try { folha.setPointerCapture(e.pointerId); } catch { /* ponteiro já saiu */ }
      hist.comecar();
      tr.id = e.pointerId;
      tracos.set(e.pointerId, tr);
      motor.comecar(tr, x, y, e.timeStamp, {
        pincel: estado.pincel, cor: estado.cor, tamanho: tamanhoTraco(), borracha: estado.modo === 'borracha',
      });
      sujo = true;
      if (tracos.size === 1) som.tocar('pincel');
    }
    function aoMover(e) {
      const tr = tracos.get(e.pointerId);
      if (!tr) return;
      const lista = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
      if (lista && lista.length > 1) {
        for (let i = 0; i < lista.length; i++) {
          const ev = lista[i];
          motor.mover(tr, (ev.clientX - ox) * sx, (ev.clientY - oy) * sy, ev.timeStamp);
        }
      } else {
        motor.mover(tr, (e.clientX - ox) * sx, (e.clientY - oy) * sy, e.timeStamp);
      }
    }
    function aoSoltar(e) {
      const tr = tracos.get(e.pointerId);
      if (!tr) return;
      if (e.type === 'pointerup') motor.mover(tr, (e.clientX - ox) * sx, (e.clientY - oy) * sy, e.timeStamp);
      motor.terminar(tr);
      tracos.delete(e.pointerId);
      if (!tracos.size) { hist.terminar(); atualizarHistorico(); }
    }
    function terminarTracos() {
      for (const tr of tracos.values()) motor.terminar(tr);
      tracos.clear();
      if (hist?.aberto) hist.terminar();
    }
    folha.addEventListener('pointerdown', aoApertar);
    folha.addEventListener('pointermove', aoMover);
    folha.addEventListener('pointerup', aoSoltar);
    folha.addEventListener('pointercancel', aoSoltar);
    // a captura que o próprio toque deu a um pedaço do desenho se perde ao passar para cá: isso não é soltar o dedo
    folha.addEventListener('lostpointercapture', (ev) => { if (ev.target === folha) aoSoltar(ev); });
    const semPadrao = (e) => e.preventDefault();
    mesa.addEventListener('contextmenu', semPadrao);
    mesa.addEventListener('touchmove', semPadrao, { passive: false });
    mesa.addEventListener('dblclick', semPadrao);

    // ---------------- carimbos ----------------
    const imagens = new Map();
    function srcCarimbo(item) { return item.src || arteURL(item.id); }
    function imagemCarimbo(item) {
      let img = imagens.get(item.id);
      if (!img) {
        img = new Image();
        img.decoding = 'async';
        img.src = srcCarimbo(item);
        imagens.set(item.id, img);
      }
      return img;
    }
    const pendentes = [];
    function carimbar(x, y) {
      const item = estado.carimbo;
      const img = imagemCarimbo(item);
      if (!img.complete || !img.naturalWidth) { img.decode?.().then(() => vivo && carimbar(x, y)).catch(() => {}); return; }
      const s = tamanhoCarimbo() * motor.escala;
      const iw = img.naturalWidth, ih = img.naturalHeight;
      const k = s / Math.max(iw, ih);
      const w = iw * k, h = ih * k;
      som.tocar('pop');
      const fig = el('img.des-pulo', { src: img.src, alt: '' });
      Object.assign(fig.style, {
        left: `${((x - w / 2) / W) * 100}%`, top: `${((y - h / 2) / H) * 100}%`,
        width: `${(w / W) * 100}%`, height: `${(h / H) * 100}%`,
      });
      camadaFx.append(fig);
      const p = { img, x, y, s, fig, t: 0 };
      p.t = depois(300, () => gravarCarimbo(p));
      pendentes.push(p);
      depois(480, () => fig.remove());
      sujo = true;
    }
    function gravarCarimbo(p) {
      const i = pendentes.indexOf(p);
      if (i < 0) return;
      pendentes.splice(i, 1);
      clearTimeout(p.t); timers.delete(p.t);
      if (!motor) return;
      const proprio = !hist.aberto;
      if (proprio) hist.comecar();
      motor.desenharCarimbo(p.img, p.x, p.y, p.s);
      if (proprio) { hist.terminar(); atualizarHistorico(); }
    }
    function gravarPendentes() {
      while (pendentes.length) { const p = pendentes[0]; p.fig.remove(); gravarCarimbo(p); }
    }

    // ---------------- painéis (gaveta de carimbos, papéis) ----------------
    let painelAtual = null;
    function fecharPainel() {
      if (!painelAtual) return;
      const p = painelAtual; painelAtual = null;
      p.el.classList.add('saindo');
      depois(200, () => p.el.remove());
    }
    function abrirPainel(classe, montar) {
      fecharPainel();
      gravarPendentes();
      terminarTracos();
      const corpo = el('div.des-painel-corpo.rolavel');
      const fechar = el('button.des-bt.des-fechar', { type: 'button', 'aria-label': 'Fechar', html: ICONES.fechar });
      aoTocar(fechar, () => fecharPainel());
      const p = { el: el('div.des-painel', { classe }, fechar, corpo), corpo, atualizar: null };
      painelAtual = p;
      montar(p);
      mesa.append(p.el);
      return p;
    }

    function abrirCarimbos() {
      abrirPainel('des-gaveta', (p) => {
        const grade = el('div.des-grade-carimbos');
        const bts = CARIMBOS.map((item, i) => {
          const nome = item.nome || rotuloArte(item.id);
          const b = el('button.des-carimbo', { type: 'button', 'aria-label': nome, dados: { carimbo: item.id, indice: String(i) } },
            el('img', { src: srcCarimbo(item), alt: '', draggable: 'false', loading: 'lazy' }));
          aoTocar(b, () => {
            if (!liberado('carimbo', i)) { pedirClube(b); return; }
            estado.carimbo = item;
            estado.modo = 'carimbo';
            imagemCarimbo(item);
            fx.pular(b);
            atualizarUI();
            fecharPainel();
            falar(F.carimboEscolhido);
          }, { som: 'pop' });
          grade.append(b);
          return b;
        });
        p.atualizar = () => bts.forEach((b, i) => {
          ponCadeado(b, !liberado('carimbo', i));
          b.classList.toggle('ativo', estado.carimbo?.id === CARIMBOS[i].id);
        });
        p.atualizar();
        p.corpo.append(grade);
      });
      falar(F.gavetaCarimbos);
    }

    async function lerIndiceColorir() {
      if (indiceColorir) return indiceColorir;
      try {
        const r = await fetch('assets/colorir/indice.json');
        const lista = r.ok ? await r.json() : [];
        indiceColorir = GUIAS_PREFERIDAS.map((id) => lista.find((x) => x.id === id)).filter(Boolean);
      } catch { indiceColorir = []; }
      return indiceColorir;
    }

    function abrirPapeis() {
      abrirPainel('des-papeis', (p) => {
        const gradePapeis = el('div.des-grade-papeis');
        const btsPapel = PAPEIS.map((pp) => {
          const b = el('button.des-papel-op', { type: 'button', 'aria-label': pp.nome, dados: { papel: pp.id } }, miniaturaPapel(pp.id, 120, 90));
          aoTocar(b, () => {
            estado.papel = pp.id;
            sujo = true;
            atualizarGuia().then(() => pintarPapel());
            pintarPapel();
            fecharPainel();
            falar(F.papelTrocado);
          }, { som: 'virar' });
          gradePapeis.append(b);
          return b;
        });
        const gradeGuias = el('div.des-grade-guias');
        let btsGuia = [];
        p.corpo.append(gradePapeis, el('div.des-separador', { html: '<i></i><i></i><i></i>' }), gradeGuias);
        lerIndiceColorir().then((lista) => {
          if (!vivo || painelAtual !== p) return;
          const semGuia = el('button.des-guia-op', { type: 'button', 'aria-label': 'Sem pontilhado', dados: { guia: '' }, html: ICONES.semGuia });
          aoTocar(semGuia, () => escolherGuia(null));
          gradeGuias.append(semGuia);
          btsGuia = lista.map((g) => {
            const b = el('button.des-guia-op', { type: 'button', 'aria-label': `Pontilhado: ${g.nome}`, dados: { guia: g.id } },
              el('img', { src: g.arquivo, alt: '', draggable: 'false' }));
            aoTocar(b, () => {
              if (!(g.gratis || clubeAtivo())) { pedirClube(b); return; }
              escolherGuia(g.id);
            });
            gradeGuias.append(b);
            return b;
          });
          p.atualizar();
        });
        p.atualizar = () => {
          btsPapel.forEach((b) => b.classList.toggle('ativo', b.dataset.papel === estado.papel));
          btsGuia.forEach((b, i) => ponCadeado(b, !((indiceColorir[i] || {}).gratis || clubeAtivo())));
          gradeGuias.querySelectorAll('.des-guia-op').forEach((b) => b.classList.toggle('ativo', (b.dataset.guia || null) === estado.guiaId));
        };
        p.atualizar();
      });
      falar(F.papelEscolher);
    }

    async function atualizarGuia() {
      if (!estado.guiaId) { guiaImg = null; return; }
      const lista = await lerIndiceColorir();
      const g = lista.find((x) => x.id === estado.guiaId);
      guiaImg = g ? await carregarGuia(g.arquivo, { escuro: estado.papel === 'noite' || estado.papel === 'mar' }) : null;
    }
    function escolherGuia(id) {
      estado.guiaId = id;
      sujo = true;
      fecharPainel();
      atualizarGuia().then(() => { if (vivo) pintarPapel(); });
      falar(id ? F.guiaEscolhido : F.papelTrocado);
    }

    // ---------------- ações ----------------
    function desfazer(b) {
      gravarPendentes();
      terminarTracos();
      if (!hist?.desfazer()) { fx.balancar(b); falar(F.desfazerVazio); return; }
      sujo = true;
      fx.pular(b);
      atualizarHistorico();
    }
    function refazer(b) {
      if (!hist?.refazer()) { fx.balancar(b); return; }
      sujo = true;
      fx.pular(b);
      atualizarHistorico();
    }

    let lixeiraArmada = false;
    let timerLixeira = 0;
    function desarmarLixeira() {
      lixeiraArmada = false;
      clearTimeout(timerLixeira); timers.delete(timerLixeira);
      if (btLixeira) { btLixeira.classList.remove('certeza'); btLixeira.firstElementChild.outerHTML = ICONES.lixeira; }
    }
    function lixeira(b) {
      gravarPendentes();
      if (lixeiraArmada) {
        desarmarLixeira();
        terminarTracos();
        hist.comecar();
        c2d.clearRect(0, 0, W, H);
        hist.marcar(0, 0, W, H);
        hist.terminar();
        atualizarHistorico();
        sujo = true;
        som.tocar('sair');
        folha.classList.remove('limpando'); void folha.offsetWidth; folha.classList.add('limpando');
        falar(F.lixeiraFeito);
        return;
      }
      if (desenhoVazio()) { fx.balancar(b); return; }
      lixeiraArmada = true;
      b.classList.add('certeza');
      b.firstElementChild.outerHTML = ICONES.lixeiraCerteza;
      fx.balancar(b);
      falar(F.lixeiraCerteza);
      timerLixeira = depois(3500, desarmarLixeira);
    }

    let ultimaIdeia = -1;
    function darIdeia(b) {
      let i = Math.floor(ctx.rng() * F.ideias.length);
      if (i === ultimaIdeia) i = (i + 1) % F.ideias.length;
      ultimaIdeia = i;
      b.classList.remove('acesa'); void b.offsetWidth; b.classList.add('acesa');
      guia.pensar();
      guia.instrucao(F.ideias[i]);
      falar(F.ideias[i]);
    }

    // ---------------- Galeria e "Pronto!" ----------------
    /** a folha (papel + desenho) em JPEG com lado maior ≤ LIMITE_GALERIA_PX, buscando ~40 KB */
    function exportarObra() {
      const k = Math.min(1, LIMITE_GALERIA_PX / Math.max(W, H));
      const t = document.createElement('canvas');
      t.width = Math.round(W * k); t.height = Math.round(H * k);
      const c = t.getContext('2d');
      c.imageSmoothingQuality = 'high';
      c.drawImage(cPapel, 0, 0, t.width, t.height);
      c.drawImage(cDesenho, 0, 0, t.width, t.height);
      let url = '';
      for (const q of [0.75, 0.65, 0.55, 0.45]) {
        url = t.toDataURL('image/jpeg', q);
        if (url.length <= ALVO_OBRA) break;
      }
      t.width = t.height = 0;
      return url;
    }

    // ---- espaço no armazenamento ----
    const idJogo = ctx.jogoId || 'desenhar';
    /** chaves das obras do Desenhar na Galeria, da mais antiga para a mais nova */
    const obrasGuardadas = () => store.chavesDoJogo(idJogo, 'galeria/');
    /** apaga a obra mais antiga deste jogo; false se não há o que apagar */
    function descartarObraAntiga(exceto = null) {
      const chave = obrasGuardadas().find((k) => k !== exceto);
      if (!chave) return false;
      return ctx.salvar(chave, null);
    }
    /** salva; sem espaço, troca obras antigas do próprio Desenhar (uma a uma) até caber */
    function salvarAbrindoEspaco(chave, valor) {
      let trocadas = 0;
      while (!ctx.salvar(chave, valor)) {
        if (!descartarObraAntiga(chave)) return { ok: false, trocadas };
        trocadas++;
      }
      return { ok: true, trocadas };
    }

    /**
     * Guarda a obra na Galeria. Ordem: tenta direto; sem espaço, o rascunho (que é este mesmo desenho)
     * sai primeiro; ainda sem espaço, sai a obra mais antiga, uma a uma. Depois impõe o teto de obras.
     * Devolve { ok, trocou }. Se não couber de jeito nenhum, ok = false (e o rascunho pode ter saído:
     * quem chama grava o rascunho de novo).
     */
    function guardarNaGaleria(imagem) {
      if (ctx.ler('obras') !== null) ctx.salvar('obras', null); // lista antiga (versões anteriores)
      const chave = 'galeria/' + Date.now();
      let ok = ctx.salvar(chave, imagem);
      let trocou = false;
      if (!ok && lerRascunho()) { ctx.salvar('rascunho', null); ok = ctx.salvar(chave, imagem); }
      if (!ok) { const r = salvarAbrindoEspaco(chave, imagem); ok = r.ok; trocou = r.trocadas > 0; }
      if (!ok) return { ok: false, trocou };
      const lista = obrasGuardadas();
      for (let i = 0; i < lista.length - TETO_OBRAS; i++) {
        if (lista[i] !== chave && ctx.salvar(lista[i], null)) trocou = true;
      }
      return { ok: true, trocou };
    }

    async function pronto() {
      if (concluindo || !W) return;
      gravarPendentes();
      terminarTracos();
      fecharTamanhos();
      if (desenhoVazio()) { fx.balancar(btPronto); falar(F.prontoVazio); return; }
      concluindo = true;
      fecharPainel();
      raiz.classList.add('concluindo');
      versaoRascunho++; // descarta um rascunho assíncrono que esteja a caminho
      sujo = false;
      const resultado = guardarNaGaleria(exportarObra());
      let fala;
      if (resultado.ok) {
        // só agora, com a obra guardada, o rascunho pode sair
        ctx.salvar('rascunho', null);
        fala = `${umaDe(F.pronto, ctx.rng)} ${resultado.trocou ? F.galeriaCheia : F.guardado}`;
      } else if (gravarRascunho(metaRascunho(), imagemRascunho())) {
        // a Galeria não coube, mas o desenho fica na mesa: ao voltar, está tudo lá
        fala = `${umaDe(F.pronto, ctx.rng)} ${F.semEspaco}`;
      } else {
        // nada coube (memória do aparelho cheia de outras coisas): não sai da mesa, nada se perde
        console.warn('[desenhar] sem espaço para a obra nem para o rascunho');
        concluindo = false;
        sujo = true;
        raiz.classList.remove('concluindo');
        fx.balancar(btPronto);
        falar(F.semMemoria);
        return;
      }
      folha.classList.add('emoldurada');
      som.tocar('vitoria');
      guia.comemorar();
      const r = folha.getBoundingClientRect();
      fx.confete(r.left + r.width / 2, r.top + r.height / 3, { quantidade: 120 });
      fx.estrelas(btPronto, { quantidade: 8 });
      ctx.voz.parar();
      await Promise.race([guia.dizer(fala), aguardar(3200)]);
      await aguardar(350);
      if (!vivo) return;
      ctx.concluir({ estrelas: 3 });
    }

    // ---------------- rascunho (salvo sozinho, com parcimônia) ----------------
    function lerRascunho() {
      const r = ctx.ler('rascunho');
      return r && typeof r === 'object' ? r : null;
    }
    function metaRascunho() {
      return { w: W, h: H, papel: estado.papel, guia: estado.guiaId, em: Date.now() };
    }
    /** camada do desenho (transparente) em WebP (PNG onde não há WebP), na escala k */
    function imagemRascunho(k = 1, q = 0.9) {
      let fonte = cDesenho, t = null;
      if (k < 1) {
        t = document.createElement('canvas');
        t.width = Math.max(1, Math.round(W * k)); t.height = Math.max(1, Math.round(H * k));
        const c = t.getContext('2d');
        c.imageSmoothingQuality = 'high';
        c.drawImage(cDesenho, 0, 0, t.width, t.height);
        fonte = t;
      }
      let url = fonte.toDataURL('image/webp', q);
      if (!url.startsWith('data:image/webp')) url = fonte.toDataURL('image/png');
      if (t) t.width = t.height = 0;
      return url;
    }
    /**
     * Grava o rascunho sem perder nada em silêncio: se não couber, troca as obras mais antigas do
     * Desenhar na Galeria (uma a uma); sem obras para trocar, tenta versões menores do desenho.
     */
    function gravarRascunho(meta, url) {
      meta.imagem = url;
      if (salvarAbrindoEspaco('rascunho', meta).ok) return true;
      for (const [k, q] of [[0.75, 0.75], [0.55, 0.6], [0.4, 0.5]]) {
        meta.imagem = imagemRascunho(k, q);
        if (ctx.salvar('rascunho', meta)) return true;
      }
      console.warn('[desenhar] rascunho não coube no armazenamento');
      return false;
    }
    function salvarRascunho({ agora = false } = {}) {
      if (!sujo || !W || concluindo || restaurando) return;
      gravarPendentes();
      if (tracos.size) return; // espera o dedo sair
      sujo = false;
      const versao = ++versaoRascunho;
      const vazio = desenhoVazio();
      const meta = metaRascunho();
      if (vazio) {
        ctx.salvar('rascunho', estado.papel === 'branco' && !estado.guiaId ? null : meta);
        return;
      }
      const gravar = (url) => {
        if (versao !== versaoRascunho || concluindo) return;
        if (!gravarRascunho(meta, url)) sujo = true; // tenta de novo na próxima vez
      };
      if (agora || !cDesenho.toBlob) {
        gravar(imagemRascunho());
        return;
      }
      cDesenho.toBlob((blob) => {
        if (!blob) return;
        const leitor = new FileReader();
        leitor.onload = () => gravar(String(leitor.result));
        leitor.readAsDataURL(blob);
      }, 'image/webp', 0.9);
    }
    function restaurar(salvo) {
      estado.papel = PAPEIS.some((p) => p.id === salvo.papel) ? salvo.papel : 'branco';
      estado.guiaId = salvo.guia || null;
      pintarPapel();
      if (estado.guiaId) atualizarGuia().then(() => { if (vivo) pintarPapel(); });
      if (!salvo.imagem) return;
      restaurando = true;
      const img = new Image();
      img.onload = () => {
        restaurando = false;
        if (!vivo || !c2d) return;
        c2d.save();
        c2d.globalCompositeOperation = 'destination-over'; // fica embaixo do que já foi desenhado agora
        c2d.drawImage(img, 0, 0, W, H);
        c2d.restore();
        hist.sincronizar(); // a folha mudou por fora do desfazer
        ajustar();          // rascunho de outra orientação: a folha passa a ocupar a área atual
      };
      img.onerror = () => { restaurando = false; ajustar(); };
      img.src = salvo.imagem;
      voltouDoRascunho = true;
    }
    const intervalo = setInterval(() => { if (vivo) salvarRascunho(); }, INTERVALO_RASCUNHO_MS);
    const aoEsconder = () => { if (document.visibilityState === 'hidden') salvarRascunho({ agora: true }); };
    document.addEventListener('visibilitychange', aoEsconder);
    window.addEventListener('pagehide', aoEsconder);

    // atalhos de teclado (adultos): Ctrl+Z / Ctrl+Y
    const aoTeclar = (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const k = e.key.toLowerCase();
      if (k === 'z' && !e.shiftKey) { e.preventDefault(); desfazer(btDesfazer); }
      else if ((k === 'y' || (k === 'z' && e.shiftKey)) && btRefazer) { e.preventDefault(); refazer(btRefazer); }
    };
    window.addEventListener('keydown', aoTeclar);

    // Clube liberado (portão dos pais, passe do dia): tira os cadeados na hora
    const pararDeOuvir = store.ouvir((_, motivo) => { if (motivo === 'clube') atualizarCadeados(); });

    // ---------------- início ----------------
    aoRedimensionar();
    atualizarCadeados();
    atualizarUI();
    ctx.progresso(0, 1);
    depois(450, () => {
      const frase = voltouDoRascunho ? F.voltouRascunho : (pequeno ? F.inicioPequeno : F.inicio);
      guia.instrucao(pequeno ? F.inicioPequeno : F.inicio);
      guia.dizer(frase);
    });

    if (ctx.debug) {
      // ganchos para o roteiro e2e (só com ?debug)
      window.__desenhar = {
        estado: () => ({ ...estado, carimbo: estado.carimbo?.id || null, W, H, passos: hist?.passos || 0,
          podeDesfazer: !!hist?.podeDesfazer, podeRefazer: !!hist?.podeRefazer, escala: motor?.escala }),
        pixels() {
          if (!W) return 0;
          const d = c2d.getImageData(0, 0, W, H).data;
          let n = 0;
          for (let i = 3; i < d.length; i += 16) if (d[i] > 10) n++;
          return n;
        },
        /** todos os pixels desenhados (não depende de alinhamento; usado ao girar) */
        pixelsTotal() {
          if (!W) return 0;
          const d = c2d.getImageData(0, 0, W, H).data;
          let n = 0;
          for (let i = 3; i < d.length; i += 4) if (d[i] > 10) n++;
          return n;
        },
        salvarRascunho: () => { sujo = true; salvarRascunho({ agora: true }); },
      };
    }

    return {
      destruir() {
        if (!concluindo) {
          try { gravarPendentes(); terminarTracos(); salvarRascunho({ agora: true }); } catch (e) { console.warn('[desenhar] rascunho', e); }
        }
        vivo = false;
        timers.forEach(clearTimeout);
        timers.clear();
        clearInterval(intervalo);
        observador.disconnect();
        pararDeOuvir();
        document.removeEventListener('visibilitychange', aoEsconder);
        window.removeEventListener('pagehide', aoEsconder);
        window.removeEventListener('keydown', aoTeclar);
        document.removeEventListener('pointerdown', foraDosTamanhos, true);
        palco.closest('.rodada')?.classList.remove('des-rodada');
        hist?.destruir();
        imagens.clear();
        cPapel.width = cPapel.height = cDesenho.width = cDesenho.height = 0;
        amostra.width = amostra.height = 0;
        if (window.__desenhar) delete window.__desenhar;
      },
    };
  },
};
