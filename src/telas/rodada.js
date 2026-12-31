// Rodada: barra de topo (voltar, barrinha de progresso, Ivy pequena tocável), monta o `ctx`
// e chama jogo.criar(ctx). Ao concluir, registra estrelas, pacotinho, aventura e jardim
// e mostra a recompensa.

import { store } from '../core/store.js';
import { el, botao } from '../core/ui.js';
import { criarGuia } from '../core/guia.js';
import { ir } from '../core/navegacao.js';
import { som } from '../core/som.js';
import { voz } from '../core/voz.js';
import { fx } from '../core/fx.js';
import { criarRng } from '../core/rng.js';
import { clubeAtivo, nivelGratis, pedirAdulto } from '../core/clube.js';
import { arteURL, artigoArte } from '../core/recursos.js';
import { ganharEstrelas } from '../core/figurinhas.js';
import { anotarRespostas, anotarRodada, fracos } from '../core/aprendizado.js';
import { registrarConclusao, registrarDiaJogado } from '../core/diario.js';
import { FALAS } from '../dados/falas.js';
import { carregarJogo, niveisDe, grupoDoJogo } from '../jogos/registro.js';
import { estadosDosNiveis } from './trilha.js';

const DEBUG = new URLSearchParams(location.search).has('debug');
const MOTIVO_MUSICA = 'rodada';

export function acharNivel(niveis, nivel) {
  if (nivel === undefined || nivel === null) return niveis[0];
  const porId = niveis.find((n) => String(n.id) === String(nivel));
  if (porId) return porId;
  const num = Number(nivel);
  if (Number.isInteger(num) && num >= 1) return niveis[num - 1] || null;
  return null;
}

/** todos os textos de uma lista de falas, por mais funda que ela seja */
function frasesDe(v) {
  if (typeof v === 'string') return [v];
  return v && typeof v === 'object' ? Object.values(v).flatMap(frasesDe) : [];
}

