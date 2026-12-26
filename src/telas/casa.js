// Casa: campo com arco-íris, Ivy, Amora e Leleco vivos e poucas ilhas grandes: a Amora e três caminhos
// (Aprender, Brincar, Criar). Cada caminho abre, na mesma tela, as ilhas dos seus minijogos. Aventura do dia
// em destaque, um botão "Tesouros" (Álbum, Jardim e Galeria) e um botão discreto "Pais".
// ir('casa', { grupo: 'aprender' | 'brincar' | 'criar' | 'tesouros' }) abre já dentro do caminho.
// O Leleco (src/core/leleco.js) voa em arcos pelo céu e pousa na cabeça da Amora ou em cima de uma ilha,
// sem nunca cobrir o centro de um botão; tocado, diz "Piu!", dá uma pirueta e repete a última palavra da Ivy.
//
// Layout (styles/telas.css, seção CASA):
//  - retrato e paisagem alta (tablet): topo (Aventura + Pais) · ilhas em "favo" de fileiras alternadas
//    k / k-1 (k = 3, 4 ou 5, escolhido aqui pelo espaço: o que der a maior ilha; rola se não couber) ·
//    chão com Ivy e Amora à esquerda e os atalhos numa coluna compacta à direita (na paisagem, a turma
//    fica numa coluna à esquerda e os atalhos à direita). Com 13 ilhas num celular em pé: favo 4/3/4/2,
//    chão um pouco mais baixo (classe .compacta) e rótulo comprido em duas linhas ("Quebra-/cabeça").
//  - paisagem baixa (celular deitado): 2 fileiras que rolam na horizontal se não couberem.
// O tamanho das ilhas sai de unidades de contêiner (cqw/cqh) e das variáveis --k / --linhas / --colunas
// calculadas aqui a partir da quantidade de jogos e do tamanho da área das ilhas.

import { store, hojeISO } from '../core/store.js';
// (store: nome da criança na saudação)
import { el, aoTocar, botao, camada, esperar } from '../core/ui.js';
import { criarGuia } from '../core/guia.js';
import { criarLelecoVivo } from '../core/leleco.js';
import { ir } from '../core/navegacao.js';
import { som } from '../core/som.js';
import { voz } from '../core/voz.js';
import { fx } from '../core/fx.js';
import { icone, iconeIlha } from '../core/icones.js';
import { abrirPortao } from '../core/portao.js';
import { aventuraDeHoje, bauDisponivel, abrirBau } from '../core/diario.js';
import { imagemArte, rotuloArte } from '../core/recursos.js';
import { JOGOS, GRUPOS, grupoDoJogo, carregarTodos } from '../jogos/registro.js';
import { FALAS } from '../dados/falas.js';

let jaFalouNaSessao = false;

/** ícone da ilha: o do jogo (SVG embutido, .svg ou imagem raster recortada em círculo) ou o embutido.
 *  Se o arquivo do ícone faltar (ex.: arte ainda não entregue), tenta jogo.iconeReserva antes do embutido. */
