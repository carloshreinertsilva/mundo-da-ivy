// Créditos e licenças (dentro da Área dos pais, atrás do portão).
// Só texto: nenhum link clicável para fora do app.
//
//   secaoCreditos()  -> cartão para a Área dos pais com o botão que abre a janela de créditos
//   abrirCreditos()  -> abre a janela (camada) com músicas, figuras e personagens

import { el, botao, camada } from '../core/ui.js';

const LICENCA_MIT = `MIT License

Copyright (c) Microsoft Corporation.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`;

let musicas = null;
async function carregarMusicas() {
  if (musicas) return musicas;
  try {
    const r = await fetch('assets/musica/indice.json');
    const lista = r.ok ? await r.json() : [];
    musicas = Array.isArray(lista) ? lista : [];
  } catch { musicas = []; }
  return musicas;
}

function nomeLicenca(lic) {
  if (/^CC0/i.test(lic)) return `${lic} (domínio público)`;
  return lic;
}

function blocoMusica(m) {
  const exigeAtribuicao = /^CC BY/i.test(m.licenca || '') && m.atribuicao;
  return el('li.cred-item',
    el('div.cred-titulo', `“${m.titulo}”`),
    el('div.cred-linha', `${m.autor} · ${nomeLicenca(m.licenca || '')}`),
    exigeAtribuicao ? el('pre.cred-atribuicao', { texto: m.atribuicao }) : null,
  );
}

export async function abrirCreditos() {
  const lista = await carregarMusicas();
  // a mesma música pode aparecer em mais de um uso: lista cada título uma vez
  const vistas = new Set();
  const unicas = lista.filter((m) => { const k = `${m.titulo}|${m.autor}`; if (vistas.has(k)) return false; vistas.add(k); return true; });

  const conteudo = el('div.cred.rolavel',
    el('h2', 'Créditos e licenças'),

    el('h3', 'Personagens e ilustrações'),
    el('p.cred-texto', 'Personagens e ilustrações: Mundo da Ivy.'),

    el('h3', 'Músicas'),
    unicas.length
      ? el('ul.cred-lista', unicas.map(blocoMusica))
      : el('p.cred-texto', 'As músicas de fundo são geradas pelo próprio app.'),

    el('h3', 'Figuras de bichos, comidas e objetos'),
    el('p.cred-texto', 'Ilustrações de bichos, comidas e objetos: Fluent Emoji © Microsoft Corporation, licença MIT. As páginas de colorir feitas a partir dessas figuras também seguem esta licença.'),
    el('pre.cred-licenca', { texto: LICENCA_MIT }),
  );
  const c = camada(conteudo, { classe: 'janela-creditos' });
  // o botão de fechar vem primeiro e fica grudado no topo enquanto o texto rola
  const fechar = c.janela.querySelector('.fechar');
  if (fechar) c.janela.prepend(fechar);
}

export function secaoCreditos() {
  return el('section.pais-cartao.cartao',
    el('h2', 'Créditos'),
    el('p.pais-ajuda', 'Músicas, figuras e personagens usados no app, com as licenças.'),
    botao({ texto: 'Ver créditos', classe: 'branco pequeno pais-creditos', aoTocar: () => abrirCreditos() }),
  );
}
