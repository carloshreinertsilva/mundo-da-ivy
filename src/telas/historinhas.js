// Historinhas: um livrinho com cenas, contado pela Ivy (dados/historinhas.js).
// Dois jeitos de ouvir: "Ouvir" (a criança vira a página) e "Dormir" (as páginas viram sozinhas, a tela fica
// escurinha e no fim o livro se despede). Termina com uma pergunta para conversar: sem resposta certa nem estrela.
// Com mais de uma historinha, abre numa estante.  data-estado: 'estante' | 'capa' | 'lendo' | 'fim' | 'dormiu'.  ir('historinhas', { dormir: true }) já começa no modo de dormir.

import { el, aoTocar, botao, esperar } from '../core/ui.js';
import { ir } from '../core/navegacao.js';
import { som } from '../core/som.js';
import { voz } from '../core/voz.js';
import { store, hojeISO } from '../core/store.js';
import { fx } from '../core/fx.js';
import { HISTORINHAS, FALAS_HISTORINHAS as FALAS } from '../dados/historinhas.js';
import { TEMPOS } from '../dados/historinhas-tempos.js';
import { icone, iconeIlha } from '../core/icones.js';
import { liberado, pedirAdulto } from '../core/clube.js';

const MOTIVO_MUSICA = 'historinhas';
const RESPIRO = { ouvir: 0, dormir: 1500 }; // silêncio entre uma página e outra, no modo de dormir
const PAUSA_PERGUNTA = 7000;                // tempo para conversar antes da despedida

/** as cenas: fundo claro e escuro sobrepostos e atores que deslizam entre as páginas */
function criarPalco(h) {
  const temEscuro = h.paginas.some((p) => p.luz === 'escura');
  const camadaDe = (sufixo) => el('img.hist-fundo-img', { classe: sufixo ? 'escuro' : 'claro', src: `${h.fundo}${sufixo}.webp`, alt: '', draggable: 'false' });
  const elenco = el('div.hist-elenco');
  const mundo = el('div.hist-mundo', camadaDe(''), temEscuro ? camadaDe('-escuro') : null, elenco);
  const palco = el('div.hist-palco', mundo);
  const vivos = new Map();
  let relogios = [];

  function mostrar({ luz, foco, atores }) {
    if (luz) mundo.dataset.luz = luz;
    if (foco) mundo.style.setProperty('--foco', foco / 100);
    if (!atores) return;
    for (const [nome, a] of Object.entries(atores)) {
      let e = vivos.get(nome);
      if (!e) {
        e = el('div.hist-ator', { classe: `${a.sombra ? 'sombra ' : ''}nasce`, dados: { ator: nome } }, el('img', { alt: '', draggable: 'false' }));
        vivos.set(nome, e); a.fixo ? mundo.insertBefore(e, elenco) : elenco.append(e); // fixo: faz parte do cenário
        e.offsetWidth; e.classList.remove('nasce');
      }
      const img = e.firstChild;
      if (img.getAttribute('src') !== a.img) img.src = a.img;
      e.style.left = `${a.x}%`; e.style.bottom = `${a.y ?? 6}%`; e.style.height = `${a.h}%`;
      e.style.zIndex = a.z ?? 1; e.style.rotate = `${a.giro || 0}deg`; e.style.scale = a.vira ? '-1 1' : '';
      e.dataset.anima = a.anima || '';
    }
    for (const [nome, e] of [...vivos]) if (!atores[nome]) { vivos.delete(nome); e.classList.add('nasce'); setTimeout(() => e.remove(), 500); }
  }
  const parar = () => { relogios.forEach(clearTimeout); relogios = []; };
  return {
    el: palco, mostrar, parar,
    /** o que muda no meio da página, contado do começo da fala */
    seguir(depois = [], tempos = []) { parar(); relogios = depois.map((m, i) => setTimeout(() => mostrar(m), tempos[i] ?? 3000 * (i + 1))); },
  };
}

const aberta = (h) => liberado('historinha', HISTORINHAS.indexOf(h));

export default {
  criar({ historia, dormir = false } = {}) {
    // na hora de dormir, uma por noite, começando pelas que ouviu menos (sem Clube, só entre as grátis)
    const menosOuvida = () => HISTORINHAS.filter(aberta).reduce((a, x) => ((store.estado.historinhas.lidas[x.id] || 0) < (store.estado.historinhas.lidas[a.id] || 0) ? x : a));
    const h = HISTORINHAS.find((x) => x.id === historia && aberta(x)) || (dormir ? menosOuvida() : HISTORINHAS.length === 1 ? HISTORINHAS[0] : null);
    return h ? criarLivro(h, dormir) : criarEstante();
  },
};

