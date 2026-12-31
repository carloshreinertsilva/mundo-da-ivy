// Jogo Letras: reconhecer letras, som inicial, maiúscula e minúscula e (7–8 anos) formar palavras.
// Mecânicas (variam por nível): estoura a letra (balões), com que letra começa, quem começa com,
// liga maiúscula–minúscula, letra que falta, monta a palavra, ordem do alfabeto, estoura as letras
// da palavra. Regras de ouro: errar não pune, dica no 2º erro, alvos ≥ 72 px, sem cronômetro.

import { niveisDaFaixa, nivelAvulso } from './niveis.js';
import { gerarDesafio } from './desafios.js';
import { criarRevoada } from './baloes.js';
import { FALAS_LETRAS as FL } from './falas.js';
import { nomeLetra, letraComFigura, capitalizar, semAcento } from './letras.js';
import { FALAS, umaDe } from '../../dados/falas.js';
import { el, aoTocar } from '../../core/ui.js';
import { imagemArte, rotuloArte } from '../../core/recursos.js';
import { cortar } from './rimas.js';

const ALTO_FALANTE = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 24 H20 L32 13 V51 L20 40 H10 Z" fill="#fff" stroke="#3B2440" stroke-width="5" stroke-linejoin="round"/><path d="M40 22 Q47 32 40 42 M46 16 Q57 32 46 48" fill="none" stroke="#3B2440" stroke-width="5" stroke-linecap="round"/></svg>`;
// "I" maiúsculo com as barrinhas (em muitas fontes ele fica igual ao "l" minúsculo)
const SVG_I = `<svg viewBox="0 0 60 100" aria-hidden="true"><path d="M8 8 H52 M30 8 V92 M8 92 H52" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round"/></svg>`;

const ehPaisagem = () => window.matchMedia('(orientation: landscape)').matches;

/** um caractere desenhado (o "I" maiúsculo vira SVG com barrinhas) */
function glifo(ch) {
  if (ch === 'I') return el('span.let-glifo.let-glifo-i', { html: SVG_I });
  return el('span.let-glifo', ch);
}
/** letra na caixa pedida: 'maiuscula' → B, 'minuscula' → b, 'ambas' → B b */
function letraVisual(l, caixa = 'maiuscula') {
  if (caixa === 'minuscula') return el('span.let-letra', glifo(l.toLowerCase()));
  if (caixa === 'ambas') return el('span.let-letra.let-dupla', glifo(l.toUpperCase()), glifo(l.toLowerCase()));
  return el('span.let-letra', glifo(l));
}
/** palavra em maiúsculas com uma letra destacada */
function palavraDestacada(palavra, destaque = 0) {
  const p = el('div.let-palavra');
  [...palavra.toUpperCase()].forEach((ch, i) => p.append(el('span', { classe: i === destaque ? 'let-destaque' : '' }, ch)));
  return p;
}

