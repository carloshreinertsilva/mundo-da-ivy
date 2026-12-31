// Estado persistido do app (localStorage, chave única versionada, com migração).
//
// API:
//   store.estado                      -> objeto do estado (leia à vontade; para mudar use store.mudar)
//   store.mudar(fn, motivo?)          -> fn(estado) altera; salva e avisa os ouvintes
//   store.ouvir(fn)                   -> fn(estado, motivo); devolve função que cancela
//   store.faixa()                     -> 0, 1, 2 (ou null antes das boas-vindas)
//   store.estrelas(jogo, faixa, nivelId)            -> 0..3 (melhor resultado)
//   store.registrarEstrelas(jogo, faixa, nivelId, n) -> { anterior, melhor }
//   store.lerJogo(jogo, chave) / store.salvarJogo(jogo, chave, valor)   (armazenamento próprio de cada jogo)
//   store.todosDoJogo(jogo)          -> objeto com tudo que o jogo salvou
//   store.chavesDoJogo(jogo, prefixo?) -> chaves salvas pelo jogo
//   store.zerar()                    -> apaga estado, dados dos jogos e galeria (tudo com o prefixo da chave)
// Salvar nunca lança exceção: com o armazenamento cheio, salvarJogo devolve false.
// Datas: hojeISO() usa a data local (pode ser trocada na depuração com definirHoje).

import { CONFIG } from '../../config.js';

const CHAVE = CONFIG.chaveArmazenamento;
const VERSAO = 1;
const PREFIXO_JOGO = CHAVE + '.jogo.';

function padrao() {
  return {
    versao: VERSAO,
    criadoEm: Date.now(),
    perfil: { faixa: null, nome: '' },
    // estrelas[jogo][faixa][nivelId] = 1..3
    estrelas: {},
    // figurinhas[nome] = { qtd, brilhante, em }
    figurinhas: {},
    pacotinho: { estrelas: 0, pendentes: 0 },
    // jardim: [{ data: 'AAAA-MM-DD', especial: bool }]
    jardim: [],
    aventura: { data: '', missoes: [], feitas: [], bauAberto: false },
    tempo: { data: '', segundos: 0, extraMin: 0 },
    // o que acerta de primeira, por faixa e habilidade (formato em aprendizado.js)
    aprendizado: { habs: {}, niveis: {}, dias: {} },
    clube: { assinatura: null },
    // Cineminha: vistos[id do desenho] = quantas vezes chegou ao fim
    // catalogo: desenhos novos que chegaram pela internet (dados/filmoteca.js)
    cineminha: { vistos: {}, catalogo: [] },
    // Historinhas: lidas[id] = vezes; dias[data] = id. Juntinhos: feitas[data] = id da missão
    historinhas: { lidas: {}, dias: {} },
    juntinhos: { feitas: {} },
    // voz: síntese de fala do aparelho (experimental, desligada por padrão; a interação é por balões)
    // soWifi: baixar desenhos só no Wi-Fi
    config: { som: true, musica: true, voz: true, soWifi: true, limiteMin: CONFIG.limitePadraoMin },
    ultimo: { jogo: null },
  };
}

