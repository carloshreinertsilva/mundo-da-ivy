// Abertura: a tela-título que aparece toda vez que o app abre (antes da casa e, na primeira vez, antes
// das boas-vindas). O campo com arco-íris, o logo "Mundo da Ivy" desenhado em CSS (letras gordinhas,
// coloridas, contorno ameixa e inclinação alternada, com estrelinhas), a Ivy entrando aos pulinhos e
// acenando, a Amora entrando correndo e abanando, o Leleco cruzando o céu em arco até pousar no logo,
// e um botão ENORME de jogar pulsando.
//
// Tocar no "jogar" é o primeiro gesto: destrava o áudio, toca a vinheta, começa a música do menu e leva
// para a casa (ou para as boas-vindas, se a idade ainda não foi escolhida). Em ~1 s o botão já está lá.
// Pulada com ?jogo= e com ?debug (a não ser que a URL tenha ?abertura).

import { store } from '../core/store.js';
import { el, aoTocar } from '../core/ui.js';
import { criarGuia } from '../core/guia.js';
import { criarLelecoVivo } from '../core/leleco.js';
import { ir } from '../core/navegacao.js';
import { som } from '../core/som.js';
import { fx } from '../core/fx.js';

const CORES_MUNDO = ['#FF7A6B', '#FFC93C', '#9CD66B', '#5CC8E0', '#A77BCB', '#FF9F45', '#3D6FD9', '#F0508A'];

/** letras do logo: cada uma com cor, inclinação alternada e um atraso de entrada */
function palavra(texto, { classe, cores, atraso0 = 0, passo = 70 }) {
  const p = el(`span.ab-palavra.${classe}`);
  let i = 0;
  for (const ch of texto) {
    if (ch === ' ') { p.append(el('span.ab-espaco', ' ')); continue; }
    const cor = cores[i % cores.length];
    const r = (i % 2 ? 5 : -6) + (i % 3 === 0 ? 1.5 : 0);
    const letra = el('span.ab-letra', { estilo: { '--cor': cor, '--r': `${r}deg`, '--atraso': `${atraso0 + i * passo}ms`, '--onda': `${(i * 0.13).toFixed(2)}s` } },
      el('span.ab-letra-onda', { dados: { l: ch } }, ch));
    p.append(letra);
    i++;
  }
  return p;
}

const ESTRELA = '<svg viewBox="0 0 64 64"><path d="M32 4 L39 24 L60 25 L43 38 L49 59 L32 47 L15 59 L21 38 L4 25 L25 24 Z" fill="#FFE27A" stroke="#3B2440" stroke-width="4" stroke-linejoin="round"/><path d="M28 18 L31 12" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>';
const BRILHO = '<svg viewBox="0 0 64 64"><path d="M32 2 C34 22 42 30 62 32 C42 34 34 42 32 62 C30 42 22 34 2 32 C22 30 30 22 32 2 Z" fill="#fff" stroke="#3B2440" stroke-width="3" stroke-linejoin="round"/></svg>';