export default {
  falas: FL, // frases fixas: baixadas ao abrir, para soarem na hora (voz.adiantar)
  id: 'letras',
  nome: 'Letras',
  cor: '#FF7A6B',
  tipo: 'rodada',
  estilo: new URL('./estilo.css', import.meta.url).href,

  niveis(faixa) { return niveisDaFaixa(faixa); },
  /** nível fora da trilha, aberto por um desenho do Cineminha (não mexe nos cadeados nem no "próximo") */
  nivelAvulso,

  criar(ctx) {
    const { palco, nivel, faixa, rng, som, guia, fx } = ctx;
    const total = nivel.desafios || 5;
    const estadoGerador = { ultimos: {}, foco: [...new Set([...ctx.fracos('letras.reconhecer'), ...ctx.fracos('letras.inicial')])] };
    const timers = new Set();
    let vivo = true;
    let feitos = 0;
    let errosTotais = 0;
    let travado = true;
    let bloqueioAte = 0;   // depois de um erro, os toques ficam parados um instante (durante o tremor)
    let pular = null;      // durante a comemoração, um toque no palco adianta o próximo desafio
    let nDesafio = 0;
    let atual = null; // { d, errosAqui, certos(), dicas[], ajustar(), limpar() }
    const PAUSA_ERRO = 350;
    const bloqueado = () => travado || performance.now() < bloqueioAte;

    const depois = (ms, fn) => { const t = setTimeout(() => { timers.delete(t); if (vivo) fn(); }, ms); timers.add(t); return t; };
    const aguardar = (ms) => new Promise((r) => depois(ms, r));

    const raiz = el('div.jogo-layout.let-raiz');
    const cena = el('div.jogo-cena.let-cena');
    const opcoesEl = el('div.let-opcoes');
    raiz.append(cena, opcoesEl);
    palco.append(raiz);

    const medir = () => {
      const r = cena.getBoundingClientRect();
      return { W: Math.max(120, r.width - 24), H: Math.max(100, r.height - 24) };
    };

    function ajustarOpcoes() {
      const n = opcoesEl.childElementCount;
      if (!n || opcoesEl.classList.contains('oculto')) return;
      const r = palco.getBoundingClientRect();
      const forma = opcoesEl.dataset.forma || 'letras';
      const max = { letras: 132, figuras: 170, blocos: 116 }[forma];
      const gap = forma === 'blocos' ? 10 : 14;
      const pais = ehPaisagem();
      // folga para a sombra dos cartões (7 px embaixo) e para não encostar na borda do palco
      const W = pais ? r.width * (forma === 'figuras' ? 0.46 : forma === 'blocos' ? 0.38 : 0.34) - 14 : r.width - 16;
      const H = pais ? r.height - 22 : r.height * (forma === 'figuras' ? 0.4 : 0.32);
      const tamanho = (cols) => {
        const rows = Math.ceil(n / cols);
        const sw = (W - (cols - 1) * gap) / cols;
        const sh = (H - (rows - 1) * gap - 10) / rows;
        return { cols, sw, s: Math.min(sw, sh, max) };
      };
      const todas = Array.from({ length: n }, (_, k) => tamanho(k + 1));
      // nada de fileira com uma opção sozinha (3 em 2 colunas fica torto)
      const bonitas = todas.filter(({ cols }) => { const resto = n % cols; return !resto || (cols > 2 && resto >= Math.ceil(cols / 2)); });
      let melhor = { s: 0, cols: n };
      for (const t of bonitas) if (t.s >= melhor.s - 0.5) melhor = t; // empate: mais colunas (fileira deitada)
      if (melhor.s < 72) {
        // arrumação "bonita" não coube com 72 px: aceita uma fileira incompleta
        for (const t of todas) if (t.s >= 72 && t.s > melhor.s) melhor = t;
      }
      if (melhor.s < 72) {
        // nem assim: 72 px no máximo de colunas que cabe na largura (mais fileiras; a cena encolhe)
        const cabem = todas.filter((t) => t.sw >= 72);
        melhor = { cols: (cabem.at(-1) || todas[0]).cols, s: 72 };
      }
      const s = Math.floor(melhor.s);
      opcoesEl.style.setProperty('--tam', `${s}px`);
      opcoesEl.style.gridTemplateColumns = `repeat(${melhor.cols}, ${s}px)`;
      opcoesEl.style.gap = `${gap}px`;
    }

    function ajustarTudo() {
      ajustarOpcoes();
      atual?.ajustar?.();
    }
    window.addEventListener('resize', ajustarTudo);

    // ---------------- respostas, erro e dica ----------------
    function pararDicas() {
      if (!atual) return;
      atual.dicas.forEach((parar) => parar());
      atual.dicas = [];
      atual.aoPararDica?.();
    }
    function darDica() {
      pararDicas();
      if (atual.darDica) { atual.darDica(); return; }
      atual.dicas = atual.certos().map((e) => fx.pulsar(e));
    }
    /** erro: balança, som suave, "quase"; no 2º erro do mesmo passo, a certa pulsa */
    function errar(alvo, frase) {
      atual.errosAqui++;
      atual.errou = true;
      atual.troca ??= alvo?.dataset?.letra;
      errosTotais++;
      // toque errado não estoura nem elimina nada: só balança, e os toques param durante o tremor
      // (martelar a tela não passa de nível)
      bloqueioAte = performance.now() + PAUSA_ERRO;
      fx.balancar(alvo);
      som.tocar('erro');
      ctx.voz.parar();
      if (atual.errosAqui >= 2) { darDica(); guia.dizer(atual.falaDica || FALAS.dica); }
      else guia.dizer(frase || umaDe(FALAS.quase, rng));
    }
    /** para os pais e a revisão: este desafio saiu na primeira tentativa? (aprendizado.js) */
    function anotar({ d, errou, troca }) {
      const hab = { estourar: d.palavra ? 'letras.montar' : 'letras.reconhecer', comeca: 'letras.inicial', quem: 'letras.inicial', par: 'letras.par', falta: 'letras.completar', montar: 'letras.montar', ordem: 'letras.ordem', rima: 'letras.rimar' }[d.modo];
      // "estoura o A e o O" não é sobre uma letra só
      const item = hab === 'letras.reconhecer' ? (d.alvos.length === 1 ? d.alvos[0] : null) : hab === 'letras.inicial' ? d.chave : null;
      ctx.anotar({ hab, item, certo: !errou, troca: troca !== item ? troca : null });
    }
    /** um passo certo dentro de um desafio de vários passos (montar, ligar, estourar) */
    function passoCerto() {
      atual.errosAqui = 0;
      pararDicas();
    }
    async function concluirDesafio(frase, alvoEl) {
      const meu = atual;
      travado = true;
      raiz.dataset.festa = 'sim'; // comemorando (roteiros medem daqui até o próximo desafio)
      pararDicas();
      som.tocar('certo');
      fx.estrelas(alvoEl, { quantidade: 8 });
      guia.comemorar();
      feitos++;
      anotar(meu);
      ctx.progresso(feitos, total);
      ctx.voz.parar();
      // tempo morto curto (≤ 2 s até o próximo): a frase, com teto, e um toque no palco adianta
      const toque = new Promise((r) => depois(250, () => { if (atual === meu) pular = r; }));
      const fala = guia.dizer(frase);
      // com a voz ligada a frase vai até o fim; sem voz, o teto e o toque valem
      if (ctx.voz.ligada) { await aguardar(400); await ctx.voz.terminar(); } else await Promise.race([fala, aguardar(1000), toque]);
      pular = null;
      await aguardar(40);
      if (!vivo || atual !== meu) return;
      proximo();
    }
    const aoTocarPalco = () => { if (pular) { const p = pular; pular = null; p(); } };
    palco.addEventListener('pointerdown', aoTocarPalco);

    /** acerto com figura: a figura voa (com mola) até a letra/placa */
    const voando = new Set();
    function voarFigura(deEl, paraEl) {
      if (!deEl || !paraEl || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const fonte = deEl.querySelector('img, .arte') || deEl;
      const a = fonte.getBoundingClientRect(), b = paraEl.getBoundingClientRect(), base = raiz.getBoundingClientRect();
      if (!a.width || !b.width) return;
      const clone = fonte.cloneNode(true);
      clone.classList.add('let-voando');
      Object.assign(clone.style, { left: `${a.left - base.left}px`, top: `${a.top - base.top}px`, width: `${a.width}px`, height: `${a.height}px` });
      raiz.append(clone);
      voando.add(clone);
      const dx = b.left + b.width / 2 - (a.left + a.width / 2);
      const dy = b.top + b.height / 2 - (a.top + a.height / 2);
      const esc = Math.max(0.2, Math.min(1, (b.width * 0.75) / a.width));
      const mola = 'cubic-bezier(.34, 1.56, .64, 1)';
      const anim = clone.animate([
        { transform: 'translate(0, 0) scale(1) rotate(0deg)', easing: mola },
        { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 50}px) scale(${(1 + esc) * 0.6}) rotate(-12deg)`, offset: 0.4, easing: mola },
        { transform: `translate(${dx}px, ${dy}px) scale(${esc}) rotate(0deg)`, opacity: 1, offset: 0.8 },
        { transform: `translate(${dx}px, ${dy}px) scale(${esc * 1.3}) rotate(0deg)`, opacity: 0 },
      ], { duration: 900, fill: 'forwards' });
      const fim = () => { voando.delete(clone); clone.remove(); };
      anim.onfinish = fim; anim.oncancel = fim;
    }

    /** opção de resposta única (letra ou figura) */
    function opcaoSimples(b, certa, aoAcertar) {
      b.classList.add('let-alvo');
      if (certa) {
        atual.certos = () => [b];
        if (ctx.debug) b.dataset.certa = 'sim';
      }
      const meu = atual;
      meu.erradas ||= [];
      aoTocar(b, () => {
        if (bloqueado() || atual !== meu || b.classList.contains('errada')) return;
        if (certa) {
          b.classList.add('certa');
          aoAcertar?.(b);
          concluirDesafio(meu.d.final, b);
        } else {
          if (!meu.erradas.includes(b)) meu.erradas.push(b);
          errar(b);
          // no 1º erro a opção continua valendo; a partir do 2º (a certa já pulsa) as erradas apagam
          if (meu.errosAqui >= 2) meu.erradas.forEach((x) => x.classList.add('errada'));
        }
      }, { som: null, imediato: true });
      return b;
    }

    function botaoLetra(l, d, i) {
      const b = el('button.opcao.let-opcao-letra', { type: 'button', 'aria-label': l, dados: { letra: l } }, letraVisual(l, d.caixa));
      opcaoSimples(b, l === d.resposta, (alvo) => atual.aoAcertar?.(alvo));
      opcoesEl.append(b);
      fx.entrar(b, 220 + i * 90);
      return b;
    }

    function botaoOuvir() {
      const b = el('button.let-ouvir', { type: 'button', 'aria-label': FL.ouvir, html: ALTO_FALANTE });
      aoTocar(b, () => { fx.pular(b); guia.repetir(); });
      return b;
    }

    function cartaoFigura(fig, classe = '') {
      return el('div.let-figura', { classe }, imagemArte(fig.arte, { alt: fig.palavra }));
    }

    // ---------------- cenas ----------------
    const MODOS = {
      // figura → qual letra?
      comeca(d) {
        const fig = cartaoFigura(d.figura);
        const palavra = palavraDestacada(d.figura.palavra, 0);
        palavra.classList.add('escondida');
        cena.append(fig, palavra, botaoOuvir());
        opcoesEl.dataset.forma = 'letras';
        atual.aoAcertar = (b) => { palavra.classList.remove('escondida'); palavra.classList.add('aparece'); fx.pular(fig); voarFigura(fig, b); };
        d.opcoes.forEach((l, i) => botaoLetra(l, d, i));
        atual.ajustar = () => {
          const { W, H } = medir();
          const t = Math.max(26, Math.min(56, W / (d.figura.palavra.length * 0.95), H * 0.12));
          palavra.style.setProperty('--fonte', `${t}px`);
          fig.style.setProperty('--fig', `${Math.max(90, Math.min(W * 0.72, H - t * 1.6 - 20, 300))}px`);
        };
      },

      // letra → qual figura?
      quem(d) {
        const placa = el('div.let-placa', letraVisual(d.letra, d.caixa));
        cena.append(placa, botaoOuvir());
        opcoesEl.dataset.forma = 'figuras';
        d.opcoes.forEach((fg, i) => {
          const rot = el('span.let-rotulo', palavraDestacada(fg.palavra, 0));
          const b = el('button.opcao.let-opcao-fig', { type: 'button', 'aria-label': fg.palavra, dados: { letra: semAcento(fg.palavra[0]).toUpperCase() } }, imagemArte(fg.arte, { alt: fg.palavra }), rot);
          opcaoSimples(b, fg.arte === d.resposta, () => { b.classList.add('com-rotulo'); voarFigura(b, placa); });
          opcoesEl.append(b);
          fx.entrar(b, 220 + i * 90);
        });
        atual.ajustar = () => {
          const { W, H } = medir();
          const largura = d.caixa === 'ambas' ? 1.55 : 0.85;
          // deixa espaço para o alto-falante no canto
          const W2 = ehPaisagem() ? W - 180 : W;
          const H2 = ehPaisagem() ? H : H - 100;
          placa.style.setProperty('--fonte', `${Math.max(64, Math.min(H2 * 0.5, (W2 * 0.7) / largura, 220))}px`);
        };
      },

      // o que rima com gato? (com `base`) · qual não rima? (sem `base`: só as opções)
      rima(d) {
        const palavra = (nome, rima = true) => {
          const [a, b] = rima ? cortar(nome, d.fim) : [rotuloArte(nome), ''];
          return el('div.let-palavra.let-rima', a ? el('span', a.toUpperCase()) : null, b ? el('span.let-destaque', b.toUpperCase()) : null);
        };
        const fig = d.base ? cartaoFigura({ arte: d.base, palavra: rotuloArte(d.base) }) : el('div.let-placa.let-placa-rima', '?');
        const nomeBase = d.base ? palavra(d.base) : null;
        nomeBase?.classList.add('escondida');
        cena.append(fig, nomeBase || '', botaoOuvir());
        opcoesEl.dataset.forma = 'figuras';
        const meu = atual;
        const bs = d.opcoes.map((nome, i) => {
          const rima = d.base ? nome === d.resposta : nome !== d.resposta;
          const b = el('button.opcao.let-opcao-fig', { type: 'button', 'aria-label': rotuloArte(nome) }, imagemArte(nome), el('span.let-rotulo', palavra(nome, rima)));
          opcaoSimples(b, nome === d.resposta, () => {
            b.classList.add('com-rotulo');
            if (nomeBase) { nomeBase.classList.remove('escondida'); nomeBase.classList.add('aparece'); fx.pular(fig); voarFigura(b, fig); }
            else bs.forEach((x) => x.classList.add('com-rotulo'));
          });
          opcoesEl.append(b);
          fx.entrar(b, 220 + i * 90);
          return b;
        });
        // rima se ouve: depois da pergunta, a Ivy diz o nome de cada figura (qualquer toque certo interrompe)
        meu.depoisDaFala = async () => {
          for (let i = 0; i < bs.length; i++) {
            if (!vivo || atual !== meu || travado || meu.errou) return;
            fx.pular(bs[i]);
            await ctx.voz.falar(capitalizar(rotuloArte(d.opcoes[i])));
          }
        };
        atual.ajustar = () => {
          const { W, H } = medir();
          const t = Math.max(24, Math.min(50, W / 10, H * 0.12));
          raiz.style.setProperty('--fonte-rima', `${t}px`);
          nomeBase?.style.setProperty('--fonte', `${t}px`);
          fig.style.setProperty('--fig', `${Math.max(90, Math.min(W * 0.72, H - t * 1.6 - 20, 280))}px`);
          if (!d.base) fig.style.setProperty('--fonte', `${Math.max(56, Math.min(130, H * 0.4))}px`);
        };
      },

      // B_LA: qual letra falta?
      falta(d) {
        const fig = cartaoFigura(d.figura, 'menor');
        const fileira = el('div.let-fileira');
        const tiles = d.letras.map((ch, i) => {
          const t = el('div.let-tile', { classe: i === d.lacuna ? 'vazio' : '' }, i === d.lacuna ? '?' : ch);
          t.style.animationDelay = `${120 + i * 70}ms`;
          return t;
        });
        fileira.append(...tiles);
        cena.append(fig, fileira, botaoOuvir());
        opcoesEl.dataset.forma = 'letras';
        atual.aoAcertar = () => {
          const t = tiles[d.lacuna];
          voarFigura(fig, t);
          t.textContent = d.resposta;
          t.classList.remove('vazio');
          t.classList.add('preenchido');
        };
        d.opcoes.forEach((l, i) => botaoLetra(l, d, i));
        atual.ajustar = () => {
          const { W, H } = medir();
          const t = Math.max(38, Math.min(84, (W - (ehPaisagem() ? 190 : 10)) / (d.letras.length * 1.14), H * 0.26));
          fileira.style.setProperty('--tile', `${t}px`);
          fig.style.setProperty('--fig', `${Math.max(80, Math.min(W * 0.6, H - t - 40, 300))}px`);
        };
      },

      // A B C ?: ordem do alfabeto
      ordem(d) {
        const fileira = el('div.let-fileira.let-trilha');
        const tiles = d.seq.map((ch, i) => {
          const t = el('div.let-tile', { classe: ch === null ? 'vazio' : '' }, ch === null ? '?' : glifo(ch));
          t.style.animationDelay = `${120 + i * 90}ms`;
          return t;
        });
        fileira.append(...tiles);
        cena.append(fileira);
        opcoesEl.dataset.forma = 'letras';
        atual.aoAcertar = () => {
          const t = tiles[d.seq.indexOf(null)];
          t.replaceChildren(glifo(d.resposta));
          t.classList.remove('vazio');
          t.classList.add('preenchido');
        };
        d.opcoes.forEach((l, i) => botaoLetra(l, d, i));
        atual.ajustar = () => {
          const { W, H } = medir();
          fileira.style.setProperty('--tile', `${Math.max(56, Math.min(130, (W - 10) / (d.seq.length * 1.16), H * 0.55))}px`);
        };
      },

      // liga a grande com a pequena (toque numa, depois na outra)
      par(d) {
        const caixa = el('div.let-par');
        const linhas = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        linhas.classList.add('let-linhas');
        const cima = el('div.let-par-fila');
        const baixo = el('div.let-par-fila');
        const ligados = []; // [{ a, b }]
        let selecionada = null;
        const cards = d.cima.map((l, i) => {
          const b = el('button.opcao.let-par-cima', { type: 'button', 'aria-label': `${l} maiúsculo`, dados: { letra: l } }, letraVisual(l));
          b.style.animationDelay = `${100 + i * 80}ms`;
          aoTocar(b, () => {
            if (bloqueado() || b.classList.contains('ligada')) return;
            selecionar(b);
            ctx.voz.parar();
            guia.dizer(`${letraComFigura(l)}!`);
          }, { som: 'toque', imediato: true });
          cima.append(b);
          return b;
        });
        const pequenas = d.baixo.map((l, i) => {
          const b = el('button.opcao.let-par-baixo.let-alvo', { type: 'button', 'aria-label': `${l.toLowerCase()} minúsculo`, dados: { letra: l } }, letraVisual(l, 'minuscula'));
          b.style.animationDelay = `${300 + i * 80}ms`;
          aoTocar(b, () => tocarPequena(b, l), { som: null, imediato: true });
          baixo.append(b);
          return b;
        });
        caixa.append(linhas, cima, baixo);
        cena.append(caixa);
        opcoesEl.classList.add('oculto');

        function marcarCerta() {
          pequenas.forEach((p) => { delete p.dataset.certa; });
          const alvo = selecionada && pequenas.find((p) => p.dataset.letra === selecionada.dataset.letra);
          if (alvo && ctx.debug) alvo.dataset.certa = 'sim';
        }
        function selecionar(b) {
          pararDicas();
          cards.forEach((c) => c.classList.toggle('selecionada', c === b));
          selecionada = b;
          fx.pular(b);
          marcarCerta();
        }
        atual.certos = () => {
          const alvo = selecionada && pequenas.find((p) => p.dataset.letra === selecionada.dataset.letra);
          return alvo ? [alvo] : [];
        };
        function tocarPequena(b, l) {
          if (bloqueado() || b.classList.contains('ligada')) return;
          if (!selecionada) { fx.balancar(b); return; }
          if (l === selecionada.dataset.letra) {
            passoCerto();
            const a = selecionada;
            a.classList.add('ligada'); b.classList.add('ligada');
            a.classList.remove('selecionada');
            delete b.dataset.certa;
            ligados.push({ a, b });
            desenhar(true);
            fx.estrelas(b, { quantidade: 5 });
            som.nota(64 + ligados.length * 3, 0.3);
            const proxima = cards.find((c) => !c.classList.contains('ligada'));
            selecionada = null;
            ctx.voz.parar();
            if (!proxima) {
              concluirDesafio(atual.d.final, caixa); // frase curta: "Todas ligadas!"
              return;
            }
            guia.dizer(`${capitalizar(nomeLetra(l))} ${FL.grande} ${nomeLetra(l)} ${FL.pequeno}`);
            depois(250, () => { if (!travado && !selecionada) selecionar(proxima); });
          } else {
            errar(b);
          }
        }
        function desenhar(animarUltima = false) {
          const rc = caixa.getBoundingClientRect();
          linhas.setAttribute('viewBox', `0 0 ${rc.width} ${rc.height}`);
          linhas.replaceChildren();
          ligados.forEach(({ a, b }, k) => {
            const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
            const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            ln.setAttribute('x1', ra.left + ra.width / 2 - rc.left); ln.setAttribute('y1', ra.bottom - rc.top - 6);
            ln.setAttribute('x2', rb.left + rb.width / 2 - rc.left); ln.setAttribute('y2', rb.top - rc.top + 6);
            if (animarUltima && k === ligados.length - 1) ln.classList.add('nova');
            linhas.append(ln);
          });
        }
        atual.ajustar = () => {
          const { W, H } = medir();
          const n = d.cima.length;
          const t = Math.max(72, Math.min(160, (W - (n - 1) * 14) / (n * 1.04), H / 3.2));
          caixa.style.setProperty('--tile', `${t}px`);
          desenhar();
        };
        depois(700, () => { if (!selecionada && atual?.d === d) selecionar(cards[0]); });
      },

      // monta a palavra tocando nas letras na ordem
      montar(d) {
        const fig = cartaoFigura(d.figura, 'menor');
        const fileira = el('div.let-fileira');
        const slots = d.letras.map((ch, i) => {
          const t = el('div.let-tile.slot', { classe: i < d.prontas ? 'preenchido pronto' : 'vazio' }, i < d.prontas ? ch : '');
          t.style.animationDelay = `${100 + i * 60}ms`;
          return t;
        });
        fileira.append(...slots);
        cena.append(fig, fileira, botaoOuvir());
        opcoesEl.dataset.forma = 'blocos';
        let pos = d.prontas;
        const blocos = d.blocos.map((ch, i) => {
          const b = el('button.opcao.let-bloco.let-alvo', { type: 'button', 'aria-label': ch, dados: { letra: ch } }, ch === 'I' ? glifo('I') : ch);
          aoTocar(b, () => tocarBloco(b), { som: null, imediato: true });
          opcoesEl.append(b);
          fx.entrar(b, 250 + i * 70);
          return b;
        });
        const proximoCerto = () => blocos.find((b) => !b.classList.contains('usado') && b.dataset.letra === d.letras[pos]);
        function marcar() {
          blocos.forEach((b) => { delete b.dataset.certa; });
          const c = proximoCerto();
          if (c && ctx.debug) c.dataset.certa = 'sim';
          slots.forEach((s, i) => s.classList.toggle('atual', i === pos));
        }
        atual.certos = () => { const c = proximoCerto(); return c ? [c] : []; };
        function tocarBloco(b) {
          if (bloqueado() || b.classList.contains('usado')) return;
          if (b.dataset.letra === d.letras[pos]) {
            passoCerto();
            b.classList.add('usado');
            delete b.dataset.certa;
            const slot = slots[pos];
            slot.textContent = b.dataset.letra === 'I' ? '' : b.dataset.letra;
            if (b.dataset.letra === 'I') slot.append(glifo('I'));
            slot.classList.remove('vazio');
            slot.classList.add('preenchido');
            som.nota(60 + pos * 2, 0.28);
            pos++;
            marcar();
            if (pos >= d.letras.length) {
              slots.forEach((s, i) => { s.style.animationDelay = `${i * 60}ms`; s.classList.add('festa'); });
              concluirDesafio(atual.d.final, fileira);
            } else {
              ctx.voz.parar();
              guia.dizer(capitalizar(nomeLetra(b.dataset.letra)));
            }
          } else {
            errar(b);
          }
        }
        marcar();
        atual.ajustar = () => {
          const { W, H } = medir();
          const t = Math.max(34, Math.min(100, (W - (ehPaisagem() ? 190 : 10)) / (d.letras.length * 1.14), H * 0.24));
          fileira.style.setProperty('--tile', `${t}px`);
          fig.style.setProperty('--fig', `${Math.max(70, Math.min(W * 0.6, H - t - 40, 300))}px`);
        };
      },

      // balões: estoura a letra / as letras da palavra / qualquer uma das duas letras
      estourar(d) {
        opcoesEl.classList.add('oculto');
        cena.classList.add('let-cena-ceu');
        const ceu = el('div.let-ceu');
        const soletrando = d.alvos.length > 1 && !d.qualquer;
        const totalPassos = soletrando ? d.alvos.length : d.repetir;
        let passo = 0;
        const alvo = () => d.alvos[soletrando ? passo : 0];

        // placa com o alvo (letra, as duas letras ou a palavra) e os pontinhos de progresso
        let placaConteudo;
        let slots = [];
        if (soletrando) {
          placaConteudo = el('div.let-fileira.let-fileira-placa');
          slots = d.alvos.map(() => el('div.let-tile.slot.vazio', ''));
          placaConteudo.append(...slots);
        } else if (d.qualquer) {
          placaConteudo = el('div.let-duas', ...d.alvos.map((l) => letraVisual(l, d.caixa)));
        } else {
          placaConteudo = letraVisual(d.alvos[0], d.caixa);
        }
        const pontos = el('div.let-pontos');
        if (!soletrando) for (let i = 0; i < totalPassos; i++) pontos.append(el('i'));
        const mini = d.figura && soletrando ? el('div.let-mini', imagemArte(d.figura.arte, { alt: d.figura.palavra })) : null;
        const placa = el('div.let-placa-ceu', mini, placaConteudo, soletrando ? null : pontos, botaoOuvir());
        cena.append(ceu, placa);

        const confere = (ch, a) => {
          if (d.caixa === 'ambas') return ch.toUpperCase() === a;
          if (d.caixa === 'minuscula') return ch === a.toLowerCase();
          return ch === a;
        };
        const ehCerta = (ch) => {
          if (!ch) return false;
          if (d.qualquer) return d.alvos.some((a) => confere(ch, a));
          const a = alvo();
          return !!a && confere(ch, a);
        };
        const comCaixa = (l) => {
          if (d.caixa === 'minuscula') return l.toLowerCase();
          if (d.caixa === 'ambas') return rng.chance(0.5) ? l.toLowerCase() : l.toUpperCase();
          return l;
        };
        const sortear = (certa) => comCaixa(certa ? (d.qualquer ? rng.escolher(d.alvos) : alvo()) : rng.escolher(d.distratores));
        const procurado = () => (d.qualquer
          ? `${nomeLetra(d.alvos[0])} ${FL.ou} ${nomeLetra(d.alvos[1])}`
          : nomeLetra(alvo()));

        const revoada = criarRevoada(ceu, {
          rng, faixa, debug: ctx.debug,
          letraVisual: (ch) => el('span.let-letra', glifo(ch)),
          sortear,
          ehCerta,
          // balão dourado: estrelinhas de bônus (não é acerto nem erro)
          aoBonus: (b, c) => {
            fx.estrelas(b.btn, { quantidade: 10 });
            fx.confete(c.x, c.y, { quantidade: 18 });
            som.tocar('brilho');
            if (!travado) { ctx.voz.parar(); guia.dizer(umaDe(FL.ouro, rng)); }
          },
          aoTocarBalao: (b) => {
            if (bloqueado() || atual?.d !== d) return;
            if (ehCerta(b.letra)) {
              const c = revoada.centro(b);
              revoada.estourar(b);
              fx.confete(c.x, c.y, { quantidade: 26 });
              som.tocar('pop');
              passoCerto();
              revoada.dica(false);
              const letra = alvo();
              passo++;
              if (soletrando) {
                const s = slots[passo - 1];
                s.replaceChildren(letra === 'I' ? glifo('I') : letra);
                s.classList.remove('vazio'); s.classList.add('preenchido');
                slots.forEach((x, i) => x.classList.toggle('atual', i === passo));
              } else {
                pontos.children[passo - 1]?.classList.add('cheio');
              }
              if (passo >= totalPassos) {
                revoada.pausar();
                mostrarPremio(d);
                concluirDesafio(d.final, placa);
                return;
              }
              ctx.voz.parar();
              guia.dizer(soletrando ? capitalizar(nomeLetra(alvo())) : umaDe(FL.maisUm, rng));
              revoada.atualizarAlvo();
            } else {
              // balão errado só balança (não estoura) e os toques param um instante
              const quem = semAcento(b.letra).toUpperCase();
              b.btn.dataset.letra = quem;
              errar(b.btn, `${letraComFigura(quem)}! ${d.qualquer ? FL.procura : FL.estoura} ${procurado()}!`);
            }
          },
        });
        // o céu começa logo abaixo da placa: os balões somem (esmaecendo) antes de passar por trás dela
        const posicionarCeu = () => {
          ceu.style.top = `${Math.max(0, placa.offsetTop + placa.offsetHeight - 14)}px`;
        };
        atual.certos = () => [];
        atual.falaDica = FL.dicaBalao;
        atual.darDica = () => revoada.dica(true);
        atual.aoPararDica = () => revoada.dica(false);
        atual.limpar = () => revoada.destruir();
        atual.ajustar = () => { posicionarCeu(); revoada.redimensionar(); };
        if (soletrando) slots[0]?.classList.add('atual');
        // espera o layout assentar para medir o céu
        requestAnimationFrame(() => { if (vivo && atual?.d === d) { posicionarCeu(); revoada.iniciar(); } });
      },
    };

    /** cartão "Bê de bola" que pula no meio do céu ao terminar um desafio de balões */
    function mostrarPremio(d) {
      if (!d.figura) return;
      const destaque = d.alvos.length > 1 ? -1 : 0;
      const premio = el('div.let-premio',
        el('div.let-premio-fig', imagemArte(d.figura.arte, { alt: d.figura.palavra })),
        palavraDestacada(d.figura.palavra, destaque));
      cena.append(premio);
    }

    // ---------------- ciclo dos desafios ----------------
    async function proximo() {
      if (feitos >= total) { terminar(); return; }
      if (cena.childElementCount) {
        raiz.classList.add('trocando');
        await aguardar(110);
        raiz.classList.remove('trocando');
      }
      if (!vivo) return;
      atual?.limpar?.();
      pararDicas();
      cena.replaceChildren();
      cena.className = 'jogo-cena let-cena';
      opcoesEl.replaceChildren();
      opcoesEl.className = 'let-opcoes';
      opcoesEl.removeAttribute('style');
      const tipo = rng.escolher(nivel.tipos);
      const d = gerarDesafio(tipo, nivel, rng, estadoGerador);
      atual = { d, errosAqui: 0, certos: () => [], dicas: [], ajustar: null, limpar: null };
      cena.dataset.modo = d.modo;
      raiz.dataset.modo = d.modo;
      MODOS[d.modo](d);
      ajustarTudo();
      requestAnimationFrame(() => { if (vivo) ajustarTudo(); });
      guia.instrucao(d.falaCurta || d.fala);
      bloqueioAte = 0;
      delete raiz.dataset.festa;
      travado = false;
      raiz.dataset.desafio = String(++nDesafio); // roteiros medem o tempo morto entre desafios
      ctx.voz.parar();
      const desta = atual;
      Promise.resolve(guia.dizer(d.fala)).then(() => { if (vivo && atual === desta && !travado) desta.depoisDaFala?.(); });
    }

    function terminar() {
      // balões dão mais chance de toque errado: a régua é um pouco mais folgada
      const folga = nivel.tipos.includes('estourar') || nivel.tipos.includes('soletrar') ? 1 : 0;
      const estrelas = errosTotais <= 1 + folga ? 3 : errosTotais <= 3 + folga * 2 ? 2 : 1;
      depois(300, () => ctx.concluir({ estrelas, extra: { erros: errosTotais } }));
    }

    ctx.progresso(0, total);
    depois(30, proximo);

    return {
      destruir() {
        vivo = false;
        atual?.limpar?.();
        timers.forEach(clearTimeout);
        timers.clear();
        window.removeEventListener('resize', ajustarTudo);
        palco.removeEventListener('pointerdown', aoTocarPalco);
        voando.forEach((c) => c.remove());
      },
    };
  },
};