function iconeDoJogo(meta, jogo, icone = jogo?.icone) {
  const embutido = () => el('div.ilha-icone-svg', { html: iconeIlha(meta.id) });
  const ic = typeof icone === 'string' ? icone.trim() : '';
  if (!ic) return embutido();
  if (ic.startsWith('<')) return el('div.ilha-icone-svg', { html: ic });
  const img = document.createElement('img');
  img.alt = ''; img.decoding = 'async'; img.src = ic;
  const vetorial = /\.svg(\?|#|$)/i.test(ic) || ic.startsWith('data:image/svg');
  // vetor: desenho solto sobre a ilha; raster (webp/png/jpg): retrato recortado num círculo branco
  const caixa = vetorial ? (img.className = 'ilha-icone-img', img) : el('div.ilha-icone-foto', img);
  const reserva = typeof jogo?.iconeReserva === 'string' && jogo.iconeReserva !== ic ? jogo.iconeReserva : null;
  img.addEventListener('error', () => caixa.replaceWith(reserva ? iconeDoJogo(meta, jogo, reserva) : embutido()), { once: true });
  return caixa;
}

/** poucas ilhas (2×2, 2/2/1) ou quadrado cheio (3×3): fileiras iguais, sem o desencontro do favo */
const reto = (n, k) => k === 2 || n <= k || n === k * k;

/** fileiras no favo k/(k-1)/k… (k = 3: 3/2/3/2) */
function linhasFavo(n, k = 3) {
  if (reto(n, k)) return Math.max(1, Math.ceil(n / k));
  let linhas = 0;
  for (let resto = n; resto > 0; linhas++) resto -= linhas % 2 ? k - 1 : k;
  return Math.max(1, linhas);
}

// medidas do favo (as mesmas de styles/telas.css, seção CASA)
const FOLGA_ILHA = 52;        // rótulo + espaço entre fileiras
const FOLGA_COMPACTA = 44;
const RESPIRO_GRADE = 20;     // padding de cima e de baixo da grade
const CELULA_MIN = 92;        // largura mínima de uma casa do favo (ilha de 84 px + respiro)
const ILHA_MAX = 176;         // (espelha --ilha-max do CSS)
/** altura do chão no retrato (espelha --chao do CSS): fração da altura da tela */
const alturaChao = (fr) => Math.min(236, Math.max(110, Math.min(innerHeight * fr, (innerWidth - 150) / 1.06)));

const cssVar = (elemento, nome, valor) => { elemento.style.setProperty(nome, valor); return elemento; };

export default {
  async criar(params = {}) {
    const paisagem = window.matchMedia('(orientation: landscape)').matches;
    const ivy = criarGuia('ivy', { lado: paisagem ? 'cima' : 'direita' });
    const amora = criarGuia('amora', { lado: 'cima' });
    let vivo = true;

    // ilhas (aparecem já; os jogos carregados preenchem em seguida)
    const grade = el('div.casa-ilhas-grade');
    const rolagem = el('div.casa-ilhas.rola-dedo', grade);
    const carregados = await Promise.race([carregarTodos(), esperar(2500).then(() => null)]) ||
      JOGOS.map((m) => ({ ...m, jogo: null }));

    function ilhaDoJogo(item) {
      const disponivel = !!item.jogo;
      const cor = item.jogo?.cor || item.cor;
      const nome = item.jogo?.nome || item.nome;
      const ilha = el('button.ilha', { type: 'button', 'aria-label': nome, dados: { jogo: item.id }, classe: disponivel ? '' : 'em-breve' },
        cssVar(el('div.ilha-ilha'), '--cor-ilha', cor),
        el('div.ilha-nome', { classe: nome.length > 9 ? 'longo' : '' }, nome),
        disponivel ? null : el('div.ilha-selo', 'em breve'),
      );
      ilha.firstChild.append(iconeDoJogo(item, item.jogo));
      aoTocar(ilha, () => {
        if (!disponivel) {
          fx.balancar(ilha);
          voz_dizer(FALAS.emBreve);
          return;
        }
        fx.pular(ilha.firstChild);
        if (item.jogo.tipo === 'livre') ir('rodada', { jogo: item.id, nivel: '1' });
        else ir('trilha', { jogo: item.id });
      }, { som: disponivel ? 'pop' : 'cadeado' });
      return ilha;
    }
    /** ilha que não é jogo: um caminho ou um tesouro */
    function ilhaSimples({ id, nome, cor, desenho, aoTocar: fn, som: nomeSom = 'pop', dados }) {
      const ilha = el('button.ilha', { type: 'button', 'aria-label': nome, dados },
        cssVar(el('div.ilha-ilha', desenho), '--cor-ilha', cor),
        el('div.ilha-nome', { classe: nome.length > 9 ? 'longo' : '' }, nome));
      aoTocar(ilha, fn, { som: nomeSom });
      return ilha;
    }
    const desenhoDoGrupo = (g) => el('div.ilha-icone-svg', g.arte ? imagemArte(g.arte) : { html: iconeIlha(g.icone) });

    const TESOUROS = [
      { id: 'album', nome: 'Álbum', cor: '#A77BCB' },
      { id: 'jardim', nome: 'Jardim', cor: '#9CD66B' },
      { id: 'galeria', nome: 'Galeria', cor: '#8FD8E8' },
    ];
    let grupo = null; // caminho aberto (null = começo)
    let n = 0;        // ilhas na tela
    function montarIlhas() {
      let ilhas;
      if (grupo === 'tesouros') {
        ilhas = TESOUROS.map((t) => ilhaSimples({ ...t, dados: { tesouro: t.id }, desenho: el('div.ilha-icone-svg', { html: icone(t.id) }), aoTocar: () => ir(t.id) }));
      } else if (grupo) {
        ilhas = carregados.filter((j) => grupoDoJogo(j.id) === grupo).map(ilhaDoJogo);
        if (grupo === 'brincar') ilhas.unshift(ilhaSimples({ id: 'cineminha', nome: 'Cineminha', cor: '#FFC93C', dados: { tela: 'cineminha' }, desenho: el('div.ilha-icone-svg', { html: iconeIlha('cineminha') }), aoTocar: () => ir('cineminha') }),
          ilhaSimples({ id: 'historinhas', nome: 'Historinhas', cor: '#A9B8F5', dados: { tela: 'historinhas' }, desenho: el('div.ilha-icone-svg', { html: iconeIlha('historinhas') }), aoTocar: () => ir('historinhas') }));
      } else {
        ilhas = [
          ...carregados.filter((j) => grupoDoJogo(j.id) === null).map(ilhaDoJogo),
          ...GRUPOS.map((g) => ilhaSimples({ ...g, dados: { grupo: g.id }, desenho: desenhoDoGrupo(g), aoTocar: () => trocarGrupo(g.id) })),
        ];
      }
      ilhas.forEach((il, i) => il.style.setProperty('--atraso', `${Math.min(i, 8) * 25}ms`));
      grade.replaceChildren(...ilhas);
      n = ilhas.length;
      rolagem.scrollTo(0, 0);
      // destaque sutil em quem leva à próxima missão da aventura
      if (proxima) {
        const g = grupoDoJogo(proxima.jogo);
        grade.querySelector(grupo || !g ? `.ilha[data-jogo="${proxima.jogo}"]:not(.em-breve)` : `.ilha[data-grupo="${g}"]`)?.classList.add('destaque');
      }
    }
    function abrirGrupo(id) {
      grupo = id;
      tela.dataset.grupo = id || '';
      titulo.textContent = id === 'tesouros' ? 'Tesouros' : GRUPOS.find((g) => g.id === id)?.nome || '';
      montarIlhas();
      tela.style.setProperty('--colunas', String(Math.ceil(n / 2)));
      favoAtual = '';
      arranjarFavo(); ajustarRotulos(); marcarRolagem(); leleco.reacomodar();
      const fala = id ? FALAS.grupos[id] : FALAS.casaInstrucao;
      ivy.instrucao(fala);
      voz.parar();
      if (id) ivy.dizer(fala);
    }
    // toque duplo num caminho não pode abrir a ilha que apareceu embaixo do dedo: conta como tela nova
    const trocarGrupo = (id) => { tela._desde = performance.now(); abrirGrupo(id); };

    // favo: grade de 2k colunas, cada ilha ocupa 2; fileiras de k e de k-1 (deslocada) se alternam, e
    // uma última fileira incompleta fica centralizada
    function montarFavo(k) {
      for (let linha = 0, inicio = 0; inicio < n; linha++) {
        const c = Math.min(!reto(n, k) && linha % 2 ? k - 1 : k, n - inicio);
        for (let j = 0; j < c; j++) grade.children[inicio + j].style.setProperty('--col', String(k - c + 1 + 2 * j));
        inicio += c;
      }
    }

    function voz_dizer(t) { ivy.dizer(t); }

    // ---- aventura do dia ----
    const disponiveis = carregados.filter((j) => j.jogo && !j.jogo.aDois).map((j) => ({ id: j.id, jogo: j.jogo }));
    const aventura = aventuraDeHoje(disponiveis);
    const missoesEl = el('div.aventura-missoes');
    aventura.missoes.forEach((m, i) => {
      const meta = carregados.find((c) => c.id === m.jogo);
      const feita = aventura.feitas[i];
      missoesEl.append(cssVar(el('div.aventura-missao', { classe: feita ? 'feita' : '' },
        el('div.aventura-missao-icone', meta ? iconeDoJogo(meta, meta.jogo) : el('div.ilha-icone-svg', { html: iconeIlha(m.jogo) })),
        feita ? el('div.aventura-check', { html: icone('ok') }) : null,
      ), '--cor-ilha', meta?.jogo?.cor || meta?.cor || '#fff'));
    });
    const proxima = aventura.missoes[aventura.feitas.findIndex((f) => !f)];
    const bauPronto = bauDisponivel();
    const aventuraEl = el('button.aventura', { type: 'button', 'aria-label': 'Aventura do dia', classe: aventura.completa ? (bauPronto ? 'bau-pronto' : 'completa') : '' },
      el('div.aventura-bau', { html: icone(aventura.completa && !bauPronto ? 'presente' : 'bau') }),
      el('div.aventura-texto', el('div.aventura-titulo', 'Aventura do dia'), missoesEl),
    );
    aoTocar(aventuraEl, () => {
      if (!aventura.missoes.length) { ivy.dizer(FALAS.emBreve); return; }
      if (bauDisponivel()) { mostrarBau(); return; }
      const i = aventura.feitas.findIndex((f) => !f);
      if (i < 0) { ivy.dizer(FALAS.aventuraFeita); return; }
      const m = aventura.missoes[i];
      ir('rodada', { jogo: m.jogo, nivel: m.nivelId, origem: 'aventura' });
    }, { som: 'pop' });

    function mostrarBau() {
      const r = abrirBau();
      if (!r) return;
      som.tocar('abrir');
      fx.confete(window.innerWidth / 2, window.innerHeight / 2.5, { quantidade: 140 });
      const f = r.figurinha;
      const conteudo = el('div.bau-janela',
        el('h2', 'Baú da aventura!'),
        el('div.figurinha-grande.brilhante', imagemArte(f.nome)),
        el('p', `${rotuloArte(f.nome)} brilhante! E uma flor especial no jardim.`),
        el('div.linha-botoes', botao({ icone: 'jardim', texto: 'Jardim', classe: 'grama', aoTocar: () => { c.fechar(); ir('jardim'); } })),
      );
      const c = camada(conteudo, { aoFechar: () => { if (vivo) ir('casa'); } });
      ivy.comemorar(); amora.comemorar();
      ivy.dizer(FALAS.bau);
    }

    // ---- tesouros: álbum, jardim e galeria num botão só ----
    const juntosHoje = !!store.estado.juntinhos.feitas[hojeISO()];
    const atalhos = el('div.casa-atalhos', el('div.atalho', { classe: juntosHoje ? 'feito' : '' },
      botao({ icone: iconeIlha('juntinhos'), classe: 'redondo manga', rotulo: 'Juntinhos: a missão de hoje com um adulto', som: 'pop', aoTocar: () => ir('juntinhos') }),
      el('span.atalho-rotulo', 'Juntinhos')), el('div.atalho',
      botao({ icone: 'presente', classe: 'redondo lilas', rotulo: 'Tesouros', aoTocar: () => trocarGrupo('tesouros') }),
      el('span.atalho-rotulo', 'Tesouros')));

    // dentro de um caminho: voltar para o começo da casa + nome do caminho
    const titulo = el('h1.casa-titulo');
    const voltarBtn = botao({ icone: 'voltar', classe: 'redondo branco casa-voltar', rotulo: 'Voltar', aoTocar: () => trocarGrupo(null) });

    const paisBtn = botao({ icone: 'pais', texto: 'Pais', classe: 'pequeno branco casa-pais', rotulo: 'Área dos pais', aoTocar: async () => {
      const ok = await abrirPortao({ motivo: 'Área dos pais' });
      if (ok) ir('pais');
    } });

    const ceu = el('div.casa-ceu');
    const tela = el('div.casa',
      el('div.casa-fundo'),
      el('div.casa-layout',
        el('div.casa-topo', voltarBtn, titulo, aventuraEl, paisBtn),
        rolagem,
        el('div.casa-chao', el('div.casa-turma', el('div.casa-ivy', ivy.el), el('div.casa-amora', amora.el)), atalhos),
      ),
      ceu,
    );

    // ---- Leleco: pousa na cabeça da Amora ou em cima de uma ilha (nunca no centro de um botão) ----
    const relativo = (r) => { const c = ceu.getBoundingClientRect(); return { left: r.left - c.left, top: r.top - c.top, right: r.right - c.left, bottom: r.bottom - c.top, width: r.width }; };
    const leleco = criarLelecoVivo(ceu, {
      pousos: () => {
        const lista = [];
        const a = relativo(amora.el.getBoundingClientRect());
        if (a.width) lista.push({ nome: 'amora', x: a.left + a.width * 0.5, y: a.top + a.width * 0.08 });
        const vis = relativo(rolagem.getBoundingClientRect());
        grade.querySelectorAll('.ilha:not(.em-breve) .ilha-ilha').forEach((ilhaEl) => {
          const r = relativo(ilhaEl.getBoundingClientRect());
          // pousa no "topo" da ilha, um pouco para o lado (a ilha flutua: ele fica no alto dela)
          if (r.width && r.top > vis.top + 30 && r.top < vis.bottom - 20) lista.push({ nome: 'ilha:' + ilhaEl.parentElement.dataset.jogo, x: r.left + r.width * 0.72, y: r.top + 6 });
        });
        return lista;
      },
      ceu: () => {
        const W = ceu.clientWidth, H = ceu.clientHeight;
        return { x1: W * 0.12, x2: W * 0.88, y1: H * 0.1, y2: H * (paisagem ? 0.3 : 0.42) };
      },
      evitar: () => [...tela.querySelectorAll('.ilha, .aventura, .casa-pais, .atalho .botao, .casa-voltar')],
    });
    // escolhe k (ilhas por fileira do favo) pelo espaço da área das ilhas: o que der a maior ilha.
    // Paisagem baixa usa 2 fileiras com rolagem horizontal (CSS), então k não importa ali.
    const mqBaixa = window.matchMedia('(orientation: landscape) and (max-height: 559px)');
    const mqRetrato = window.matchMedia('(orientation: portrait)');
    let favoAtual = '';
    function arranjarFavo() {
      const W = rolagem.clientWidth - (mqRetrato.matches ? 20 : 0); // no retrato a área tem 10 px de respiro de cada lado
      let H = rolagem.clientHeight;
      if (!W || !H) return;
      // mede como se o chão tivesse a altura normal (senão o modo compacto mudaria a própria escolha)
      if (tela.classList.contains('compacta')) H -= alturaChao(0.23) - alturaChao(0.20);
      let melhor = null;
      if (!mqBaixa.matches) {
        for (const k of [2, 3, 4, 5]) {
          const larg = Math.min(W, k * 240) / k;
          if (k > 3 && (larg < CELULA_MIN || n <= k + 1)) continue;
          const linhas = linhasFavo(n, k);
          const tamH = (H - RESPIRO_GRADE) / linhas - FOLGA_ILHA;
          const tam = Math.min(tamH, larg - 26, ILHA_MAX);
          if (!melhor || tam > melhor.tam + 2) melhor = { k, linhas, tam, tamH };
        }
      }
      melhor ||= { k: 3, linhas: linhasFavo(n, 3), tam: 0, tamH: 999 };
      // celular em pé apertado: chão um pouco mais baixo e fileiras mais juntas para caber sem rolar
      const compacta = mqRetrato.matches && (melhor.k >= 4 || n === melhor.k ** 2) && melhor.tamH < 90;
      const chave = `${melhor.k}:${melhor.linhas}:${compacta}`;
      if (chave === favoAtual) return;
      favoAtual = chave;
      tela.classList.toggle('compacta', compacta);
      tela.style.setProperty('--k', String(melhor.k));
      tela.style.setProperty('--k2', String(melhor.k * 2));
      tela.style.setProperty('--linhas', String(melhor.linhas));
      tela.dataset.favo = `${melhor.k}`;
      montarFavo(melhor.k);
    }
    grupo = params.grupo === 'tesouros' || GRUPOS.some((g) => g.id === params.grupo) ? params.grupo : null;
    tela.dataset.grupo = grupo || '';
    titulo.textContent = grupo === 'tesouros' ? 'Tesouros' : GRUPOS.find((g) => g.id === grupo)?.nome || '';
    montarIlhas();
    tela.style.setProperty('--colunas', String(Math.ceil(n / 2)));
    montarFavo(2);
    tela.style.setProperty('--linhas', String(linhasFavo(n, 2)));

    // indício de "tem mais": degradê nas bordas enquanto houver o que rolar
    function marcarRolagem() {
      const { scrollTop: t, scrollLeft: l, scrollHeight: sh, scrollWidth: sw, clientHeight: ch, clientWidth: cw } = rolagem;
      rolagem.classList.toggle('mais-cima', t > 4);
      rolagem.classList.toggle('mais-baixo', t + ch < sh - 4);
      rolagem.classList.toggle('mais-esq', l > 4);
      rolagem.classList.toggle('mais-dir', l + cw < sw - 4);
    }
    rolagem.addEventListener('scroll', marcarRolagem, { passive: true });

    // rótulo comprido (ex.: "Quebra-cabeça") encolhe a letra até caber na largura da ilha (mín. 12 px)
    // (mede com Range: scrollWidth arredonda e deixaria passar a fração que já vira reticências)
    const faixaTexto = document.createRange();
    function cabe(r) {
      // tudo em px de leiaute (sem a escala da entrada com mola): cs.width é a largura usada, com fração
      const cs = getComputedStyle(r);
      const largura = parseFloat(cs.width), naTela = r.getBoundingClientRect().width;
      if (!largura || !naTela) return true;
      const bordas = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth);
      faixaTexto.selectNodeContents(r);
      const texto = faixaTexto.getBoundingClientRect().width * (largura / naTela);
      return texto <= largura - bordas + 0.02;
    }
    function ajustarRotulos() {
      grade.querySelectorAll('.ilha-nome').forEach((r) => {
        r.style.fontSize = '';
        r.classList.remove('duas');
        let tam = parseFloat(getComputedStyle(r).fontSize);
        while (!cabe(r) && tam > 12) {
          tam = Math.max(12, tam - 0.5);
          r.style.fontSize = `${tam}px`;
        }
        // nem com 12 px coube (casa estreita do favo de 4): quebra no hífen, em duas linhas
        if (!cabe(r) && r.textContent.includes('-')) { r.style.fontSize = ''; r.classList.add('duas'); }
      });
    }
    const ro = new ResizeObserver(() => { arranjarFavo(); ajustarRotulos(); marcarRolagem(); leleco.reacomodar(); });
    ro.observe(rolagem);
    document.fonts?.ready.then(() => { if (vivo) ajustarRotulos(); });

    return {
      el: tela,
      voltar: () => { if (grupo) trocarGrupo(null); },
      async aoMostrar() {
        marcarRolagem();
        som.musica(true);
        ivy.instrucao(grupo ? FALAS.grupos[grupo] : FALAS.casaInstrucao);
        await esperar(450);
        if (!vivo) return;
        ivy.acenar();
        leleco.iniciar({ de: { x: ceu.clientWidth + 70, y: ceu.clientHeight * 0.16 }, atrasoMs: 1600 });
        if (bauPronto) { ivy.dizer(FALAS.bau); fx.pulsar(aventuraEl); return; }
        if (!jaFalouNaSessao || params.primeira) {
          jaFalouNaSessao = true;
          const nome = store.estado.perfil.nome;
          await ivy.dizer(params.primeira ? FALAS.casaInstrucao : (nome ? `Oi, ${nome}! Vamos brincar?` : FALAS.oi));
          if (!vivo) return;
          if (!aventura.completa && aventura.missoes.length && !params.primeira) ivy.dizer(FALAS.aventuraConvite);
        }
      },
      destruir() { vivo = false; ro.disconnect(); ivy.destruir(); amora.destruir(); leleco.destruir(); },
    };
  },
};
