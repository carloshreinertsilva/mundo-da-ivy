// Recado para a família: aparece uma vez, depois da escolha da idade, e fica na Área dos pais ("Como funciona").
// Sem preço, sem link e sem portão: só explica. Resolve quando fecha.

import { CONFIG } from '../../config.js';
import { store } from '../core/store.js';
import { el, botao, camada } from '../core/ui.js';
import { icone } from '../core/icones.js';

export function recadoFamilia() {
  return new Promise((resolve) => {
    const min = store.estado.config.limiteMin ?? CONFIG.limitePadraoMin;
    const linha = (ic, forte, texto) => el('li', el('span.recado-icone', { html: icone(ic) }), el('span', el('b', forte), ' ', texto));
    const c = camada(el('div.recado-familia',
      el('h2', 'Um recado para a família'),
      el('ul.recado-lista',
        linha('lua', min ? `${min} minutos por dia.` : 'Sem limite de tempo.', min ? 'Depois a Ivy dá boa-noite. Um adulto pode mudar o tempo.' : 'Dá para escolher um limite por dia.'),
        linha('estrela', 'Resumo da semana.', 'Mostra o que a criança já faz bem e uma ideia para fazerem juntos.'),
        linha('pais', 'Área dos pais.', 'Tempo, som, idade e o Clube ficam lá, atrás de uma conta para adultos.'),
      ),
      el('p.pais-ajuda', 'Sem anúncios e sem login. Este recado fica guardado na Área dos pais.'),
      el('div.linha-botoes', botao({ texto: 'Entendi', classe: 'grama', aoTocar: () => c.fechar() })),
    ), { classe: 'janela-recado', aoFechar: () => resolve() });
  });
}
