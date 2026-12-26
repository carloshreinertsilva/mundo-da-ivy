// Jogo de referência: Números (contar, comparar, sequência, somar, subtrair, dezenas, grupos iguais).
// Segue o contrato do PLANO §6 e as regras de ouro: errar não pune, dica no 2º erro, alvos ≥ 72 px.
// Anti-chute sem punir: um erro isolado quase não segura o próximo toque; só erros em sequência (dedo batendo
// em tudo) travam as respostas por um instante. A opção errada só é eliminada do 2º erro em diante.

import { niveisDaFaixa, nivelAvulso } from './niveis.js';
import { gerarDesafio } from './desafios.js';
import { porExtenso, FALAS, umaDe } from '../../dados/falas.js';
import { el, aoTocar } from '../../core/ui.js';
import { imagemArte, rotuloArte } from '../../core/recursos.js';

const TRAVA_ERRO = 250;       // ms sem aceitar resposta depois de um erro isolado (só evita o toque duplo)
const TRAVA_CHUTE = 1100;     // idem, quando os erros vêm em sequência
const JANELA_CHUTE = 7000;    // erros a menos disto um do outro contam como sequência
const FESTA_ACERTO = 480;     // comemoração antes do próximo desafio (um toque pula)
const FESTA_CHUTE = 1300;     // depois de erros em sequência: sem pular
const PULAR_APOS = 180;       // ms até um toque poder pular a comemoração

/** melhor grade para n quadrados de lado s numa área W×H (prefere fileiras de 5, como num "quadro de dez") */
function caber(n, W, H, { max = 150, min = 30, folga = 0.22 } = {}) {
  let melhor = { s: 0, cols: Math.max(1, n) };
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols);
    const s = Math.min(W / (cols * (1 + folga)), H / (rows * (1 + folga)));
    if (s > melhor.s) melhor = { s, cols };
  }
  if (n > 5) {
    for (const cols of [5, 10]) {
      if (cols > n) continue;
      const rows = Math.ceil(n / cols);
      const s = Math.min(W / (cols * (1 + folga)), H / (rows * (1 + folga)));
      if (s >= melhor.s * 0.78) { melhor = { s, cols }; break; }
    }
  }
  return { s: Math.max(min, Math.min(max, Math.floor(melhor.s))), cols: melhor.cols };
}

const LOCOMOTIVA = `<svg viewBox="0 0 120 100" class="num-locomotiva" aria-hidden="true">
  <rect x="58" y="14" width="18" height="22" rx="4" fill="#3B2440"/>
  <path d="M50 6 h34 l-4 10 h-26 z" fill="#FF7A6B" stroke="#3B2440" stroke-width="4" stroke-linejoin="round"/>
  <rect x="10" y="34" width="100" height="44" rx="14" fill="#F0508A" stroke="#3B2440" stroke-width="5"/>
  <rect x="22" y="12" width="34" height="34" rx="8" fill="#FFC93C" stroke="#3B2440" stroke-width="5"/>
  <rect x="29" y="19" width="20" height="16" rx="4" fill="#8FD8E8" stroke="#3B2440" stroke-width="3.5"/>
  <circle cx="32" cy="82" r="13" fill="#3D6FD9" stroke="#3B2440" stroke-width="5"/><circle cx="32" cy="82" r="4" fill="#fff"/>
  <circle cx="84" cy="82" r="13" fill="#3D6FD9" stroke="#3B2440" stroke-width="5"/><circle cx="84" cy="82" r="4" fill="#fff"/>
  <circle cx="106" cy="52" r="6" fill="#FFF3B0" stroke="#3B2440" stroke-width="3.5"/>
</svg>`;
const ALTO_FALANTE = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 24 H20 L32 13 V51 L20 40 H10 Z" fill="#fff" stroke="#3B2440" stroke-width="5" stroke-linejoin="round"/><path d="M40 22 Q47 32 40 42 M46 16 Q57 32 46 48" fill="none" stroke="#3B2440" stroke-width="5" stroke-linecap="round"/></svg>`;
const CERTINHO = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 34 L27 47 L51 19" fill="none" stroke="#3B2440" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

