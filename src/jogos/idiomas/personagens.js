// Personagens do Idiomas: arte combinada com o agente Arte (assets/chars/idiomas/, assets/chars/ilhas/).
// Enquanto o arquivo não existe, cai no personagem parado de assets/chars/ com uma dica em emoji.

import { el } from '../../core/ui.js';

export const ARTES = {
  lelecoMala: 'assets/chars/idiomas/leleco_mala.webp',
  lelecoMapa: 'assets/chars/idiomas/leleco_mapa.webp',
  ivyAceno: 'assets/chars/idiomas/ivy_aceno.webp',
  ilha: 'assets/chars/ilhas/idiomas.webp',
};
export const SUBSTITUTOS = {
  lelecoMala: 'assets/chars/leleco.webp',
  lelecoMapa: 'assets/chars/leleco.webp',
  ivyAceno: 'assets/chars/ivy.webp',
};

/** <img> de personagem com substituto (e uma dica em emoji quando é o substituto) */
export function imagemPersonagem(chave, classe = '') {
  const caixa = el(`div.idi-perso${classe ? '.' + classe : ''}`);
  const img = document.createElement('img');
  img.alt = ''; img.draggable = false; img.decoding = 'async';
  img.src = ARTES[chave];
  img.addEventListener('error', () => {
    if (img.dataset.sub) return;
    img.dataset.sub = '1';
    img.src = SUBSTITUTOS[chave];
    caixa.classList.add('substituto');
    const dica = { lelecoMala: '🧳', lelecoMapa: '🗺️', ivyAceno: '👋' }[chave];
    if (dica) caixa.append(el('span.idi-perso-dica', dica));
  });
  caixa.append(img);
  return caixa;
}