function criarEstante() {
  let vivo = true;
  const sair = () => ir('casa', { grupo: 'brincar' });
  const tela = el('div.historinhas', { dados: { estado: 'estante' } },
    el('div.barra-tela', botao({ icone: 'voltar', classe: 'redondo branco', rotulo: 'Voltar', aoTocar: sair }), el('h1.titulo-tela', 'Historinhas')),
    el('div.cine-estante.rolavel', ...HISTORINHAS.map((h) => {
      const livre = aberta(h);
      const c = el('div.cine-cartao', { role: 'button', tabindex: '0', 'aria-label': livre ? h.nome : `${h.nome} (Clube)`, dados: { historia: h.id, clube: livre ? '' : 'sim' } },
        el('div.cine-cartao-capa', el('img', { src: `assets/historias/capa-${h.id}.webp`, alt: '', draggable: 'false' }),
          !livre ? el('div.cine-cartao-visto.hist-cadeado', { html: icone('cadeado') }) : store.estado.historinhas.lidas[h.id] ? el('div.cine-cartao-visto', { html: iconeIlha('historinhas') }) : null),
        el('div.cine-cartao-nome', h.nome));
      const item = { nome: 'historinhas', params: { historia: h.id } };
      aoTocar(c, () => (livre ? ir(item.nome, item.params) : pedirAdulto(null, { item, onde: { nome: 'historinhas', params: {} } })), { som: livre ? 'pop' : null });
      return c;
    })));
  return {
    el: tela, voltar: sair,
    async aoMostrar() { som.suspenderMusica(MOTIVO_MUSICA); await esperar(400); if (vivo) voz.falar(FALAS.qual, { quem: 'ivy' }); },
    destruir() { vivo = false; voz.parar(); som.retomarMusica(MOTIVO_MUSICA); },
  };
}