// ---------------- data local (com troca para depuração) ----------------
let hojeForcado = null;
export function definirHoje(iso) { hojeForcado = iso || null; }
export function hojeISO() {
  if (hojeForcado) return hojeForcado;
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// ---------------- armazenamento com fallback em memória ----------------
const memoria = new Map();
// Só cai na memória se o localStorage for INACESSÍVEL (modo privado antigo, WebView sem armazenamento).
// Não testa com setItem: com o armazenamento CHEIO a escrita falha, e cair na memória faria o app
// "esquecer" todo o progresso já salvo (lido de um Map vazio).
const ls = (() => {
  try {
    const l = window.localStorage;
    if (!l) return null;
    l.getItem('__ivy_teste__');
    return l;
  } catch { return null; }
})();
function lerBruto(chave) {
  try { return ls ? ls.getItem(chave) : (memoria.get(chave) ?? null); } catch { return memoria.get(chave) ?? null; }
}
function gravarBruto(chave, valor) {
  try {
    if (ls) ls.setItem(chave, valor); else memoria.set(chave, valor);
    return true;
  } catch (e) {
    console.warn('[store] não consegui salvar', chave, e?.name);
    return false;
  }
}
function apagarBruto(chave) { try { if (ls) ls.removeItem(chave); } catch {} memoria.delete(chave); }
function todasAsChaves() {
  if (!ls) return [...memoria.keys()];
  const r = [];
  for (let i = 0; i < ls.length; i++) r.push(ls.key(i));
  return r;
}

// ---------------- migração ----------------
// Cada entrada leva o estado da versão i para a versão i+1.
const MIGRACOES = {
  // 1: (e) => { ...; e.versao = 2; return e; },
};

function completar(alvo, base) {
  // preenche campos que faltam (estado antigo) sem apagar o que existe
  for (const k of Object.keys(base)) {
    if (!(k in alvo) || alvo[k] === undefined) alvo[k] = base[k];
    else if (base[k] && typeof base[k] === 'object' && !Array.isArray(base[k]) &&
             alvo[k] && typeof alvo[k] === 'object' && !Array.isArray(alvo[k]) &&
             Object.keys(base[k]).length) {
      completar(alvo[k], base[k]);
    }
  }
  return alvo;
}

function carregar() {
  let e = null;
  try { e = JSON.parse(lerBruto(CHAVE) || 'null'); } catch { e = null; }
  if (!e || typeof e !== 'object') return padrao();
  let v = e.versao || 1;
  while (v < VERSAO && MIGRACOES[v]) { e = MIGRACOES[v](e); v = e.versao; }
  return completar(e, padrao());
}

let estado = carregar();
const ouvintes = new Set();
let timerSalvar = 0;

// Sem espaço, o progresso vale mais que os desenhos: sai a obra mais antiga da Galeria (de qualquer jogo),
// uma a uma, até caber. Quantas saíram fica em estado.obrasTrocadas, para a Área dos pais contar.
const EH_OBRA = /^galeria\/(\d+)/;
function tirarObraMaisAntiga() {
  let velha = null;
  for (const k of todasAsChaves()) {
    if (!k || !k.startsWith(PREFIXO_JOGO)) continue;
    let dados; try { dados = JSON.parse(lerBruto(k) || '{}') || {}; } catch { continue; }
    for (const c of Object.keys(dados)) {
      const em = Number(EH_OBRA.exec(c)?.[1]);
      if (em && (!velha || em < velha.em)) velha = { k, c, em, dados };
    }
  }
  if (!velha) return false;
  delete velha.dados[velha.c];
  if (!gravarBruto(velha.k, JSON.stringify(velha.dados))) return false;
  estado.obrasTrocadas = (estado.obrasTrocadas || 0) + 1;
  return true;
}
/** grava; sem espaço, abre lugar e tenta de novo. `texto` é função: o estado muda ao abrir lugar */
function gravarComLugar(chave, texto) {
  for (let i = 0; i < 80; i++) {
    if (gravarBruto(chave, texto())) return true;
    if (!tirarObraMaisAntiga()) return false;
  }
  return false;
}

function salvarAgora() {
  clearTimeout(timerSalvar); timerSalvar = 0;
  const ok = gravarComLugar(CHAVE, () => JSON.stringify(estado));
  // nem assim coube: tenta outra vez daqui a pouco (o progresso continua na memória enquanto o app está aberto)
  if (!ok) timerSalvar = setTimeout(salvarAgora, 15000);
  return ok;
}

export const store = {
  get estado() { return estado; },

  mudar(fn, motivo = '') {
    fn(estado);
    salvarAgora();
    for (const o of [...ouvintes]) {
      try { o(estado, motivo); } catch (err) { console.error('[store] ouvinte', err); }
    }
  },

  ouvir(fn) { ouvintes.add(fn); return () => ouvintes.delete(fn); },

  faixa() { return estado.perfil.faixa; },

  estrelas(jogo, faixa, nivelId) {
    return estado.estrelas?.[jogo]?.[faixa]?.[nivelId] || 0;
  },

  registrarEstrelas(jogo, faixa, nivelId, n) {
    const anterior = this.estrelas(jogo, faixa, nivelId);
    const melhor = Math.max(anterior, Math.max(1, Math.min(3, n | 0)));
    this.mudar((e) => {
      e.estrelas[jogo] ??= {};
      e.estrelas[jogo][faixa] ??= {};
      e.estrelas[jogo][faixa][nivelId] = melhor;
      e.ultimo.jogo = jogo;
    }, 'estrelas');
    return { anterior, melhor };
  },

  // ---- armazenamento de cada jogo (chave separada para não pesar o estado principal) ----
  todosDoJogo(jogo) {
    try { return JSON.parse(lerBruto(PREFIXO_JOGO + jogo) || '{}') || {}; } catch { return {}; }
  },
  lerJogo(jogo, chave) {
    const t = this.todosDoJogo(jogo);
    return chave in t ? t[chave] : null;
  },
  /** chaves salvas pelo jogo (opcionalmente só as que começam com `prefixo`), em ordem alfabética */
  chavesDoJogo(jogo, prefixo = '') {
    return Object.keys(this.todosDoJogo(jogo)).filter((k) => k.startsWith(String(prefixo || ''))).sort();
  },
  /** devolve false (sem exceção) se o armazenamento estiver cheio; nesse caso nada muda */
  salvarJogo(jogo, chave, valor) {
    const t = this.todosDoJogo(jogo);
    if (valor === null || valor === undefined) delete t[chave]; else t[chave] = valor;
    let ok = gravarBruto(PREFIXO_JOGO + jogo, JSON.stringify(t));
    // Desenhar e Colorir cuidam do próprio espaço (e avisam a criança); nos outros jogos, abre lugar aqui
    if (!ok && !['desenhar', 'colorir'].includes(jogo)) ok = gravarComLugar(PREFIXO_JOGO + jogo, () => JSON.stringify(t));
    for (const o of [...ouvintes]) { try { o(estado, 'jogo:' + jogo); } catch {} }
    return ok;
  },
  jogosComDados() {
    return todasAsChaves().filter((k) => k && k.startsWith(PREFIXO_JOGO)).map((k) => k.slice(PREFIXO_JOGO.length));
  },

  zerar() {
    for (const k of todasAsChaves()) if (k && k.startsWith(CHAVE)) apagarBruto(k);
    memoria.clear();
    estado = padrao();
    this.mudar(() => {}, 'zerar');
  },
};
