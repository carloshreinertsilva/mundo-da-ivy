// Trilha de níveis de um jogo: bolinhas numeradas num caminho, estrelas ganhas, o próximo nível pulsando,
// cadeado nos níveis do Clube. Abre em sequência (N+1 abre ao concluir N); o nível 1 está sempre aberto.

import { store } from '../core/store.js';
import { el, aoTocar, botao, esperar } from '../core/ui.js';
import { criarGuia } from '../core/guia.js';
import { ir } from '../core/navegacao.js';
import { som } from '../core/som.js';
import { fx } from '../core/fx.js';
import { icone, iconeIlha } from '../core/icones.js';
import { clubeAtivo, nivelGratis, pedirAdulto } from '../core/clube.js';
import { carregarJogo, niveisDe, metaDoJogo, grupoDoJogo } from '../jogos/registro.js';
import { FALAS } from '../dados/falas.js';

const SURPRESAS_NA_TRILHA = 6;

/** estado de cada nível: 'feito' | 'proximo' | 'fechado' | 'clube' */
export function estadosDosNiveis(jogoId, niveis, faixa) {
  const clube = clubeAtivo();
  let anteriorFeito = true;
  return niveis.map((n, i) => {
    const estrelas = store.estrelas(jogoId, faixa, n.id);
    let estado;
    if (!nivelGratis(i) && !clube) estado = 'clube';
    else if (estrelas > 0) estado = 'feito';
    else if (anteriorFeito) estado = 'proximo';
    else estado = 'fechado';
    anteriorFeito = estrelas > 0;
    return { nivel: n, estrelas, estado };
  });
}

