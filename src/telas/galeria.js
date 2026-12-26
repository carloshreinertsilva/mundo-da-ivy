// Galeria: desenhos e pinturas salvos pelos jogos livres via ctx.salvar.
// Convenção (ver src/jogos/_modelo/LEIAME.md): ctx.salvar('galeria/' + Date.now(), dataURLdaImagem)
// Também aparecem valores { imagem: dataURL } salvos com chave que comece por 'galeria/'.
// Grade de quadros grandes com moldura na cor do jogo; tocar amplia em tela cheia; apagar pede dois toques.

import { el, aoTocar, botao, camada, esperar } from '../core/ui.js';
import { criarGuia } from '../core/guia.js';
import { ir } from '../core/navegacao.js';
import { som } from '../core/som.js';
import { fx } from '../core/fx.js';
import { store } from '../core/store.js';
import { carregarJogo, metaDoJogo } from '../jogos/registro.js';
import { iconeIlha } from '../core/icones.js';
import { FALAS } from '../dados/falas.js';

export function obrasSalvas() {
  const obras = [];
  for (const jogo of store.jogosComDados()) {
    const dados = store.todosDoJogo(jogo);
    for (const [chave, valor] of Object.entries(dados)) {
      if (!chave.startsWith('galeria/')) continue;
      const imagem = typeof valor === 'string' ? valor : valor?.imagem;
      if (typeof imagem !== 'string' || !imagem.startsWith('data:image/')) continue;
      const quando = Number(chave.slice(8)) || valor?.em || 0;
      obras.push({ jogo, chave, imagem, quando });
    }
  }
  return obras.sort((a, b) => b.quando - a.quando);
}

/** botão de apagar "de dois toques": o 1º arma (fica vermelho e balança), o 2º apaga; desarma em 3 s */
function botaoApagarDuplo(aoApagar) {
  let armado = false, t = 0;
  const b = botao({ icone: 'apagar', texto: 'Apagar', classe: 'branco galeria-apagar', rotulo: 'Apagar desenho', som: 'toque', aoTocar: () => {
    if (!armado) {
      armado = true;
      b.classList.add('armado');
      b.querySelector('span').textContent = 'Toca de novo';
      fx.balancar(b);
      clearTimeout(t);
      t = setTimeout(() => { armado = false; b.classList.remove('armado'); b.querySelector('span').textContent = 'Apagar'; }, 3000);
      return;
    }
    clearTimeout(t);
    aoApagar();
  } });
  return b;
}

export default {
  async criar() {
    const ivy = criarGuia('ivy', { lado: 'direita' });
    let vivo = true;
    let obras = obrasSalvas();
    const desenhar = await carregarJogo('desenhar');

    const grade = el('div.galeria-grade');
    const area = el('div.galeria-area.rolavel', grade);
    const vazio = el('div.galeria-vazia',
      el('div.galeria-vazia-ivy', ivy.el),
      desenhar ? botao({ icone: 'galeria', texto: 'Desenhar', classe: 'grande coral', aoTocar: () => ir('rodada', { jogo: 'desenhar', nivel: '1' }) }) : null,
    );

    function ampliar(o, quadro) {
      const img = el('img.galeria-grande-img', { src: o.imagem, alt: 'desenho' });
      const conteudo = el('div.galeria-grande',
        el('div.galeria-grande-moldura', { estilo: { '--cor-moldura': metaDoJogo(o.jogo)?.cor || '#FFC93C' } }, img),
        el('div.linha-botoes',
          botaoApagarDuplo(() => {
            store.salvarJogo(o.jogo, o.chave, null);
            som.tocar('sair');
            c.fechar();
            quadro.classList.add('sumindo');
            setTimeout(() => { quadro.remove(); obras = obras.filter((x) => x !== o); if (!obras.length) mostrarVazio(); }, 320);
          }),
        ),
      );
      const c = camada(conteudo, { classe: 'janela-galeria' });
    }

    obras.forEach((o, i) => {
      const meta = metaDoJogo(o.jogo);
      const q = el('button.quadro', { type: 'button', 'aria-label': 'desenho', dados: { chave: o.chave },
        estilo: { '--cor-moldura': meta?.cor || '#FFC93C', '--giro': `${((i * 37) % 5) - 2}deg` } },
        el('span.quadro-passe', el('img', { src: o.imagem, alt: '' })),
        el('span.quadro-selo', { html: iconeIlha(o.jogo) }));
      aoTocar(q, () => { fx.pular(q); ampliar(o, q); }, { som: 'pop' });
      grade.append(q);
      fx.entrar(q, Math.min(i, 16) * 50);
    });

    const voltar = botao({ icone: 'voltar', classe: 'redondo branco', rotulo: 'Voltar', aoTocar: () => ir('casa', { grupo: 'tesouros' }) });
    const corpo = el('div.galeria-corpo', obras.length ? area : vazio);
    function mostrarVazio() { corpo.replaceChildren(vazio); ivy.instrucao(FALAS.galeriaVazia); ivy.dizer(FALAS.galeriaVazia); }
    const tela = el('div.galeria',
      el('div.galeria-fundo'),
      el('div.barra-tela', voltar, el('h1.titulo-tela', 'Galeria')),
      corpo,
    );

    return {
      el: tela,
      async aoMostrar() {
        som.musica(true);
        const frase = obras.length ? FALAS.galeriaInstrucao : FALAS.galeriaVazia;
        ivy.instrucao(frase);
        await esperar(450);
        if (vivo && !obras.length) ivy.dizer(frase);
      },
      destruir() { vivo = false; ivy.destruir(); },
    };
  },
};
