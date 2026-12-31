// Inicialização do Mundo da Ivy: trava gestos do navegador, carrega recursos, registra telas,
// liga o descanso, expõe a depuração (?debug) e abre a primeira tela.
//
// Parâmetros de URL:
//   ?mudo                      sem som, sem música e sem voz (o balão continua aparecendo)
//   ?debug                     window.__ivy = { store, ir, concluirNivel, dia, liberarTudo, zerar, ... }
//   ?jogo=numeros&nivel=3&faixa=1   abre direto a rodada do nível 3 (1 = primeiro) na faixa 1
//   ?abertura                  mostra a tela de abertura mesmo com ?debug (sem ?debug ela sempre aparece)

import { store, definirHoje, hojeISO } from './core/store.js';
import { som } from './core/som.js';
import { voz } from './core/voz.js';
import { registrarTelas, ir, telaAtual, aoTrocarTela, voltarTela } from './core/navegacao.js';
import { fecharCamadaDoTopo } from './core/ui.js';
import { carregarRecursos, precarregarPersonagens } from './core/recursos.js';
import { pacotes } from './core/pacotes.js';
import { iniciarDescanso, telaBoaNoite, jaAmanheceu } from './core/descanso.js';
import { carregarTodos, carregarJogo, niveisDe } from './jogos/registro.js';
import { registrarDiaJogado } from './core/diario.js';
import { ganharEstrelas } from './core/figurinhas.js';

import abertura from './telas/abertura.js';
import boasvindas from './telas/boasvindas.js';
import casa from './telas/casa.js';
import trilha from './telas/trilha.js';
import rodada from './telas/rodada.js';
import recompensa from './telas/recompensa.js';
import album from './telas/album.js';
import jardim from './telas/jardim.js';
import galeria from './telas/galeria.js';
import pais from './telas/pais.js';
import cineminha from './telas/cineminha.js';
import historinhas from './telas/historinhas.js';
import juntinhos from './telas/juntinhos.js';

const params = new URLSearchParams(location.search);
const DEBUG = params.has('debug');

// ?medir: medidor de resposta ao toque para testar no celular de verdade (só observa)
if (params.has('medir')) sessionStorage.setItem('medir', '1');
if (sessionStorage.getItem('medir')) import('./core/medidor.js').then((m) => m.iniciarMedidor()).catch(() => {});

// ---------- trava gestos do navegador (zoom, menu de contexto, seleção, rolagem elástica) ----------
function travarGestos() {
  const impedir = (e) => e.preventDefault();
  document.addEventListener('contextmenu', impedir);
  document.addEventListener('gesturestart', impedir);
  document.addEventListener('gesturechange', impedir);
  document.addEventListener('selectstart', (e) => { if (!e.target.closest?.('input, textarea')) e.preventDefault(); });
  document.addEventListener('dblclick', impedir, { passive: false });
  document.addEventListener('touchmove', (e) => {
    if (e.touches.length > 1) { e.preventDefault(); return; }
    // .rola-dedo: área que rola com o dedo sem herdar o estilo de .rolavel (ex.: ilhas da casa, que rolam na horizontal deitado)
    if (!e.target.closest?.('.rolavel, .rola-dedo')) e.preventDefault();
  }, { passive: false });
  document.addEventListener('wheel', (e) => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && ['+', '-', '=', '0'].includes(e.key)) e.preventDefault();
  });
  // primeiro toque destrava o áudio (iOS)
  const destravar = () => { som.destravar(); voz.destravar(); };
  // pointerup/touchend também: no celular, só o fim do toque conta como gesto para liberar o áudio
  for (const ev of ['pointerdown', 'pointerup', 'touchend', 'click']) document.addEventListener(ev, destravar, { capture: true, passive: true });
}

// ---------- música de fundo: contexto por tela e "ducking" enquanto alguém fala ----------
const MUSICA_DA_TELA = {
  abertura: null, boasvindas: 'menu', casa: 'menu', trilha: 'menu', album: 'menu', jardim: 'menu', galeria: 'menu',
  rodada: 'jogo', recompensa: 'festa', boanoite: 'descanso', pais: null, cineminha: null, historinhas: null, juntinhos: 'menu',
};
function ligarMusica() {
  aoTrocarTela((nome) => som.contexto(MUSICA_DA_TELA[nome] ?? null));
  voz.ouvir((ev) => som.abaixarMusica(ev.tipo === 'inicio'));
}