export default {
  async criar({ jogo: jogoId }) {
    const jogo = await carregarJogo(jogoId);
    if (!jogo) throw new Error('jogo indisponível: ' + jogoId);
    const meta = metaDoJogo(jogoId) || {};
    const faixa = store.faixa() ?? 0;
    const niveis = niveisDe(jogo, faixa);
    // das fases surpresa, só as últimas: a trilha não cresce para sempre (as antigas voltam na aventura do dia)
    const surpresas = niveis.filter((n) => n.surpresa).length;
    const estados = estadosDosNiveis(jogoId, niveis, faixa).filter(({ nivel }) => !nivel.surpresa || nivel.surpresa > surpresas - SURPRESAS_NA_TRILHA);
    const ivy = criarGuia('ivy', { lado: 'esquerda', rosto: true });
    let vivo = true;

    const caminho = el('div.trilha-caminho');
    const svgNS = 'http://www.w3.org/2000/svg';
    const linha = document.createElementNS(svgNS, 'svg');
    linha.classList.add('trilha-linha');
    caminho.append(linha);

    let alvoProximo = null;
    const bolinhas = estados.map(({ nivel, estrelas, estado }) => {
      const i = nivel.indice;
      const b = el('button.bolinha', { type: 'button', classe: nivel.surpresa ? `${estado} surpresa` : estado, 'aria-label': `Nível ${i + 1}${nivel.nome ? ': ' + nivel.nome : ''}`, dados: { nivel: String(i + 1), estado } },
        el('div.bolinha-disco', estado === 'clube' ? el('span.bolinha-cadeado', { html: icone('cadeado') }) : nivel.surpresa ? el('span.bolinha-cadeado', { html: icone('presente') }) : el('span.bolinha-numero', String(i + 1))),
        el('div.bolinha-estrelas', { html: [0, 1, 2].map((k) => icone(k < estrelas ? 'estrela' : 'estrelaVazia')).join('') }),
      );
      if (estado === 'proximo') alvoProximo = b;
      aoTocar(b, () => {
        if (estado === 'clube') { fx.balancar(b); pedirAdulto(ivy, { item: { nome: 'rodada', params: { jogo: jogoId, nivel: nivel.id } }, onde: { nome: 'trilha', params: { jogo: jogoId } } }); return; }
        if (estado === 'fechado') { fx.balancar(b); ivy.dizer(FALAS.nivelFechado); fx.pulsar(alvoProximo); return; }
        fx.pular(b.firstChild);
        ir('rodada', { jogo: jogoId, nivel: nivel.id });
      }, { som: estado === 'clube' || estado === 'fechado' ? 'cadeado' : 'pop' });
      caminho.append(b);
      return b;
    });
    if (alvoProximo) alvoProximo.classList.add('fx-pulsar');

    // posiciona as bolinhas em zigue-zague e desenha a trilha
    function arrumar() {
      const W = caminho.clientWidth;
      if (!W) return;
      // celular deitado (área baixa): bolinhas um pouco menores e fileiras mais juntas, para caberem
      // mais níveis à vista
      const baixa = (caminho.parentElement?.clientHeight || 999) < 420;
      const tam = Math.max(78, Math.min(baixa ? 88 : 104, W / 5));
      // folga nos lados para a curva que desce de uma fileira para a outra não sair da tela
      const folga = Math.round(tam * 0.3);
      const util = W - 2 * folga;
      const cols = Math.max(3, Math.min(6, Math.floor((util - 20) / (tam * 1.3))));
      const passoX = (util - tam) / (cols - 1 || 1);
      const passoY = tam * (baixa ? 1.45 : 1.55);
      const pts = [];
      bolinhas.forEach((b, i) => {
        const linhaN = Math.floor(i / cols);
        let col = i % cols;
        if (linhaN % 2 === 1) col = cols - 1 - col;
        const ondinha = Math.sin(i * 1.3) * tam * 0.12;
        const x = folga + col * passoX + tam / 2;
        const y = linhaN * passoY + tam / 2 + 12 + ondinha;
        b.style.width = b.style.height = `${tam}px`;
        b.style.left = `${x - tam / 2}px`;
        b.style.top = `${y - tam / 2}px`;
        pts.push([x, y]);
      });
      const H = (Math.ceil(bolinhas.length / cols)) * passoY + 40;
      caminho.style.height = `${H}px`;
      linha.setAttribute('viewBox', `0 0 ${W} ${H}`);
      linha.setAttribute('width', W); linha.setAttribute('height', H);
      let d = `M ${pts[0][0]} ${pts[0][1]}`;
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
        if (Math.abs(y1 - y0) > passoY * 0.5) {
          const lado = x1 > W / 2 ? 1 : -1;
          d += ` C ${x0 + lado * tam} ${y0}, ${x1 + lado * tam} ${y1}, ${x1} ${y1}`;
        } else {
          const mx = (x0 + x1) / 2;
          d += ` Q ${mx} ${(y0 + y1) / 2 + (i % 2 ? 18 : -18)} ${x1} ${y1}`;
        }
      }
      linha.innerHTML = `<path d="${d}" class="trilha-borda"/><path d="${d}" class="trilha-areia"/><path d="${d}" class="trilha-pontos"/>`;
    }
    const ro = new ResizeObserver(() => arrumar());
    ro.observe(caminho);

    const voltar = botao({ icone: 'voltar', classe: 'redondo branco', rotulo: 'Voltar', aoTocar: () => ir('casa', { grupo: grupoDoJogo(jogoId) }) });
    const area = el('div.trilha-area.rolavel', caminho);
    const tela = el('div.trilha',
      el('div.trilha-fundo'),
      el('div.barra-tela', voltar,
        el('div.trilha-titulo', el('div.trilha-titulo-icone', { html: iconeIlha(jogoId) }), el('h1.titulo-tela', jogo.nome || meta.nome)),
        el('div.trilha-ivy', ivy.el)),
      area,
    );
    // propriedade personalizada precisa de setProperty (Object.assign em style a ignora)
    tela.style.setProperty('--cor-jogo', jogo.cor || meta.cor || '#FFC93C');

    return {
      el: tela,
      async aoMostrar() {
        som.musica(true);
        arrumar();
        bolinhas.forEach((b, i) => fx.entrar(b, Math.min(i, 14) * 25));
        if (alvoProximo) {
          await esperar(150);
          const r = alvoProximo.getBoundingClientRect(), ra = area.getBoundingClientRect();
          if (r.bottom > ra.bottom - 20) area.scrollTop += r.top - ra.top - ra.height / 3;
        }
        ivy.instrucao(FALAS.trilhaInstrucao);
        await esperar(500);
        if (vivo) ivy.dizer(FALAS.trilhaInstrucao);
      },
      voltar: () => ir('casa', { grupo: grupoDoJogo(jogoId) }),
      destruir() { vivo = false; ro.disconnect(); ivy.destruir(); },
    };
  },
};
