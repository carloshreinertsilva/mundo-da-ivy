// Álbum de figurinhas: 6 páginas × 12. Figurinha que falta aparece como sombra.

import { el, aoTocar, botao, camada, esperar } from '../core/ui.js';
import { criarGuia } from '../core/guia.js';
import { ir } from '../core/navegacao.js';
import { som } from '../core/som.js';
import { fx } from '../core/fx.js';
import { store } from '../core/store.js';
import { CONFIG } from '../../config.js';
import { PAGINAS, possui, contagem, pacotinho } from '../core/figurinhas.js';
import { imagemArte, rotuloArte } from '../core/recursos.js';
import { FALAS } from '../dados/falas.js';

export default {
  criar() {
    const ivy = criarGuia('ivy', { lado: 'esquerda', rosto: true });
    let pagina = 0;
    let vivo = true;

    const abas = el('div.album-abas');
    const grade = el('div.album-grade');
    const tituloPagina = el('div.album-pagina-titulo');

    PAGINAS.forEach((p, i) => {
      const tem = p.itens.filter(possui).length;
      const aba = el('button.album-aba', { type: 'button', 'aria-label': p.nome, estilo: { '--cor-pagina': p.cor }, dados: { pagina: p.id } },
        imagemArte(p.capa), el('span.album-aba-conta', `${tem}`));
      aoTocar(aba, () => mostrar(i), { som: 'virar' });
      abas.append(aba);
    });

    function mostrar(i) {
      pagina = i;
      const p = PAGINAS[i];
      [...abas.children].forEach((a, k) => a.classList.toggle('ativa', k === i));
      grade.style.setProperty('--cor-pagina', p.cor);
      tituloPagina.textContent = p.nome;
      grade.innerHTML = '';
      p.itens.forEach((nome, k) => {
        const tem = possui(nome);
        const brilhante = store.estado.figurinhas[nome]?.brilhante;
        const f = el('button.figurinha', { type: 'button', classe: `${tem ? 'tem' : 'falta'} ${brilhante ? 'brilhante' : ''}`, 'aria-label': tem ? rotuloArte(nome) : 'Figurinha que falta' },
          imagemArte(nome), tem ? null : el('span.figurinha-interrogacao', '?'));
        aoTocar(f, () => {
          if (!tem) { fx.balancar(f); return; }
          fx.pular(f);
          ivy.dizer(rotuloArte(nome));
          ampliar(nome, brilhante);
        }, { som: tem ? 'pop' : 'toque' });
        grade.append(f);
        fx.entrar(f, k * 30);
      });
    }

    function ampliar(nome, brilhante) {
      camada(el('div.album-ampliada',
        el('div.figurinha-grande', { classe: brilhante ? 'brilhante' : '' }, imagemArte(nome)),
        el('h2', rotuloArte(nome)),
      ));
    }

    const { obtidas, total } = contagem();
    const pac = pacotinho();
    const N = CONFIG.estrelasPorPacotinho;
    const pontos = el('div.pac-pontos.pequenos', Array.from({ length: N }, (_, i) => el('div.pac-ponto', { classe: i < pac.estrelas ? 'cheio' : '' })));

    const voltar = botao({ icone: 'voltar', classe: 'redondo branco', rotulo: 'Voltar', aoTocar: () => ir('casa', { grupo: 'tesouros' }) });
    const tela = el('div.album',
      el('div.album-fundo'),
      el('div.barra-tela', voltar, el('h1.titulo-tela', 'Álbum'), el('div.trilha-ivy', ivy.el)),
      abas,
      el('div.album-livro',
        el('div.album-livro-topo', tituloPagina, el('div.album-total', el('span', `${obtidas}/${total}`), pontos)),
        el('div.album-grade-area.rolavel', grade)),
    );
    mostrar(0);

    return {
      el: tela,
      async aoMostrar() {
        som.musica(true);
        ivy.instrucao(FALAS.albumInstrucao);
        await esperar(400);
        if (vivo) ivy.dizer(FALAS.albumInstrucao);
      },
      destruir() { vivo = false; ivy.destruir(); },
    };
  },
};