// comemoração temática no acerto: cada objeto faz o que combina com ele
const FESTA = {
  pato: 'nadar', peixe: 'nadar', tartaruga: 'nadar',
  carro: 'andar', bola: 'andar', coelho: 'andar',
  balao: 'subir', borboleta: 'subir', abelha: 'subir', joaninha: 'subir', passarinho: 'subir', estrela: 'subir',
};

export default {
  id: 'numeros',
  nome: 'Números',
  cor: '#FFC93C',
  tipo: 'rodada',
  estilo: new URL('./estilo.css', import.meta.url).href,

  niveis(faixa) { return niveisDaFaixa(faixa); },
  nivelAvulso,

  criar(ctx) {
    const { palco, nivel, faixa, rng, som, guia, fx } = ctx;
    const total = nivel.desafios || 5;
    const estadoGerador = { ultimos: {}, foco: { contar: ctx.fracos('numeros.contar'), achar: ctx.fracos('numeros.reconhecer') } };
    const timers = new Set();
    let feitos = 0;
    let errosTotais = 0;
    let vivo = true;
    let ajustarAtual = null;
    let numeroDesafio = 0;

    const depois = (ms, fn) => { const t = setTimeout(() => { timers.delete(t); if (vivo) fn(); }, ms); timers.add(t); return t; };
    const aguardar = (ms) => new Promise((r) => depois(ms, r));

    const raiz = el('div.jogo-layout.num-raiz', { dados: { estado: 'esperando' } });
    const cena = el('div.jogo-cena.num-cena');
    const opcoesEl = el('div.jogo-opcoes.num-opcoes');
    raiz.append(cena, opcoesEl);
    palco.append(raiz);

    const aoRedimensionar = () => ajustarAtual?.();
    window.addEventListener('resize', aoRedimensionar);

    // ---------------- estado de entrada ----------------
    let travado = true;     // durante a transição entre desafios
    let travaAte = 0;       // trava curta depois de um erro (anti-chute)
    let ultimoErro = -Infinity;
    let pularFesta = null;  // durante a comemoração: um toque na tela segue para o próximo
    const aoApertar = () => pularFesta?.();
    palco.addEventListener('pointerdown', aoApertar);
    const marcarEstado = () => {
      const livre = !travado && performance.now() >= travaAte;
      raiz.dataset.estado = livre ? 'jogando' : 'esperando';
    };
    const travar = (sim) => { travado = sim; marcarEstado(); };

    // ---------------- contagem por toque ----------------
    let contadorCena = { n: 0 };
    let interceptarToque = null; // fase "tirar": o toque num objeto o manda embora

    function contarObjeto(obj, valor, contador) {
      contador.n += valor;
      obj.classList.add('contado');
      obj.querySelector('.num-selo')?.remove();
      obj.append(el('span.num-selo', String(contador.n)));
      fx.pular(obj);
      som.nota(60 + Math.min(24, Math.round(contador.n / (valor > 1 ? 10 : 1)) * 2), 0.35);
      ctx.voz.parar();
      ctx.voz.falar(porExtenso(contador.n)); // sem await: a Ivy conta em voz alta sem segurar o jogo
    }

    function tornarContavel(obj, valor = 1, contador = null) {
      obj.dataset.valor = String(valor);
      aoTocar(obj, () => {
        if (obj.closest('.num-tapete')) return; // no comparar o toque é do tapete (a resposta)
        if (interceptarToque && interceptarToque(obj)) return;
        if (obj.classList.contains('fantasma')) return;
        if (obj.classList.contains('contado')) { fx.pular(obj); return; } // já contado: só pula
        contarObjeto(obj, valor, contador || contadorCena);
      }, { som: null, imediato: true, intervalo: 120 });
      return obj;
    }

    function objeto(o, i, n = 5, contador = null) {
      const b = el('button.num-obj', { type: 'button', 'aria-label': o.um, dados: { obj: o.nome } }, imagemArte(o.nome));
      b.style.setProperty('--giro', `${rng.int(-10, 10)}deg`);
      // entrada rápida mesmo com muitos objetos (menos de 0,5 s para todos chegarem)
      b.style.animationDelay = `${Math.round(i * Math.min(30, 180 / Math.max(1, n)))}ms`;
      return tornarContavel(b, 1, contador);
    }

    function grupo(o, n, contador = null, inicio = 0, totalN = n) {
      const g = el('div.num-grupo');
      for (let i = 0; i < n; i++) g.append(objeto(o, inicio + i, totalN, contador));
      return g;
    }

    /** caixinha de dez (quadro de dez 5×2): n objetos + vagas vazias */
    function caixinha(o, n, inicio, totalN) {
      const c = el('div.num-grupo.num-caixa');
      for (let i = 0; i < 10; i++) c.append(i < n ? objeto(o, inicio + i, totalN) : el('span.num-vaga'));
      return c;
    }

    function ajustarGrupo(g, n, W, H, opts) {
      const { s, cols } = caber(n, W, H, opts);
      g.style.setProperty('--s', `${s}px`);
      g.style.gridTemplateColumns = `repeat(${cols}, var(--s))`;
      return s;
    }

    const medir = () => {
      const r = cena.getBoundingClientRect();
      return { W: Math.max(120, r.width - 24), H: Math.max(100, r.height - 24) };
    };

    // ---------------- cenas ----------------
    const CENAS = {
      grupo(d) {
        const g = grupo(d.cena.obj, d.cena.n);
        cena.append(g);
        ajustarAtual = () => { const { W, H } = medir(); ajustarGrupo(g, d.cena.n, W, H); };
      },

      achar(d) {
        // um bicho segurando uma plaquinha com "?" (vira o número no acerto); tocar no bicho repete a pergunta
        const baloes = el('div.num-baloes', ['balao', 'balao', 'balao'].map((b, i) => {
          const x = el('span.num-balao-deco', imagemArte(b));
          x.style.setProperty('--i', String(i));
          return x;
        }));
        const placa = el('div.num-placa', el('span.num-placa-valor', '?'));
        const bicho = el('button.num-bicho', { type: 'button', 'aria-label': 'Ouvir de novo' },
          imagemArte(d.cena.bicho), el('span.num-bicho-som', { html: ALTO_FALANTE }));
        aoTocar(bicho, () => { fx.pular(bicho); guia.repetir(); });
        const palquinho = el('div.num-achar', baloes, placa, bicho);
        cena.append(palquinho);
        ajustarAtual = () => {
          const { W, H } = medir();
          palquinho.style.setProperty('--tam', `${Math.max(120, Math.min(W * 0.62, H * 0.56, 260))}px`);
        };
      },

      ouvir(d) { CENAS.achar({ ...d, cena: { ...d.cena, bicho: 'coelho' } }); },

      comparar(d) {
        const { obj, a, b } = d.cena;
        const tapetes = [['esq', a], ['dir', b]].map(([lado, n]) => {
          // o tapete INTEIRO é a resposta: tocar num bicho dele também escolhe o tapete (o dedo vai direto
          // nos bichos — se eles só contassem, o toque "não ia" e só o fundo/certinho respondia)
          const g = grupo(obj, n);
          const escolher = el('span.num-escolher', { html: CERTINHO, 'aria-hidden': 'true' });
          const t = el('div.num-tapete.opcao', { role: 'button', tabindex: '0', dados: { valor: lado }, 'aria-label': lado === 'esq' ? 'primeiro grupo' : 'segundo grupo' },
            g, escolher);
          t.classList.add(lado === 'esq' ? 'tapete-a' : 'tapete-b');
          registrarOpcao(t, lado, d);
          return t;
        });
        const par = el('div.num-par', tapetes);
        cena.append(par);
        ajustarAtual = () => {
          const { W, H } = medir();
          const lado = W > H * 1.1;
          par.classList.toggle('lado-a-lado', lado);
          const w = lado ? W / 2 - 30 : W - 30, h = (lado ? H - 30 : H / 2 - 30) - 40;
          tapetes.forEach((t, i) => ajustarGrupo(t.firstChild, i ? b : a, w, h, { max: 96 }));
        };
      },

      padrao(d) {
        const fila = el('div.num-fila');
        const itens = d.cena.itens.map((nome, i) => {
          const x = el('div.num-fila-item', { classe: nome ? '' : 'vazio' }, nome ? imagemArte(nome) : '?');
          x.style.animationDelay = `${i * 45}ms`;
          fila.append(x);
          return x;
        });
        cena.append(fila);
        ajustarAtual = () => {
          const { W, H } = medir();
          // numa fileira só, se couber grande; senão quebra em fileiras (o olho segue da esquerda para a direita)
          let melhor = { s: 0, cols: itens.length };
          for (let cols = itens.length; cols >= 3; cols--) {
            if (itens.length % cols && itens.length % cols < cols / 2) continue; // nada de fileira com uma figura só
            const s = Math.min(W / (cols * 1.18), H / (Math.ceil(itens.length / cols) * 1.22), 120);
            if (s > melhor.s * 1.12) melhor = { s, cols };
          }
          fila.style.setProperty('--s', `${Math.floor(melhor.s)}px`);
          fila.style.gridTemplateColumns = `repeat(${melhor.cols}, var(--s))`;
        };
        // a Ivy lê a fila em voz alta, uma figura por vez; uma resposta interrompe
        const meu = atual;
        meu.depoisDaFala = async () => {
          for (let i = 0; i < itens.length; i++) {
            const nome = d.cena.itens[i];
            if (!nome) break;
            if (!vivo || atual !== meu || travado || meu.errosAqui) return;
            fx.pular(itens[i]);
            const r = rotuloArte(nome);
            await ctx.voz.falar(`${r.charAt(0).toUpperCase()}${r.slice(1)}!`);
          }
        };
      },

      trem(d) {
        const trem = el('div.num-trem');
        trem.append(el('div.num-loco', { html: LOCOMOTIVA }));
        d.cena.numeros.forEach((n, i) => {
          const v = el('div.num-vagao', { classe: n === null ? 'vazio' : '' }, el('span', n === null ? '?' : String(n)));
          v.style.animationDelay = `${i * 40}ms`;
          trem.append(v);
        });
        cena.append(el('div.num-trilho', trem));
        ajustarAtual = () => {
          const { W, H } = medir();
          const n = d.cena.numeros.length + 1.3;
          const s = Math.max(56, Math.min(130, W / (n * 1.12), H * 0.7));
          trem.style.setProperty('--vagao', `${s}px`);
        };
      },

      somar(d) {
        const { obj, a, b, caixinhas } = d.cena;
        const ga = caixinhas ? caixinha(obj, a, 0, a + b) : grupo(obj, a, null, 0, a + b);
        const gb = caixinhas ? caixinha(obj, b, a, a + b) : grupo(obj, b, null, a, a + b);
        const mais = el('div.num-sinal', '+');
        const linha = el('div.num-soma', ga, mais, gb);
        cena.append(linha);
        if (faixa > 0) cena.append(el('div.jogo-pergunta', d.texto));
        ajustarAtual = () => {
          const { W, H } = medir();
          const lado = W > H * 0.9;
          linha.classList.toggle('lado-a-lado', lado);
          const hTexto = faixa > 0 ? 60 : 0;
          const w = lado ? (W - 70) / 2 : W, h = lado ? H - hTexto : (H - hTexto - 60) / 2;
          if (caixinhas) {
            const s = Math.max(22, Math.floor(Math.min(110, w / (5 * 1.2), h / (2 * 1.3))));
            [ga, gb].forEach((g) => { g.style.setProperty('--s', `${s}px`); g.style.gridTemplateColumns = 'repeat(5, var(--s))'; });
            return;
          }
          // o mesmo tamanho de objeto nos dois grupos (1 + 8 não pode ter um "1" gigante)
          const fa = caber(a, w, h, { max: 130 }), fb = caber(b, w, h, { max: 130 });
          const s = Math.min(fa.s, fb.s);
          [[ga, fa.cols], [gb, fb.cols]].forEach(([g, cols]) => {
            g.style.setProperty('--s', `${s}px`);
            g.style.gridTemplateColumns = `repeat(${cols}, var(--s))`;
          });
        };
      },

      subtrair(d) {
        // a criança tira: os que vão embora brilham; cada toque num deles o manda embora
        const { obj, a, b } = d.cena;
        const g = grupo(obj, a);
        const objs = [...g.querySelectorAll('.num-obj')];
        const saem = objs.slice(-b);
        saem.forEach((o) => { o.classList.add('num-tirar'); if (ctx.debug) o.dataset.tirar = 'sim'; });
        cena.append(g);
        if (faixa > 0) cena.append(el('div.jogo-pergunta.oculto', d.texto));
        let faltam = b;
        opcoesEl.classList.add('esperando');
        interceptarToque = (o) => {
          if (faltam <= 0) return false;
          if (!o.classList.contains('num-tirar') || o.classList.contains('foi')) {
            if (!o.classList.contains('fantasma')) saem.filter((x) => !x.classList.contains('foi')).forEach((x) => fx.balancar(x));
            return true;
          }
          o.classList.add('foi');
          mandarEmbora(o);
          faltam--;
          if (faltam === 0) {
            interceptarToque = null;
            depois(150, () => {
              if (atual?.d !== d) return;
              cena.querySelector('.jogo-pergunta')?.classList.remove('oculto');
              opcoesEl.classList.remove('esperando');
              guia.instrucao(d.falaPergunta);
              guia.dizer(d.falaPergunta);
            });
          }
          return true;
        };
        ajustarAtual = () => {
          const { W, H } = medir();
          // os que precisam ser tocados têm de ser alvos grandes
          ajustarGrupo(g, a, W, H - (faixa > 0 ? 60 : 0), { min: 72, folga: 0.14 });
        };
      },

      conta(d) {
        const { a, b, op } = d.cena;
        const c = el('div.num-conta',
          el('span.num-conta-a', String(a)), el('span.num-conta-op', op), el('span.num-conta-b', String(b)),
          el('span.num-conta-igual', '='), el('span.num-conta-r.vazio', '?'));
        cena.append(c);
        ajustarAtual = () => {
          const { W, H } = medir();
          c.style.setProperty('--fonte', `${Math.max(44, Math.min(120, W / 6.2, H / 1.6))}px`);
        };
      },

      dezenas(d) {
        const { d: dz, u } = d.cena;
        const barras = el('div.num-barras');
        for (let i = 0; i < dz; i++) {
          const barra = el('button.num-obj.num-barra', { type: 'button', 'aria-label': 'dez' });
          for (let k = 0; k < 10; k++) barra.append(el('span.num-cubinho'));
          barra.style.animationDelay = `${i * 20}ms`;
          barras.append(tornarContavel(barra, 10));
        }
        const cubos = el('div.num-cubos');
        for (let i = 0; i < u; i++) {
          const c = el('button.num-obj.num-cubo', { type: 'button', 'aria-label': 'um' });
          c.style.animationDelay = `${(dz + i) * 15}ms`;
          cubos.append(tornarContavel(c, 1));
        }
        const bloco = el('div.num-dezenas',
          el('div.num-coluna', barras, el('div.num-legenda', 'dezenas')),
          el('div.num-coluna', cubos, el('div.num-legenda', 'unidades')));
        cena.append(bloco);
        ajustarAtual = () => {
          const { W, H } = medir();
          const cub = Math.max(14, Math.min(34, (H - 50) / 10.6, W / ((dz + Math.ceil(u / 5) + 2) * 1.9)));
          bloco.style.setProperty('--cub', `${cub}px`);
        };
      },

      grupos(d) {
        const { obj, g, m } = d.cena;
        const pratos = el('div.num-pratos');
        let i = 0;
        for (let k = 0; k < g; k++) {
          const p = el('div.num-prato');
          const inner = el('div.num-grupo');
          for (let j = 0; j < m; j++) inner.append(objeto(obj, i++, g * m));
          p.append(inner);
          p.style.animationDelay = `${k * 35}ms`;
          pratos.append(p);
        }
        cena.append(pratos);
        cena.append(el('div.jogo-pergunta', d.texto));
        ajustarAtual = () => {
          const { W, H } = medir();
          const { s, cols } = caber(g, W, H - 60, { max: 220, min: 90, folga: 0.12 });
          pratos.style.setProperty('--prato', `${s}px`);
          pratos.style.gridTemplateColumns = `repeat(${cols}, var(--prato))`;
          const porLinha = Math.ceil(Math.sqrt(m));
          pratos.querySelectorAll('.num-grupo').forEach((x) => {
            x.style.setProperty('--s', `${Math.floor((s * 0.7) / porLinha)}px`);
            x.style.gridTemplateColumns = `repeat(${porLinha}, var(--s))`;
          });
        };
      },
    };

    function mandarEmbora(o) {
      som.tocar('sair');
      const fantasma = o.cloneNode(true);
      fantasma.classList.add('fantasma');
      fantasma.classList.remove('num-tirar', 'apertado', 'fx-pular', 'fx-balancar');
      fantasma.style.animation = 'none';
      o.replaceWith(fantasma);
      const r = fantasma.getBoundingClientRect();
      o.classList.remove('num-tirar', 'apertado', 'fx-pular', 'fx-balancar');
      o.style.animationDelay = '0ms'; // sai na hora (o atraso da entrada não vale aqui)
      o.classList.add('indo-embora');
      o.style.left = `${r.left}px`; o.style.top = `${r.top}px`;
      o.style.width = `${r.width}px`; o.style.height = `${r.height}px`;
      document.body.append(o);
      depois(1100, () => o.remove());
    }

    // ---------------- opções e respostas ----------------
    let atual = null; // { d, errosAqui, certoEl, pararDica, mostrouContagem }

    function registrarOpcao(b, valor, d) {
      b.dataset.valor = String(valor);
      if (ctx.debug && String(valor) === String(d.resposta)) b.dataset.certa = 'sim';
      aoTocar(b, () => responder(b, valor), { som: null, imediato: true });
      if (String(valor) === String(d.resposta)) atual.certoEl = b;
    }

    function botaoNumero(n, d) {
      if (typeof n === 'string') { // padrões: a resposta é uma figura
        const f = el('button.opcao.num-opcao-figura', { type: 'button', 'aria-label': rotuloArte(n) }, imagemArte(n));
        registrarOpcao(f, n, d);
        return f;
      }
      const b = el('button.opcao.opcao-numero', { type: 'button', 'aria-label': String(n) }, el('span.opcao-valor', String(n)));
      if (faixa === 0 && n <= 10) {
        const pts = el('span.opcao-pontos');
        for (let i = 0; i < n; i++) pts.append(el('i'));
        b.append(pts);
      }
      registrarOpcao(b, n, d);
      return b;
    }

    /** para os pais e a revisão: saiu na primeira tentativa? (aprendizado.js) */
    function anotar({ d, errosAqui, troca }) {
      const hab = { contar: 'contar', achar: 'reconhecer', comparar: 'comparar', sequencia: 'ordem', pular: 'ordem', somar: 'somar', soma: 'somar', somadez: 'somar', subtrair: 'subtrair', sub: 'subtrair', dezenas: 'dezenas', grupos: 'grupos', padrao: 'padrao' }[d.tipo];
      const comItem = hab === 'contar' || hab === 'reconhecer';
      ctx.anotar({ hab: `numeros.${hab}`, item: comItem ? d.resposta : null, certo: !errosAqui, troca: hab === 'reconhecer' ? troca : null });
    }

    async function responder(b, valor) {
      if (travado || !atual || b.classList.contains('errada')) return;
      if (performance.now() < travaAte) return; // ainda balançando do erro anterior
      if (opcoesEl.classList.contains('esperando') && opcoesEl.contains(b)) return;
      const d = atual.d;
      if (String(valor) === String(d.resposta)) {
        travar(true);
        atual.pararDica?.();
        atual.pararDica = null;
        b.classList.add('certa');
        som.tocar('certo');
        fx.estrelas(b, { quantidade: 6 });
        guia.comemorar();
        preencherResposta(d);
        festejar(d);
        feitos++;
        anotar(atual);
        ctx.progresso(feitos, total);
        ctx.voz.parar();
        const ext = typeof d.resposta === 'string' ? rotuloArte(d.resposta) : porExtenso(d.resposta);
        const frase = d.opcoes ? `${umaDe(FALAS.acertos, rng)} ${ext.charAt(0).toUpperCase()}${ext.slice(1)}!` : umaDe(FALAS.acertos, rng);
        guia.dizer(frase);
        // com a voz ligada, a pergunta nova só vem quando a Ivy termina ("Muito bem! Cinco!"); sem voz, um toque pula
        const comVoz = ctx.voz.ligada;
        const chutando = performance.now() - ultimoErro < JANELA_CHUTE && errosTotais > 1; // erro recente, e não foi o primeiro
        const t0 = performance.now();
        await new Promise((ok) => {
          if (!chutando && !comVoz) pularFesta = () => { if (performance.now() - t0 >= PULAR_APOS) ok(); };
          aguardar(chutando ? FESTA_CHUTE : FESTA_ACERTO).then(ok);
        });
        pularFesta = null;
        await ctx.voz.terminar();
        if (!vivo) return;
        proximo();
      } else {
        atual.errosAqui++;
        atual.troca ??= valor;
        errosTotais++;
        fx.balancar(b);
        som.tocar('erro');
        ctx.voz.parar();
        const agora = performance.now();
        const trava = agora - ultimoErro < JANELA_CHUTE ? TRAVA_CHUTE : TRAVA_ERRO;
        ultimoErro = agora;
        travaAte = agora + trava;
        marcarEstado();
        depois(trava + 10, marcarEstado);
        if (atual.errosAqui >= 2) {
          b.classList.add('errada'); // só agora sai do jogo (no 1º erro continua valendo)
          if (!atual.pararDica && atual.certoEl) atual.pararDica = fx.pulsar(atual.certoEl);
          guia.dizer(FALAS.dica);
          mostrarContagemCerta(d);
        } else {
          guia.dizer(umaDe(FALAS.quase, rng));
        }
      }
    }

    /** no erro repetido, a Ivy conta junto: cada objeto pula com o número, um depois do outro */
    function mostrarContagemCerta(d) {
      if (atual.mostrouContagem || !['grupo', 'somar', 'grupos'].includes(d.cena.modo)) return;
      atual.mostrouContagem = true;
      const objs = [...cena.querySelectorAll('.num-obj:not(.fantasma)')];
      objs.forEach((o) => { o.classList.remove('contado'); o.querySelector('.num-selo')?.remove(); });
      const cont = { n: 0 };
      contadorCena = cont;
      // a dica termina, depois cada número inteiro; acertou no meio: a contagem para e o elogio não é cortado
      (async () => {
        await aguardar(500);
        for (const o of objs) {
          await ctx.voz.terminar();
          if (!vivo || travado || atual?.d !== d || contadorCena !== cont) return;
          if (o.classList.contains('contado')) continue;
          contarObjeto(o, 1, cont);
          await aguardar(420);
        }
      })();
    }

    /** acerto temático: patinhos nadam, carrinhos saem andando, balões sobem; os outros pulam em onda */
    function festejar(d) {
      if (!['grupo', 'somar', 'grupos', 'subtrair'].includes(d.cena.modo)) {
        if (d.cena.modo === 'achar') fx.pular(cena.querySelector('.num-bicho'));
        return;
      }
      const jeito = FESTA[d.cena.obj?.nome] || 'pular';
      cena.querySelectorAll('.num-obj:not(.fantasma)').forEach((o, i) => {
        o.style.animationDelay = `${i * 55}ms`; // troca o atraso da entrada pela onda da festa
        o.classList.add(`festa-${jeito}`);
      });
    }

    function preencherResposta(d) {
      const falta = cena.querySelector('.num-fila-item.vazio');
      if (falta) { falta.classList.remove('vazio'); falta.classList.add('preenchido'); falta.replaceChildren(imagemArte(d.resposta)); }
      const vazio = cena.querySelector('.num-vagao.vazio, .num-conta-r.vazio');
      if (vazio) {
        vazio.classList.remove('vazio');
        vazio.classList.add('preenchido');
        (vazio.querySelector('span') || vazio).textContent = String(d.resposta);
      }
      const placa = cena.querySelector('.num-placa');
      if (placa) { placa.classList.add('preenchida'); placa.firstChild.textContent = String(d.resposta); }
      const p = cena.querySelector('.jogo-pergunta');
      if (p) { p.classList.add('respondida'); p.classList.remove('oculto'); p.textContent = p.textContent.replace('?', String(d.resposta)); }
    }

    // ---------------- ciclo dos desafios ----------------
    async function proximo() {
      if (feitos >= total) { terminar(); return; }
      travar(true);
      // sai a cena antiga
      if (cena.childElementCount) {
        raiz.classList.add('trocando');
        await aguardar(70);
        raiz.classList.remove('trocando');
      }
      if (!vivo) return;
      cena.innerHTML = '';
      opcoesEl.innerHTML = '';
      opcoesEl.classList.remove('esperando');
      contadorCena = { n: 0 };
      interceptarToque = null;
      travaAte = 0;
      const tipo = rng.escolher(nivel.tipos);
      const d = gerarDesafio(tipo, nivel, rng, estadoGerador);
      atual = { d, errosAqui: 0, certoEl: null, pararDica: null, mostrouContagem: false };
      numeroDesafio++;
      raiz.dataset.desafio = String(numeroDesafio);
      raiz.dataset.modo = d.cena.modo;
      cena.dataset.modo = d.cena.modo;
      (CENAS[d.cena.modo] || CENAS.grupo)(d);
      if (d.opcoes) {
        opcoesEl.classList.remove('oculto');
        opcoesEl.dataset.n = String(d.opcoes.length);
        d.opcoes.forEach((n, i) => {
          const b = botaoNumero(n, d);
          opcoesEl.append(b);
          fx.entrar(b, i * 50);
        });
      } else {
        opcoesEl.classList.add('oculto');
      }
      // a fase de tirar (subtrair) liga "esperando" nas opções dentro da cena: refaz depois de montá-las
      if (d.cena.modo === 'subtrair') opcoesEl.classList.add('esperando');
      ajustarAtual?.();
      requestAnimationFrame(() => ajustarAtual?.());
      ctx.voz.parar(); // o elogio já terminou (ver responder): aqui só limpa sobras
      guia.instrucao(d.fala);
      const desta = atual;
      Promise.resolve(guia.dizer(d.fala)).then(() => { if (vivo && atual === desta && !travado) desta.depoisDaFala?.(); });
      travar(false);
    }

    function terminar() {
      const estrelas = errosTotais <= 1 ? 3 : errosTotais <= 3 ? 2 : 1;
      depois(120, () => ctx.concluir({ estrelas, extra: { erros: errosTotais } }));
    }

    ctx.progresso(0, total);
    depois(30, proximo);

    return {
      destruir() {
        vivo = false;
        timers.forEach(clearTimeout);
        timers.clear();
        atual?.pararDica?.();
        window.removeEventListener('resize', aoRedimensionar);
        palco.removeEventListener('pointerdown', aoApertar);
        document.querySelectorAll('.num-obj.indo-embora').forEach((x) => x.remove());
      },
    };
  },
};
