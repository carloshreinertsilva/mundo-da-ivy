// Recompensa: estrelas caindo uma a uma, confete, Amora comemorando, progresso do pacotinho,
// abertura do pacotinho (figurinha nova), baú da aventura e botões só com ícones: de novo / próximo / casa.

import { grupoDoJogo } from '../jogos/registro.js';
import { CONFIG } from '../../config.js';
import { store } from '../core/store.js';
import { el, aoTocar, botao, esperar } from '../core/ui.js';
import { criarGuia } from '../core/guia.js';
import { ir } from '../core/navegacao.js';
import { som } from '../core/som.js';
import { fx } from '../core/fx.js';
import { icone } from '../core/icones.js';
import { pedirAdulto } from '../core/clube.js';
import { abrirPacotinho, pacotinho } from '../core/figurinhas.js';
import { bauDisponivel, abrirBau } from '../core/diario.js';
import { imagemArte, rotuloArte } from '../core/recursos.js';
import { proximo as proximoDesenho } from '../dados/filmoteca.js';
import { FALAS, umaDe } from '../dados/falas.js';

export default {
  criar(p) {
    const amora = criarGuia('amora', { lado: 'cima' });
    const ivy = criarGuia('ivy', { lado: 'cima' });
    let vivo = true;

    // estrelas
    const slots = [0, 1, 2].map(() => el('div.rec-estrela', { html: icone('estrelaVazia') }));
    const estrelasEl = el('div.rec-estrelas', slots);

    // pacotinho
    const N = CONFIG.estrelasPorPacotinho;
    const bolinhasPac = Array.from({ length: N }, () => el('div.pac-ponto'));
    const pacote = el('button.pacote', { type: 'button', 'aria-label': 'Abrir pacotinho' },
      el('div.pacote-desenho', { html: svgPacote() }));
    const pacoteInfo = el('div.rec-pacotinho', el('div.pac-pontos', bolinhasPac), pacote);
    const revelacao = el('div.rec-revelacao');
    aoTocar(revelacao, () => revelacao.classList.remove('visivel'), { som: null });

    function desenharPontos(n) {
      bolinhasPac.forEach((b, i) => b.classList.toggle('cheio', i < n));
    }
    // mostra o progresso de antes da rodada e anima até o atual
    const antes = p.pacotinhoAntes ?? 0;
    desenharPontos(antes);

    function atualizarPacote() {
      const pend = pacotinho().pendentes;
      pacote.classList.toggle('pronto', pend > 0);
      pacote.dataset.pendentes = String(pend);
      pacote.classList.toggle('oculto', pend <= 0);
    }
    atualizarPacote();
    pacote.classList.add('oculto');

    let abrindo = false;
    aoTocar(pacote, async () => {
      if (abrindo) return;
      const f = abrirPacotinho();
      if (!f) return;
      abrindo = true;
      pacote.classList.add('abrindo');
      som.tocar('abrir');
      await esperar(550);
      if (!vivo) return;
      pacote.classList.remove('abrindo');
      mostrarFigurinha(f, f.nova ? FALAS.figurinhaNova : FALAS.figurinhaRepetida);
      atualizarPacote();
      abrindo = false;
    }, { som: 'pop' });

    function mostrarFigurinha(f, frase) {
      revelacao.innerHTML = '';
      const carta = el('div.figurinha-grande', { classe: f.brilhante ? 'brilhante' : '' }, imagemArte(f.nome));
      revelacao.append(el('div.rec-figurinha', carta, el('div.rec-figurinha-nome', maiuscula(rotuloArte(f.nome)))));
      revelacao.classList.add('visivel');
      const r = carta.getBoundingClientRect();
      fx.confete(r.left + r.width / 2, r.top + r.height / 2, { quantidade: 70 });
      fx.estrelas(carta, { quantidade: 8 });
      amora.comemorar();
      ivy.dizer(`${frase} ${maiuscula(rotuloArte(f.nome))}!`);
    }

    // baú da aventura
    const bau = el('button.bau', { type: 'button', 'aria-label': 'Abrir baú', classe: 'oculto' }, el('div', { html: icone('bau') }));
    aoTocar(bau, async () => {
      const r = abrirBau();
      if (!r) return;
      bau.classList.add('abrindo');
      som.tocar('abrir');
      await esperar(500);
      if (!vivo) return;
      bau.classList.add('oculto');
      mostrarFigurinha(r.figurinha, 'Figurinha brilhante!');
      await esperar(1800);
      if (vivo) { som.tocar('flor'); ivy.dizer(FALAS.florNova); }
    }, { som: 'pop' });

    // botões
    const deNovo = botao({ icone: 'denovo', classe: 'redondo grande ceu', rotulo: 'De novo', aoTocar: () => ir('rodada', { jogo: p.jogo, nivel: p.nivelId, origem: p.origem, desenho: p.desenho }) });
    const casa = botao({ icone: 'casa', classe: 'redondo grande rosa', rotulo: 'Casa', aoTocar: () => ir('casa', p.origem === 'aventura' ? {} : { grupo: p.origem === 'cineminha' ? 'brincar' : grupoDoJogo(p.jogo) }) });
    let proximo = null;
    if (p.tipo !== 'livre' && p.proximo && p.origem !== 'aventura') {
      const travado = p.proximo.estado === 'clube';
      proximo = botao({ icone: 'proximo', classe: `redondo enorme grama ${travado ? 'travado' : ''}`, rotulo: 'Próximo', aoTocar: () => {
        if (travado) { pedirAdulto(ivy, { item: { nome: 'rodada', params: { jogo: p.jogo, nivel: p.proximo.id } }, onde: { nome: 'trilha', params: { jogo: p.jogo } } }); return; }
        ir('rodada', { jogo: p.jogo, nivel: p.proximo.id });
      } });
      if (travado) proximo.insertAdjacentHTML('beforeend', `<span class="selo-cadeado">${icone('cadeado')}</span>`);
    }
    if (p.origem === 'aventura') {
      // na aventura, o "próximo" leva de volta à casa (próxima missão)
      proximo = botao({ icone: 'proximo', classe: 'redondo enorme grama', rotulo: 'Próxima missão', aoTocar: () => ir('casa') });
    }
    if (p.origem === 'cineminha') {
      // veio de um desenho: o verde leva ao próximo desenho
      const d = proximoDesenho(p.desenho);
      proximo = botao({ icone: 'proximo', classe: 'redondo enorme grama', rotulo: 'Próximo desenho', aoTocar: () => ir('cineminha', { desenho: d?.id }) });
    }
    const botoes = el('div.rec-botoes', deNovo, proximo, casa);

    const tela = el('div.recompensa',
      el('div.rec-fundo'),
      el('div.rec-raios'),
      el('div.rec-layout',
        el('div.rec-centro', el('h1.titulo-tela.rec-titulo', umaDe(FALAS.parabens)), estrelasEl, el('div.rec-premios', pacoteInfo, bau), revelacao),
        el('div.rec-turma', el('div.rec-amora', amora.el), el('div.rec-ivy', ivy.el)),
        botoes,
      ),
    );

    return {
      el: tela,
      async aoMostrar() {
        som.musica(false);
        await esperar(350);
        // estrelas caindo uma a uma
        for (let i = 0; i < 3 && vivo; i++) {
          if (i < p.estrelas) {
            slots[i].innerHTML = icone('estrela');
            slots[i].classList.add('caiu');
            som.tocar('estrela');
            const r = slots[i].getBoundingClientRect();
            fx.confete(r.left + r.width / 2, r.top + r.height / 2, { quantidade: 24 });
          }
          await esperar(430);
        }
        if (!vivo) return;
        som.tocar('vitoria');
        som.tocar('latido', 0.5);
        fx.chuva({ quantidade: 110 });
        amora.comemorar();
        setTimeout(() => vivo && ivy.comemorar(), 180);
        ivy.dizer(umaDe(FALAS.parabens));
        // pontinhos do pacotinho enchendo
        let n = antes;
        for (let k = 0; k < p.estrelas && vivo; k++) {
          await esperar(260);
          n++;
          if (n >= N) {
            desenharPontos(N);
            await esperar(300);
            n = 0;
          }
          desenharPontos(n);
          som.tocar('pop');
        }
        if (!vivo) return;
        atualizarPacote();
        if (pacotinho().pendentes > 0) {
          fx.entrar(pacote);
          await ivy.dizer(FALAS.pacotinho);
        }
        if (vivo && p.aventuraCompleta && bauDisponivel()) {
          bau.classList.remove('oculto');
          fx.entrar(bau);
          bau.classList.add('fx-pulsar');
          ivy.dizer(FALAS.bau);
        }
        if (vivo && proximo) fx.pulsar(proximo);
      },
      destruir() { vivo = false; amora.destruir(); ivy.destruir(); },
    };
  },
};

const maiuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);

function svgPacote() {
  const A = '#3B2440';
  return `<svg viewBox="0 0 100 120">
    <path d="M14 14 L86 14 L82 108 L18 108 Z" fill="#F0508A" stroke="${A}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M14 14 L22 6 L30 14 L38 6 L46 14 L54 6 L62 14 L70 6 L78 14 L86 6 L86 14 Z" fill="#FFC93C" stroke="${A}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M18 100 L26 108 L34 100 L42 108 L50 100 L58 108 L66 100 L74 108 L82 100" fill="none" stroke="${A}" stroke-width="3"/>
    <circle cx="50" cy="56" r="22" fill="#fff" stroke="${A}" stroke-width="4"/>
    <path d="M50 40 L54.6 50 L65.6 51.2 L57.4 58.6 L59.8 69.4 L50 63.8 L40.2 69.4 L42.6 58.6 L34.4 51.2 L45.4 50 Z" fill="#FFC93C" stroke="${A}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M24 26 L30 92" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".45"/>
  </svg>`;
}
