// Karaokê da Ivy: a Ivy diz o verso, a melodia toca e as sílabas acendem na hora de cantar.
// 1) aprende verso por verso; 2) canta a música inteira. Não há certo nem errado: cantar vale três estrelas.
// Tocar na tela durante a música solta notinhas (e uma palma no ritmo).
import { niveisDaFaixa } from './niveis.js';
import { carregarCancao, escrito } from './letras.js';
import { criarSinte } from '../musica/sinte.js';
import { criarRelogio } from '../memoria/util.js';
import { el, botao } from '../../core/ui.js';
import { imagemArte } from '../../core/recursos.js';

export const FALAS_KARAOKE = {
  comeco: 'Vamos cantar? Primeiro eu falo, depois você canta comigo!',
  agora: 'Agora a música inteira! Canta bem alto!',
  fim: ['Que voz linda!', 'Bravo! Você canta muito bem!'],
};
const CORES = ['#F0508A', '#3D8FE0', '#E8663A', '#8A56B4', '#2F9E6A'];

export default {
  falas: FALAS_KARAOKE,
  id: 'karaoke', nome: 'Karaokê', cor: '#B388EB', tipo: 'rodada',
  estilo: new URL('./estilo.css', import.meta.url).href,
  niveis: niveisDaFaixa,

  criar(ctx) {
    const { palco, nivel, rng, fx, guia, som } = ctx;
    const relogio = criarRelogio();
    const sinte = criarSinte();
    const c = carregarCancao(nivel.cancao);
    const tempo = 60000 / (c.bpm * nivel.ritmo); // ms por tempo
    ctx.musicaDeFundo?.(false);

    const figura = el('div.kar-figura');
    const letra = el('div.kar-letra');
    const proximo = el('div.kar-proximo');
    const bolinhas = el('div.kar-bolinhas', c.versos.map(() => el('span')));
    const pular = botao({ icone: 'proximo', classe: 'kar-pular', rotulo: 'cantar a música inteira', aoTocar: () => { pularEnsaio = true; acordar?.(); } });
    const raiz = el('div.kar', bolinhas, figura, letra, proximo, pular);
    palco.append(raiz);
    let cantando = false, pularEnsaio = false, acordar = null, ultimaPalma = 0;
    pular.hidden = true;

    raiz.addEventListener('pointerdown', (ev) => {
      sinte.destravar();
      if (!cantando || ev.target.closest('.kar-pular')) return;
      const r = raiz.getBoundingClientRect();
      const n = el('span.kar-nota', { estilo: { left: `${ev.clientX - r.left}px`, top: `${ev.clientY - r.top}px`, color: rng.escolher(CORES) } }, rng.escolher(['♪', '♫', '★']));
      raiz.append(n);
      relogio.depois(900, () => n.remove());
      const agora = performance.now();
      if (agora - ultimaPalma > 120) { sinte.tocar('palmas', 60, { vol: 0.45, dur: 0.15 }); ultimaPalma = agora; }
    });

    function mostrarVerso(i, comProximo) {
      const v = c.versos[i];
      if (figura.dataset.arte !== `${v.arte}${i}`) {
        figura.dataset.arte = `${v.arte}${i}`;
        figura.replaceChildren(imagemArte(v.arte));
      }
      let palavra = el('span.kar-palavra');
      const spans = [];
      letra.replaceChildren(palavra);
      for (const s of v.silabas) {
        const e = el('span.kar-silaba', s.t);
        spans.push(e);
        palavra.append(e);
        if (s.fim) { palavra = el('span.kar-palavra'); letra.append(palavra); }
      }
      if (!palavra.childElementCount) palavra.remove();
      proximo.textContent = comProximo && c.versos[i + 1] ? escrito(c.versos[i + 1].texto).replace(/\.$/, '') : '';
      [...bolinhas.children].forEach((b, k) => { b.classList.toggle('agora', k === i); });
      return spans;
    }

    /** toca um verso e acende cada sílaba junto com a nota; resolve no fim do verso */
    async function cantarVerso(i, comProximo) {
      const v = c.versos[i];
      const spans = mostrarVerso(i, comProximo);
      cantando = true;
      let t = 0;
      const inicio = performance.now();
      const total = v.notas.reduce((s, n) => s + n.dur, 0) * tempo;
      v.notas.forEach((n, k) => {
        const dur = n.dur * tempo;
        // a hora vem do relógio de verdade: um atraso não se acumula de uma nota para a outra
        relogio.depois(Math.max(0, inicio + t - performance.now()), () => {
          sinte.tocar('flauta', n.midi, { dur: (dur / 1000) * 0.95, vol: 0.75 });
          sinte.tocar('xilofone', n.midi, { dur: 0.3, vol: 0.4 });
          spans[k - 1]?.classList.remove('agora');
          spans[k].style.setProperty('--dur', `${Math.round(dur)}ms`);
          spans[k].classList.add('agora', 'foi');
        });
        t += dur;
      });
      for (let b = 0; b * tempo < total - 10; b++) relogio.depois(b * tempo, () => { sinte.tocar(b % 2 ? 'chocalho' : 'tambor', 60, { vol: 0.16, dur: 0.12 }); figura.classList.toggle('lado'); });
      await relogio.aguardar(total);
      spans.at(-1)?.classList.remove('agora');
    }

    async function tocarTudo() {
      ctx.progresso(0, c.versos.length * 2);
      mostrarVerso(0, false);
      await relogio.falar(guia.dizer(FALAS_KARAOKE.comeco), ctx.voz.ligada ? 9000 : 1300);
      pular.hidden = false;
      for (let i = 0; i < c.versos.length && !pularEnsaio; i++) {
        mostrarVerso(i, false);
        cantando = false;
        const fala = escrito(c.versos[i].texto);
        guia.instrucao(fala);
        letra.classList.add('ouvindo');
        await relogio.falar(guia.dizer(fala), ctx.voz.ligada ? 9000 : 1200);
        letra.classList.remove('ouvindo');
        // respiro para pegar o ar antes de cantar
        await Promise.race([relogio.aguardar(300), new Promise((r) => { acordar = r; })]);
        if (!relogio.vivo) return;
        if (pularEnsaio) break;
        await cantarVerso(i, false);
        ctx.progresso(i + 1, c.versos.length * 2);
        await relogio.aguardar(tempo * 0.5);
      }
      cantando = false;
      pular.remove();
      mostrarVerso(0, true);
      await ctx.voz.terminar();
      await relogio.falar(guia.dizer(FALAS_KARAOKE.agora), ctx.voz.ligada ? 6000 : 1300);
      // contagem: três toques para entrar junto
      for (let k = 0; k < 3; k++) { sinte.tocar('caixa', 60, { vol: 0.4, dur: 0.1 }); fx.pulsar(figura); await relogio.aguardar(tempo); }
      guia.comemorar();
      for (let i = 0; i < c.versos.length; i++) {
        await cantarVerso(i, true);
        bolinhas.children[i].classList.add('cheia');
        ctx.progresso(c.versos.length + i + 1, c.versos.length * 2);
      }
      cantando = false;
      som.tocar('vitoria');
      fx.confete();
      await relogio.falar(guia.dizer(rng.escolher(FALAS_KARAOKE.fim)), ctx.voz.ligada ? 6000 : 1300);
      ctx.concluir({ estrelas: 3 });
    }
    relogio.depois(30, tocarTudo);

    return { destruir() { relogio.limpar(); sinte.destruir(); } };
  },
};
