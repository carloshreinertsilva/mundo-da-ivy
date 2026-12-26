// Jardim da Amora: uma flor por dia jogado (acumulativo; flor nunca morre, não existe "perder sequência").
// Dia com a aventura completa ganha uma flor especial (maior e brilhante).

import { el, aoTocar, botao, esperar } from '../core/ui.js';
import { criarGuia } from '../core/guia.js';
import { ir } from '../core/navegacao.js';
import { som } from '../core/som.js';
import { fx } from '../core/fx.js';
import { hojeISO } from '../core/store.js';
import { criarRng } from '../core/rng.js';
import { flores } from '../core/diario.js';
import { FALAS, porExtenso } from '../dados/falas.js';

const maiuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const PETALAS = ['#F0508A', '#FFC93C', '#FF7A6B', '#A77BCB', '#3D6FD9', '#FF9FC6', '#FFFFFF'];

function svgFlor(rng, especial) {
  const A = '#3B2440';
  const cor = rng.escolher(PETALAS);
  const n = especial ? 10 : rng.int(5, 7);
  const tipo = especial ? 2 : rng.int(0, 1);
  const raio = especial ? 15 : 12;
  let petalas = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 360;
    if (tipo === 1) petalas += `<ellipse cx="50" cy="${36 - raio}" rx="7" ry="${raio}" fill="${cor}" stroke="${A}" stroke-width="2.5" transform="rotate(${a} 50 36)"/>`;
    else petalas += `<circle cx="50" cy="${36 - raio}" r="${especial ? 9 : 10}" fill="${especial ? '#FFC93C' : cor}" stroke="${A}" stroke-width="2.5" transform="rotate(${a} 50 36)"/>`;
  }
  const miolo = especial ? '#FF7A6B' : (cor === '#FFC93C' ? '#FF7A6B' : '#FFC93C');
  const folhaLado = rng.chance(0.5) ? 1 : -1;
  return `<svg viewBox="0 0 100 130" class="flor-svg">
    <path d="M50 46 C${50 + folhaLado * 4} 80 50 100 50 128" fill="none" stroke="#4F9A35" stroke-width="5" stroke-linecap="round"/>
    <path d="M50 96 C${50 + folhaLado * 26} 92 ${50 + folhaLado * 30} 78 ${50 + folhaLado * 30} 76 C${50 + folhaLado * 12} 76 50 86 50 96 Z" fill="#9CD66B" stroke="${A}" stroke-width="2.5"/>
    <g class="flor-cabeca">${petalas}<circle cx="50" cy="36" r="${especial ? 12 : 9}" fill="${miolo}" stroke="${A}" stroke-width="2.5"/>
    ${especial ? `<path d="M50 28 L52.5 33.5 L58.5 34 L54 38 L55.3 44 L50 41 L44.7 44 L46 38 L41.5 34 L47.5 33.5 Z" fill="#fff" stroke="${A}" stroke-width="1.5"/>` : `<circle cx="47" cy="33" r="2.5" fill="#fff" opacity=".8"/>`}</g>
  </svg>`;
}

export default {
  criar() {
    const amora = criarGuia('amora', { lado: 'cima' });
    const ivy = criarGuia('ivy', { lado: 'esquerda', rosto: true });
    let vivo = true;
    const lista = flores();
    const hoje = hojeISO();

    const canteiro = el('div.jardim-canteiro');
    lista.forEach((f, i) => {
      const rng = criarRng('flor:' + f.data);
      // posições espalhadas pelo gramado (sequência de "razão áurea": a 1ª flor nasce no meio)
      const x = 8 + ((i * 0.618034 + 0.5) % 1) * 84;
      const y = 3 + ((i * 0.381966 + 0.25) % 1) * 52;
      const flor = el('button.flor', { type: 'button', classe: f.especial ? 'especial' : '', 'aria-label': 'flor', dados: { data: f.data },
        estilo: { left: `${x}%`, bottom: `${y}%`, zIndex: String(100 - Math.round(y)) } }, el('div.flor-balanco', { html: svgFlor(rng, f.especial) }));
      flor.firstChild.style.animationDelay = `-${rng.int(0, 30) / 10}s`;
      if (f.data === hoje) flor.classList.add('de-hoje');
      aoTocar(flor, () => { fx.pular(flor); som.nota(72 + (i % 8) * 2, 0.5); if (f.especial) fx.estrelas(flor, { quantidade: 5 }); }, { som: null });
      canteiro.append(flor);
    });

    const voltar = botao({ icone: 'voltar', classe: 'redondo branco', rotulo: 'Voltar', aoTocar: () => ir('casa', { grupo: 'tesouros' }) });
    const contador = el('div.jardim-contador', el('span.jardim-contador-num', String(lista.length)), el('span', lista.length === 1 ? 'flor' : 'flores'));
    const tela = el('div.jardim',
      el('div.jardim-fundo'),
      el('div.barra-tela', voltar, el('h1.titulo-tela', 'Jardim'), contador, el('div.trilha-ivy', ivy.el)),
      el('div.jardim-cena', canteiro, el('div.jardim-amora', amora.el)),
    );

    return {
      el: tela,
      async aoMostrar() {
        som.musica(true);
        const novas = [...canteiro.querySelectorAll('.flor.de-hoje')];
        [...canteiro.children].forEach((f, i) => f.classList.contains('de-hoje') || fx.entrar(f, Math.min(i, 20) * 35));
        novas.forEach((f) => f.classList.add('crescendo'));
        if (novas.length) setTimeout(() => vivo && som.tocar('flor'), 500);
        const frase = lista.length ? FALAS.jardimInstrucao : FALAS.jardimVazio;
        ivy.instrucao(frase);
        await esperar(500);
        if (!vivo) return;
        await amora.dizer(lista.length ? `Au! ${maiuscula(porExtenso(lista.length, { feminino: true }))} ${lista.length === 1 ? 'flor' : 'flores'}!` : 'Au au!');
        if (vivo) ivy.dizer(frase);
      },
      destruir() { vivo = false; amora.destruir(); ivy.destruir(); },
    };
  },
};