export default {
  async criar(params) {
    const { jogo: jogoId, nivel: nivelParam, origem = 'trilha' } = params;
    const jogo = await carregarJogo(jogoId);
    if (!jogo) throw new Error('jogo indisponível: ' + jogoId);
    const faixa = store.faixa() ?? 0;
    const niveis = niveisDe(jogo, faixa);
    const nivel = jogo.nivelAvulso?.(nivelParam, faixa) || acharNivel(niveis, nivelParam)
      || (origem === 'cineminha' ? niveis[0] : null); // convite de desenho para um nível que esta idade não tem: começa do começo
    if (!nivel) throw new Error(`nível ${nivelParam} não existe em ${jogoId}`);

    // o balão da Ivy nunca cobre a barra de progresso: começa abaixo (ou depois) dela
    const ivy = criarGuia('ivy', { lado: 'esquerda', rosto: true, limites: () => {
      const b = progresso.getBoundingClientRect();
      if (!b.height) return null;
      const v = voltar.getBoundingClientRect();
      return b.top > v.top ? { esquerda: b.right + 12 } : { topo: b.bottom + 8 }; // ao lado do Voltar (tela baixa) ou em cima
    } });
    let instancia = null;
    let concluido = false;
    let vivo = true;
    let tratadorVoltar = null; // ctx.aoVoltar(fn)
    const destino = jogo.tipo === 'livre' ? 'casa' : 'trilha';

    const preenchido = el('div.progresso-cheio');
    const progresso = el('div.progresso', preenchido);
    let saindo = false;     // pediu para sair: nada mais leva a criança para outra tela
    let completa = false;   // barrinha cheia: a criança já fez tudo, falta só a festa
    function sair() {
      if (!vivo || saindo) return;
      saindo = true;
      if (completa && !concluido && jogo.tipo !== 'livre') registrar(3); // saiu durante a festa: as estrelas são dela
      if (origem === 'aventura') ir('casa');
      else if (origem === 'cineminha') ir('cineminha', { desenho: params.desenho });
      else if (destino === 'casa') ir('casa', { grupo: grupoDoJogo(jogoId) });
      else ir('trilha', { jogo: jogoId });
    }
    /** Voltar da barra (e voltar do Android): o jogo pode tratar antes (ex.: Colorir volta da mesa à estante) */
    function voltarPedido() {
      if (!vivo || saindo) return;
      if (tratadorVoltar && !concluido) {
        try { if (tratadorVoltar() === true) return; } catch (e) { console.error('[rodada] aoVoltar', e); }
      }
      sair();
    }
    const voltar = botao({ icone: 'voltar', classe: 'redondo branco', rotulo: 'Voltar', aoTocar: voltarPedido });
    voltar.dataset.voltar = '';
    const palco = el('div.palco');
    const tela = el('div.rodada', { estilo: { '--cor-jogo': jogo.cor || '#FFC93C' }, dados: { jogo: jogoId, nivel: nivel.id } },
      el('div.rodada-fundo'),
      el('div.rodada-topo', el('div.rodada-progresso', progresso), voltar, el('div.rodada-ivy', ivy.el)),
      palco,
    );

    // bloqueio do Clube (a trilha já impede; aqui é defesa para links diretos / aventura)
    const bloqueado = !nivelGratis(nivel.indice) && !clubeAtivo() && !DEBUG;

    const notas = []; // respostas desta rodada, guardadas de uma vez (fim da rodada ou saída no meio)
    function guardarNotas() { if (notas.length) anotarRespostas(faixa, notas.splice(0)); }

    /** guarda estrelas, pacotinho, jardim e missão; devolve o que a tela das estrelas mostra */
    function registrar(estrelas) {
      concluido = true;
      estrelas = Math.max(1, Math.min(3, Math.round(estrelas) || 1));
      guardarNotas();
      anotarRodada(jogoId, faixa, nivel.id, estrelas);
      const { anterior, melhor } = store.registrarEstrelas(jogoId, faixa, nivel.id, estrelas);
      const pacotinhoAntes = store.estado.pacotinho.estrelas;
      const novosPacotes = ganharEstrelas(estrelas);
      const florNova = registrarDiaJogado();
      const av = registrarConclusao(jogoId, nivel.id, { livre: jogo.tipo === 'livre' });
      const prox = nivel.avulso ? null : estadosDosNiveis(jogoId, niveisDe(jogo, faixa), faixa)[nivel.indice + 1] || null;
      return {
        jogo: jogoId, nivelId: nivel.id, indice: nivel.indice, estrelas, anterior, melhor,
        pacotinhoAntes, novosPacotes, florNova, missao: av.missao, aventuraCompleta: av.completaAgora,
        proximo: prox ? { id: prox.nivel.id, estado: prox.estado } : null,
        origem, desenho: params.desenho, tipo: jogo.tipo || 'rodada',
      };
    }

    const ctx = {
      palco,
      nivel,
      faixa,
      jogoId,
      debug: DEBUG,
      rng: criarRng(DEBUG && new URLSearchParams(location.search).get('semente') || `${Date.now()}:${jogoId}:${nivel.id}`),
      som,
      voz: {
        falar: (texto, opcoes) => voz.falar(texto, { quem: 'ivy', ...opcoes }),
        parar: () => voz.parar(),
        /** baixa antes as gravações que o jogo já sabe que vai usar — ver voz.js */
        adiantar: (textos, opcoes) => voz.adiantar(textos, opcoes),
        /** espera a Ivy terminar de falar (voz desligada: resolve na hora) — ver voz.js */
        terminar: (max) => voz.terminar(max),
        get falando() { return voz.falando; },
        get ligada() { return voz.ligada; },
      },
      guia: ivy,
      fx,
      progresso(feitos, total) {
        const p = total ? Math.max(0, Math.min(1, feitos / total)) : 0;
        preenchido.style.width = `${p * 100}%`;
        progresso.dataset.feitos = String(feitos);
        progresso.dataset.total = String(total);
        completa = total > 0 && feitos >= total;
      },
      /** 1 por desafio: { hab, item?, certo (na 1ª tentativa), troca? } — ver core/aprendizado.js */
      anotar(nota) { notas.push(nota); },
      /** itens em que a criança ainda tropeça nesta habilidade (ex.: letras), para aparecerem mais */
      fracos: (hab) => fracos(hab, faixa),
      async concluir({ estrelas = 3, extra = null } = {}) {
        if (concluido || !vivo || saindo) return;
        // guarda já: o Voltar sai na hora, a qualquer momento, sem perder as estrelas
        const resultado = registrar(estrelas);
        // a última frase da rodada termina antes da tela das estrelas
        await voz.terminar();
        if (vivo && !saindo) ir('recompensa', { ...resultado, extra });
      },
      arte: (nome) => arteURL(nome),
      artigo: (nome) => artigoArte(nome),
      salvar: (chave, valor) => store.salvarJogo(jogoId, chave, valor),
      ler: (chave) => store.lerJogo(jogoId, chave),
      chaves: (prefixo = '') => store.chavesDoJogo(jogoId, prefixo),
      /** fn() é chamada ao tocar em Voltar; devolvendo true, a rodada NÃO sai (o jogo tratou). null desfaz */
      aoVoltar(fn) { tratadorVoltar = typeof fn === 'function' ? fn : null; },
      /** false: pausa a música de fundo do app enquanto o jogo quiser; true: devolve. Sempre volta ao sair */
      musicaDeFundo(ligada = true) {
        if (ligada) som.retomarMusica(MOTIVO_MUSICA); else som.suspenderMusica(MOTIVO_MUSICA);
      },
      /** esconde (ou mostra de novo, com false) a barrinha de progresso do topo */
      ocultarProgresso(ocultar = true) { tela.classList.toggle('sem-progresso', ocultar !== false); },
    };

    return {
      el: tela,
      aoMostrar() {
        som.musica(false);
        ctx.progresso(0, 1);
        voz.adiantar([FALAS.acertos, FALAS.quase, FALAS.dica, FALAS.parabens, FALAS.pacotinho, frasesDe(jogo.falas)]);
        if (bloqueado) {
          // liberando, volta para este mesmo nível; sem liberar, o Voltar dos pais leva para a trilha
          pedirAdulto(ivy, { item: { nome: 'rodada', params }, onde: { nome: 'trilha', params: { jogo: params.jogo } } });
          return;
        }
        try {
          instancia = jogo.criar(ctx) || null;
        } catch (e) {
          console.error(`[rodada] erro ao criar o jogo ${jogoId}`, e);
          palco.append(el('div.palco-erro', 'Ops! Essa brincadeira teve um probleminha.'));
          setTimeout(() => vivo && ir('casa'), 2500);
        }
      },
      voltar: voltarPedido,
      destruir() {
        vivo = false;
        guardarNotas();
        try { instancia?.destruir?.(); } catch (e) { console.error('[rodada] destruir', e); }
        som.retomarMusica(MOTIVO_MUSICA); // mesmo que o jogo esqueça
        ivy.destruir();
      },
    };
  },
};