// ---------- botão voltar físico (Android, plugin App do Capacitor) ----------
// Fecha a janela de cima (portão, diálogos); senão a tela volta um passo (rodada → trilha, trilha → casa...).
// Na casa, abertura, boas-vindas e boa-noite não faz nada: o app nunca fecha por um toque sem querer.
function ligarVoltarAndroid() {
  try {
    const App = window.Capacitor?.Plugins?.App;
    if (!App?.addListener) return;
    const r = App.addListener('backButton', () => { if (!fecharCamadaDoTopo()) voltarTela(); });
    r?.catch?.(() => {});
  } catch { /* fora do app nativo */ }
}

// ---------- virada de meia-noite com o app aberto ----------
// Aventura, jardim e tempo de uso são por dia: ao mudar a data, a casa (se estiver aberta) se refaz.
function vigiarVirada() {
  let dia = hojeISO();
  const conferir = () => {
    const agora = hojeISO();
    const t = telaAtual();
    // boa-noite: some quando amanhece (não à meia-noite, para não acordar ninguém)
    if (t?.nome === 'boanoite' && jaAmanheceu()) { dia = agora; ir('casa'); return; }
    if (agora === dia) return;
    dia = agora;
    if (t && ['casa', 'trilha', 'jardim'].includes(t.nome)) ir(t.nome, t.params);
  };
  setInterval(conferir, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) conferir(); });
}

async function iniciar() {
  travarGestos();
  await carregarRecursos();
  await Promise.race([precarregarPersonagens(), new Promise((r) => setTimeout(r, 1500))]);
  carregarTodos(); // começa a buscar os jogos em paralelo
  voz.preparar?.();
  pacotes.preparar(); // o que já foi baixado para este aparelho

  registrarTelas({ abertura, boasvindas, casa, trilha, rodada, recompensa, album, jardim, galeria, cineminha, historinhas, juntinhos, pais, boanoite: telaBoaNoite });
  iniciarDescanso();
  ligarMusica();
  ligarVoltarAndroid();
  vigiarVirada();

  if (DEBUG) expor();

  const jogoDireto = params.get('jogo');
  const faixaParam = params.get('faixa');
  if (faixaParam !== null && ['0', '1', '2'].includes(faixaParam)) {
    store.mudar((e) => { e.perfil.faixa = Number(faixaParam); }, 'perfil');
  }

  if (jogoDireto) {
    if (store.faixa() === null) store.mudar((e) => { e.perfil.faixa = 0; }, 'perfil');
    const n = params.get('nivel');
    await ir('rodada', { jogo: jogoDireto, nivel: n ?? '1', direto: true });
  } else if (!DEBUG || params.has('abertura')) {
    await ir('abertura');
  } else if (store.faixa() === null) {
    await ir('boasvindas');
  } else {
    await ir('casa');
  }
  const c = document.getElementById('carregando');
  c.classList.add('sumir');
  setTimeout(() => c.remove(), 500);
}

function expor() {
  window.__ivy = {
    store,
    ir,
    telaAtual,
    som, voz, pacotes,
    /** registra estrelas num nível como se tivesse jogado. nivel: número (1 = primeiro) ou id */
    async concluirNivel(jogoId, nivel, estrelas = 3) {
      const jogo = await carregarJogo(jogoId);
      const faixa = store.faixa() ?? 0;
      const lista = niveisDe(jogo, faixa);
      const n = typeof nivel === 'number' ? lista[nivel - 1] : lista.find((x) => x.id === nivel);
      if (!n) throw new Error('nível não encontrado: ' + nivel);
      store.registrarEstrelas(jogoId, faixa, n.id, estrelas);
      ganharEstrelas(estrelas);
      registrarDiaJogado();
      return n;
    },
    /** troca a data "de hoje" (AAAA-MM-DD) para testar aventura do dia, jardim e descanso */
    dia(iso) { definirHoje(iso); const t = telaAtual(); if (t) ir(t.nome, t.params); return iso; },
    liberarTudo() { store.mudar((e) => { e.clube.assinatura = { plano: 'depuracao', desde: Date.now(), simulada: true }; }, 'clube'); },
    zerar() { store.zerar(); ir('boasvindas'); },
  };
  console.info('[Mundo da Ivy] depuração ligada: window.__ivy');
}

// site (não o app): guarda o jogo no aparelho para abrir rápido e sem esperar a rede a cada figura
if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.Capacitor) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

iniciar().catch((e) => {
  console.error('[Mundo da Ivy] falha ao iniciar', e);
});