function criarLivro(h, dormir) {
    const paginas = [...h.paginas, h.pergunta];
    const palco = criarPalco(h);
    let vivo = true, modo = 'ouvir', atual = -1, vez = 0, trava = null, semPulsar = null;

    const texto = el('p.hist-texto', { 'aria-live': 'polite' });
    const pontos = el('div.hist-pontos', { 'aria-hidden': 'true' }, ...paginas.map(() => el('i')));
    const antes = botao({ icone: 'voltar', classe: 'redondo branco hist-antes', rotulo: 'Página de antes', som: 'pop', aoTocar: () => pagina(atual - 1) });
    const depois = botao({ icone: 'proximo', classe: 'redondo grama hist-depois', rotulo: 'Virar a página', som: 'pop', aoTocar: () => pagina(atual + 1) });
    const denovo = botao({ icone: 'denovo', classe: 'redondo ceu hist-denovo', rotulo: 'Ouvir a página de novo', som: 'pop', aoTocar: () => pagina(atual) });
    const jeitos = el('div.hist-jeitos', el('span.hist-nome', h.nome),
      botao({ icone: 'som', texto: 'Ouvir', classe: 'grande grama hist-ouvir', som: 'pop', aoTocar: () => comecar('ouvir') }),
      botao({ icone: 'lua', texto: 'Dormir', classe: 'grande lilas hist-dormir', som: 'pop', aoTocar: () => comecar('dormir') }));
    const fim = el('div.hist-fim',
      botao({ icone: 'denovo', texto: 'De novo', classe: 'grande ceu', som: 'pop', aoTocar: () => comecar('ouvir') }),
      botao({ icone: 'ok', texto: 'Pronto', classe: 'grande grama hist-pronto', som: 'pop', aoTocar: () => sair() }));
    const noite = el('div.hist-noite', el('div.hist-noite-lua'), botao({ icone: 'voltar', classe: 'redondo hist-acordar', rotulo: 'Voltar', som: null, aoTocar: () => sair() }));
    const sair = () => (HISTORINHAS.length > 1 && !dormir ? ir('historinhas') : ir('casa', { grupo: 'brincar' }));
    const tela = el('div.historinhas', { dados: { estado: 'capa', modo, historia: h.id } },
      el('div.barra-tela', botao({ icone: 'voltar', classe: 'redondo branco', rotulo: 'Voltar', aoTocar: sair }), el('h1.titulo-tela', h.nome)),
      el('div.hist-livro', palco.el),
      el('div.hist-pe', antes, el('div.hist-fala', texto, pontos), denovo, depois, jeitos, fim),
      noite);
    const estado = (e) => { tela.dataset.estado = e; };

    // tela acesa enquanto o livro se lê sozinho: no app, pelo aparelho; no navegador, só em endereço seguro (https)
    async function acesa(sim) {
      const nativo = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins?.KeepAwake : null;
      try {
        if (sim && !trava) {
          trava = nativo ? { release: () => nativo.allowSleep() } : await navigator.wakeLock?.request('screen');
          if (nativo) await nativo.keepAwake();
          if (!vivo || modo !== 'dormir') acesa(false);
        } else if (!sim && trava) { const t = trava; trava = null; await t.release(); }
      } catch { trava = null; }
    }

    function comecar(novo) {
      modo = novo; tela.dataset.modo = novo;
      acesa(novo === 'dormir');
      pagina(0);
    }

    async function pagina(n) {
      if (n < 0 || n >= paginas.length) return;
      const minha = ++vez;
      const p = paginas[n], quem = p.quem || 'ivy';
      atual = n;
      voz.parar(); palco.parar(); semPulsar?.(); semPulsar = null;
      estado('lendo');
      palco.mostrar(p);
      texto.textContent = p.fala; tela.dataset.quem = quem;
      [...pontos.children].forEach((x, i) => x.classList.toggle('cheio', i <= n));
      antes.style.visibility = n ? 'visible' : 'hidden';
      depois.style.visibility = n < paginas.length - 1 ? 'visible' : 'hidden';
      if (paginas[n + 1]) voz.adiantar([paginas[n + 1].fala], { quem: paginas[n + 1].quem || 'ivy' });
      const vale = () => vivo && minha === vez;
      await esperar(350); // a cena chega antes da voz
      if (!vale()) return;
      const largar = voz.ouvir((ev) => { if (ev.tipo === 'inicio' && vale()) palco.seguir(p.depois, TEMPOS[h.id]?.[n]); });
      // sem voz, o adulto lê: a página dura o tempo de uma leitura em voz alta
      await Promise.all([voz.falar(p.fala, { quem }), voz.ligada ? null : esperar(p.fala.length * 60)]);
      largar();
      if (!vale()) return;
      const ultima = n === paginas.length - 1;
      if (modo === 'dormir') {
        await esperar(ultima ? PAUSA_PERGUNTA : RESPIRO.dormir);
        if (!vale()) return;
        if (!ultima) { pagina(n + 1); return; }
        marcarLida();
        await voz.falar(FALAS.fim, { quem: 'ivy' });
        if (vale()) { estado('dormiu'); acesa(false); }
      } else if (ultima) { marcarLida(); estado('fim'); } else semPulsar = fx.pulsar(depois);
    }
    function marcarLida() {
      store.mudar((e) => { e.historinhas.lidas[h.id] = (e.historinhas.lidas[h.id] || 0) + 1; e.historinhas.dias[hojeISO()] = h.id; }, 'historinhas');
    }

    aoTocar(palco.el, () => { if (tela.dataset.estado === 'lendo' && modo === 'ouvir') fx.pular(palco.el.querySelector('[data-ator="ivy"] img') || palco.el.querySelector('.hist-ator img')); }, { som: null });
    // ligação ou outra aba: para e recomeça a página na volta
    const aoEsconder = () => {
      if (tela.dataset.estado !== 'lendo') return;
      if (document.hidden) { vez++; voz.parar(); palco.parar(); } else { trava = null; acesa(modo === 'dormir'); pagina(atual); }
    };
    document.addEventListener('visibilitychange', aoEsconder);
    palco.mostrar({ ...paginas[0], depois: null });
    voz.adiantar([paginas[0].fala], { quem: 'ivy' });

    return {
      el: tela, voltar: sair,
      async aoMostrar() {
        som.suspenderMusica(MOTIVO_MUSICA);
        if (dormir) { comecar('dormir'); return; }
        await esperar(400);
        if (vivo && tela.dataset.estado === 'capa') voz.falar(FALAS.convite, { quem: 'ivy' });
      },
      destruir() {
        vivo = false; vez++;
        palco.parar(); voz.parar(); acesa(false);
        document.removeEventListener('visibilitychange', aoEsconder);
        som.retomarMusica(MOTIVO_MUSICA);
      },
    };
}
