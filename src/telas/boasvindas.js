// Primeira abertura: a Ivy se apresenta e pergunta a idade (bolos com 3, 5 ou 7 velinhas).

import { CONFIG } from '../../config.js';
import { store } from '../core/store.js';
import { el, aoTocar, esperar } from '../core/ui.js';
import { criarGuia } from '../core/guia.js';
import { ir } from '../core/navegacao.js';
import { som } from '../core/som.js';
import { fx } from '../core/fx.js';
import { FALAS } from '../dados/falas.js';
import { recadoFamilia } from './recado.js';

const CORES_BOLO = [
  { massa: '#F7A8C8', cobertura: '#FFF3F8', detalhe: '#F0508A' },
  { massa: '#FFD98A', cobertura: '#FFF8E6', detalhe: '#FF7A6B' },
  { massa: '#C9B3E6', cobertura: '#F7F0FF', detalhe: '#3D6FD9' },
];

export function svgBolo(velas, cores) {
  const A = '#3B2440';
  const larg = 84, x0 = 18;
  let velasSvg = '';
  for (let i = 0; i < velas; i++) {
    const x = x0 + 8 + (i * (larg - 16)) / Math.max(1, velas - 1) - (velas === 1 ? -(larg - 16) / 2 : 0);
    const alt = i % 2 ? 20 : 24;
    velasSvg += `<g class="vela"><rect x="${x - 3.5}" y="${46 - alt}" width="7" height="${alt}" rx="3" fill="#fff" stroke="${A}" stroke-width="2.5"/>
      <path d="M${x - 3.5} ${46 - alt + 6} L${x + 3.5} ${46 - alt + 2} M${x - 3.5} ${46 - alt + 13} L${x + 3.5} ${46 - alt + 9}" stroke="${cores.detalhe}" stroke-width="2.5"/>
      <path class="chama" style="animation-delay:-${(i * 0.13).toFixed(2)}s" d="M${x} ${46 - alt - 15} C${x + 6} ${46 - alt - 7} ${x + 5} ${46 - alt - 2} ${x} ${46 - alt - 2} C${x - 5} ${46 - alt - 2} ${x - 6} ${46 - alt - 7} ${x} ${46 - alt - 15} Z" fill="#FFC93C" stroke="#FF7A6B" stroke-width="2"/></g>`;
  }
  return `<svg viewBox="0 0 120 120" class="bolo-svg">
    <ellipse cx="60" cy="108" rx="54" ry="9" fill="#fff" stroke="${A}" stroke-width="3.5"/>
    <rect x="${x0}" y="46" width="${larg}" height="58" rx="14" fill="${cores.massa}" stroke="${A}" stroke-width="3.5"/>
    <path d="M${x0} 80 H${x0 + larg}" stroke="${A}" stroke-width="2.5" opacity=".35"/>
    <path d="M${x0 + 2} 58 C${x0 + 2} 44 ${x0 + larg - 2} 44 ${x0 + larg - 2} 58 L${x0 + larg - 2} 62 C${x0 + larg - 8} 72 ${x0 + larg - 16} 60 ${x0 + larg - 22} 68 C${x0 + larg - 30} 78 ${x0 + larg - 36} 60 ${x0 + 46} 68 C${x0 + 38} 76 ${x0 + 30} 60 ${x0 + 22} 68 C${x0 + 14} 76 ${x0 + 8} 62 ${x0 + 2} 64 Z" fill="${cores.cobertura}" stroke="${A}" stroke-width="3"/>
    <circle cx="${x0 + 16}" cy="90" r="3.5" fill="${cores.detalhe}"/><circle cx="${x0 + 42}" cy="93" r="3.5" fill="${cores.detalhe}"/><circle cx="${x0 + 68}" cy="90" r="3.5" fill="${cores.detalhe}"/>
    ${velasSvg}
  </svg>`;
}

export default {
  criar() {
    const paisagem = window.matchMedia('(orientation: landscape)').matches;
    const ivy = criarGuia('ivy', { lado: paisagem ? 'cima' : 'direita' });
    const amora = criarGuia('amora', { lado: 'cima' });
    let escolhido = false;
    let vivo = true;

    const bolos = el('div.boasvindas-bolos');
    CONFIG.faixas.forEach((f, i) => {
      const b = el('button.bolo', { type: 'button', 'aria-label': f.rotulo, dados: { faixa: String(f.id) } },
        el('div.bolo-desenho', { html: svgBolo(f.velas, CORES_BOLO[i]) }),
        el('div.bolo-rotulo', f.rotulo),
      );
      aoTocar(b, () => escolher(f.id, b), { som: 'pop' });
      bolos.append(b);
    });

    async function escolher(faixa, botaoBolo) {
      if (escolhido) return;
      escolhido = true;
      store.mudar((e) => { e.perfil.faixa = faixa; }, 'perfil');
      botaoBolo.classList.add('soprado');
      bolos.classList.add('escolhido');
      som.tocar('vitoria');
      const r = botaoBolo.getBoundingClientRect();
      fx.confete(r.left + r.width / 2, r.top + r.height / 3);
      ivy.comemorar(); amora.comemorar();
      ivy.instrucao('');
      await Promise.race([ivy.dizer(FALAS.idadeEscolhida), esperar(2600)]);
      if (vivo) { ivy.calarBalao(); await recadoFamilia(); }
      if (vivo) ir('casa', { primeira: true });
    }

    const tela = el('div.boasvindas',
      el('div.boasvindas-ceu'),
      el('div.boasvindas-palco',
        el('h1.titulo-tela.bv-logo', el('span', 'Mundo da '), el('span.bv-logo-ivy', 'Ivy')),
        el('div.boasvindas-turma', el('div.bv-ivy', ivy.el), el('div.bv-amora', amora.el)),
        el('div.boasvindas-escolha', el('h1.titulo-tela', 'Quantos anos você tem?'), bolos),
      ),
    );

    return {
      el: tela,
      async aoMostrar() {
        som.musica(true);
        [...bolos.children].forEach((b, i) => fx.entrar(b, 500 + i * 140));
        await esperar(350);
        if (!vivo) return;
        ivy.acenar();
        ivy.instrucao(FALAS.perguntaIdade);
        await ivy.dizer(FALAS.apresentacao);
        if (!vivo || escolhido) return;
        ivy.dizer(FALAS.perguntaIdade);
      },
      destruir() { vivo = false; ivy.destruir(); amora.destruir(); },
    };
  },
};
