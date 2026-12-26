// Juntinhos: a missão do dia para fazer com um adulto, longe da tela. "Fizemos!" carimba o cartão.
// Uma por dia; não fazer não tira nada. O tempo nesta tela não conta no limite do dia (core/descanso.js).
// data-estado: 'missao' | 'feita'

import { el, botao, esperar } from '../core/ui.js';
import { ir } from '../core/navegacao.js';
import { som } from '../core/som.js';
import { voz } from '../core/voz.js';
import { fx } from '../core/fx.js';
import { store, hojeISO } from '../core/store.js';
import { criarGuia } from '../core/guia.js';
import { imagemArte } from '../core/recursos.js';
import { missaoDoDia, FALAS_JUNTINHOS as FALAS } from '../dados/juntinhos.js';

export default {
  criar() {
    const dia = hojeISO();
    const m = missaoDoDia(dia);
    const feitas = () => store.estado.juntinhos.feitas;
    const ivy = criarGuia('ivy', { lado: 'cima' });
    let vivo = true;
    const sair = () => ir('casa');

    async function explicar(comConvite) {
      voz.parar();
      if (comConvite) await voz.falar(FALAS.chama, { quem: 'ivy' });
      if (vivo && tela.dataset.estado === 'missao') voz.falar(m.fala, { quem: 'ivy' });
    }
    ivy.aoTocar = () => explicar(false);

    const total = el('div.junt-total');
    const contar = () => { const n = Object.keys(feitas()).length; total.replaceChildren(...(n ? [el('span.junt-total-icone', imagemArte('coracao', { alt: '' })), `${n} ${n === 1 ? 'missão feita' : 'missões feitas'} em dupla`] : [])); };
    const carimbo = el('div.junt-carimbo', { 'aria-hidden': 'true' }, el('div', imagemArte('coracao', { alt: '' })), el('span', 'Fizemos!'));
    const figuras = el('div.junt-figuras', ...m.artes.map((a, i) => (a.includes('/') ? el('img', { src: a, alt: '', classe: a === m.artes[i - 1] ? 'vira' : '', draggable: 'false' }) : imagemArte(a, { alt: '' }))));
    const cartao = el('div.junt-cartao', figuras, el('h2.junt-nome', m.nome), el('p.junt-fala', m.fala),
      el('p.junt-adulto', el('b', 'Para o adulto: '), `cerca de ${m.min} minutos. Treina ${m.treina}.${m.cuidado ? ` ${m.cuidado}` : ''}`), carimbo);
    const fizemos = botao({ icone: 'ok', texto: 'Fizemos!', classe: 'grande grama junt-fizemos', som: 'pop', aoTocar: carimbar });
    const ouvir = botao({ icone: 'som', classe: 'redondo ceu junt-ouvir', rotulo: 'Ouvir a missão', som: 'pop', aoTocar: () => explicar(false) });
    const pronto = botao({ icone: 'casa', texto: 'Voltar', classe: 'grande grama junt-pronto', som: 'pop', aoTocar: sair });
    const tela = el('div.juntinhos', { dados: { estado: feitas()[dia] ? 'feita' : 'missao', missao: m.id } },
      el('div.junt-fundo'),
      el('div.barra-tela', botao({ icone: 'voltar', classe: 'redondo branco', rotulo: 'Voltar', aoTocar: sair }), el('h1.titulo-tela', 'Juntinhos')),
      el('div.junt-corpo', el('div.junt-ivy', ivy.el), cartao, el('div.junt-botoes', ouvir, fizemos, pronto, total)));
    contar();

    async function carimbar() {
      if (tela.dataset.estado !== 'missao') return;
      store.mudar((e) => { e.juntinhos.feitas[dia] = m.id; }, 'juntinhos');
      tela.dataset.estado = 'feita';
      voz.parar(); contar();
      som.tocar('vitoria'); ivy.comemorar();
      const r = carimbo.getBoundingClientRect();
      fx.confete(r.left + r.width / 2, r.top + r.height / 2, { quantidade: 90 });
      await esperar(700);
      if (vivo) { await voz.falar(FALAS.feito, { quem: 'ivy' }); if (vivo) voz.falar(FALAS.dupla, { quem: 'ivy' }); }
    }

    return {
      el: tela, voltar: sair,
      async aoMostrar() {
        await esperar(450);
        if (!vivo) return;
        if (tela.dataset.estado === 'missao') { voz.adiantar([m.fala, FALAS.feito], { quem: 'ivy' }); explicar(true); } else voz.falar(FALAS.dupla, { quem: 'ivy' });
      },
      destruir() { vivo = false; voz.parar(); ivy.destruir(); },
    };
  },
};