export default {
  criar(params = {}) {
    let vivo = true;
    let indo = false;
    const timers = [];
    const depois = (ms, fn) => timers.push(setTimeout(() => vivo && fn(), ms));

    // ---- logo ----
    const mundo = palavra('Mundo da', { classe: 'ab-mundo', cores: CORES_MUNDO, atraso0: 120, passo: 55 });
    const ivyPalavra = palavra('Ivy', { classe: 'ab-ivy-palavra', cores: ['#F0508A', '#FF6FA3', '#F0508A'], atraso0: 520, passo: 110 });
    const enfeites = el('div.ab-enfeites');
    [
      { x: '-6%', y: '8%', t: 30, d: 0, html: ESTRELA }, { x: '94%', y: '-4%', t: 36, d: 0.5, html: ESTRELA },
      { x: '88%', y: '70%', t: 26, d: 1.1, html: BRILHO }, { x: '4%', y: '78%', t: 22, d: 1.6, html: BRILHO },
      { x: '46%', y: '-14%', t: 20, d: 0.8, html: BRILHO }, { x: '-2%', y: '46%', t: 18, d: 2.1, html: BRILHO },
    ].forEach((e) => enfeites.append(el('span.ab-enfeite', { html: e.html, estilo: { left: e.x, top: e.y, '--t': `${e.t}`, animationDelay: `${1 + e.d}s, ${1.6 + e.d}s` } })));
    const logo = el('h1.ab-logo', { 'aria-label': 'Mundo da Ivy' }, enfeites, mundo, ivyPalavra);

    // ---- turma ----
    const ivy = criarGuia('ivy', { lado: 'cima' });
    const amora = criarGuia('amora', { lado: 'cima' });
    const ivyMov = el('div.ab-mov.ab-ivy-mov', ivy.el);
    const amoraMov = el('div.ab-mov.ab-amora-mov', amora.el);

    // ---- botão jogar ----
    const play = el('button.ab-play', { type: 'button', 'aria-label': 'Jogar' },
      el('span.ab-play-onda'), el('span.ab-play-onda.d2'),
      el('span.ab-play-disco', { html: '<svg viewBox="0 0 100 100"><path d="M38 26 Q38 19 44.5 22.6 L76 42.6 Q82 46.4 76 50.4 L44.5 70.4 Q38 74 38 67 Z" transform="translate(-1 3)" fill="#fff" stroke="#3B2440" stroke-width="6" stroke-linejoin="round"/></svg>' }));

    const ceu = el('div.ab-ceu');
    const tela = el('div.abertura',
      el('div.ab-fundo', el('div.ab-nuvem.n1'), el('div.ab-nuvem.n2'), el('div.ab-nuvem.n3')),
      el('div.ab-palco',
        el('div.ab-logo-area', logo),
        el('div.ab-ivy', ivyMov),
        el('div.ab-amora', amoraMov),
        el('div.ab-play-area', play),
      ),
      ceu,
    );

    // ---- Leleco: cruza o céu em arco e pousa no logo ----
    const leleco = criarLelecoVivo(ceu, { classe: 'ab-leleco' });
    // a palavra "Ivy" não anima a posição (só as letras dentro dela): é a referência estável do pouso
    function pousoNoLogo() {
      const c = ceu.getBoundingClientRect();
      const r = ivyPalavra.getBoundingClientRect();
      // ao lado do "y" de Ivy (em cima dele o Leleco cobriria o "da" da linha de cima)
      const x = Math.min(r.right - c.left + 22, c.width - 34);
      return { x, y: r.top - c.top + r.height * 0.62 };
    }

    function comecar() {
      if (indo || !vivo) return;
      indo = true;
      tela.classList.add('indo');
      som.contexto('menu');
      som.destravar();        // síncrono: a música começa dentro do gesto (iOS)
      som.tocar('abertura');
      const r = play.getBoundingClientRect();
      fx.confete(r.left + r.width / 2, r.top + r.height / 2, { quantidade: 90 });
      ivy.comemorar();
      setTimeout(() => vivo && amora.comemorar(), 120);
      leleco.pirueta();
      depois(720, () => ir(store.faixa() === null ? 'boasvindas' : 'casa'));
    }
    aoTocar(play, comecar, { som: null });

    let ro = null;
    return {
      el: tela,
      aoMostrar() {
        // entradas defasadas (o CSS anima; aqui só os "acenos" e o Leleco)
        depois(1250, () => { ivyMov.classList.add('acena'); ivy.acenar(); });
        depois(1450, () => amoraMov.classList.add('abana'));
        depois(520, () => {
          const alvo = pousoNoLogo();
          leleco.colocar(-60, ceu.clientHeight * 0.32);
          leleco.voarPara(alvo.x, alvo.y, { ms: 1500, arco: Math.min(220, ceu.clientHeight * 0.28) }).then(() => {
            if (!vivo) return;
            const a = pousoNoLogo(); leleco.colocar(a.x, a.y);
            leleco.el.dataset.estado = 'pousado';
          });
        });
        ro = new ResizeObserver(() => {
          if (leleco.estado === 'pousado') { const a = pousoNoLogo(); leleco.colocar(a.x, a.y); }
        });
        ro.observe(tela);
        // de vez em quando alguém se mexe
        const vida = () => {
          if (!vivo || indo) return;
          const q = Math.random();
          if (q < 0.4) { ivyMov.classList.remove('acena'); void ivyMov.offsetWidth; ivyMov.classList.add('acena'); ivy.acenar(); }
          else if (q < 0.75) { amoraMov.classList.remove('abana'); void amoraMov.offsetWidth; amoraMov.classList.add('abana'); }
          else leleco.pirueta();
          depois(2600 + Math.random() * 2400, vida);
        };
        depois(4200, vida);
      },
      destruir() {
        vivo = false;
        timers.forEach(clearTimeout);
        ro?.disconnect();
        ivy.destruir(); amora.destruir(); leleco.destruir();
      },
    };
  },
};
