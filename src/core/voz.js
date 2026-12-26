// Voz dos guias (PLANO §7) — em português e, no jogo Idiomas, em inglês e espanhol.
// Ordem: (1) arquivo pré-gravado listado em assets/voz/indice.json;
//        (2) plugin nativo de TTS (Capacitor TextToSpeech) quando empacotado;
//        (3) speechSynthesis do navegador no idioma da fala (tom mais agudo para a Ivy e o Leleco).
//
// API:
//   await voz.falar(texto, { quem: 'ivy' | 'amora' | 'leleco', lang: 'pt-BR' | 'en' | 'es', sempre })
//        -> resolve ao terminar (nunca trava: tem timeout).
//        lang (padrão pt-BR): 'en'/'en-US' e 'es'/'es-MX'… também valem (só o idioma-base importa).
//        sempre: fala com voz mesmo com a opção "voz do aparelho" desligada. Falas em inglês/espanhol
//        são SEMPRE faladas (no Idiomas o áudio é o conteúdo); em pt-BR vale a opção dos pais.
//        mostrar: texto do balão quando for diferente do falado (raro).
//   voz.adiantar([textos], { quem })  -> baixa já as gravações dessas falas (não toca nada)
//   voz.parar()                 -> cala e esvazia a fila (as promessas pendentes resolvem)
//   voz.ouvir(fn)               -> fn({ tipo: 'inicio' | 'fim', quem, texto, lang, mostrar? }); devolve cancelador
//   voz.falando                 -> booleano
//   voz.ultimaFala(quem)        -> última frase dita por 'ivy' | 'amora' | 'leleco'
//   normalizarFala(texto)       -> chave em pt-BR usada no indice.json
//   chaveFala(texto, lang)      -> chave no indice.json: pt-BR = normalizarFala(texto); outros = "<lang>|" + normalizarFala(texto)
//
// Arquivos gravados (agente Voz): assets/voz/indice.json = { "<chave>": "<caminho relativo a assets/voz/>" }
// (ex.: "en|apple": "en/apple.mp3"). Falas de cada jogo: src/jogos/<id>/falas-voz.json.
//
// Sem voz (pt-BR com a opção desligada, ?mudo, ou nenhum motor disponível) a fala é "silenciosa": espera
// um TEMPO DE LEITURA proporcional ao texto (tempoDeLeitura: ~55 ms por caractere, entre 0,9 e 3,5 s); a boca
// mexe, o balão aparece e quem espera (`await voz.falar(...)`) segue no ritmo de um adulto lendo em voz alta.
//
// "Ivy bilíngue" (Área dos pais, desligada por padrão): quando ligada, a Ivy às vezes completa um elogio ou
// cumprimento em pt-BR com a mesma expressão no idioma escolhido ("Muito bem! Very good!"). Só as frases da
// tabela em src/jogos/idiomas/bilingue.js; o resto não muda.

import { store } from './store.js';
import { som } from './som.js';
import { traducaoBilingue } from '../jogos/idiomas/bilingue.js';

const MUDO = new URLSearchParams(location.search).has('mudo');

const TOM = { ivy: 1.35, amora: 1.05, leleco: 1.7 };
const VELOCIDADE = { ivy: 0.95, amora: 0.95, leleco: 1.1 };
// em outro idioma: um pouco mais devagar (quem aprende precisa ouvir bem) e agudo sem exagero (clareza)
const TOM_ESTRANGEIRO = { ivy: 1.3, amora: 1.1, leleco: 1.4 };
const VELOCIDADE_ESTRANGEIRO = { ivy: 0.88, amora: 0.9, leleco: 0.9 };

// etiquetas preferidas por idioma (a 1ª disponível vence). Espanhol: América Latina primeiro.
const ETIQUETAS = {
  pt: ['pt-BR', 'pt-PT', 'pt'],
  en: ['en-US', 'en-GB', 'en-AU', 'en-CA', 'en'],
  es: ['es-MX', 'es-US', 'es-419', 'es-ES', 'es'],
};
// nomes de vozes que costumam soar bem (femininas/claras); só desempatam dentro do idioma
const PREFERIDAS = {
  pt: /luciana|francisca|female|feminina|maria|vitoria|thalita|google/i,
  en: /samantha|aria|jenny|ana\b|zira|female|google us|google/i,
  es: /paulina|dalia|sabina|monica|mónica|helena|female|google/i,
};

/** idioma-base: 'pt' | 'en' | 'es' (qualquer outro vira o próprio prefixo) */
export function idiomaBase(lang) {
  const b = String(lang || 'pt').toLowerCase().split(/[-_]/)[0];
  return b || 'pt';
}

export function normalizarFala(texto) {
  return String(texto).normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
}

export function chaveFala(texto, lang) {
  const b = idiomaBase(lang);
  return b === 'pt' ? normalizarFala(texto) : `${b}|${normalizarFala(texto)}`;
}

let indice = null;      // { chave: 'arquivo.mp3' }
let carregandoIndice = null;
function carregarIndice() {
  if (indice || carregandoIndice) return carregandoIndice;
  carregandoIndice = fetch('assets/voz/indice.json', { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : {}))
    .catch(() => ({}))
    .then((j) => { indice = j && typeof j === 'object' ? j : {}; return indice; });
  return carregandoIndice;
}

// ---------------- vozes do navegador (carregam de forma assíncrona) ----------------
const temSintese = typeof window !== 'undefined' && 'speechSynthesis' in window;
const vozEscolhida = {}; // base -> SpeechSynthesisVoice | null
let vozesProntas = null;  // Promise que resolve quando a lista de vozes chegou (ou desistiu)

function listaVozes() {
  try { return temSintese ? speechSynthesis.getVoices() || [] : []; } catch { return []; }
}

function escolherVozes() {
  const vozes = listaVozes();
  if (!vozes.length) return false;
  for (const base of Object.keys(ETIQUETAS)) {
    let achada = null;
    for (const etq of ETIQUETAS[base]) {
      const re = new RegExp(`^${etq.replace('-', '[-_]')}`, 'i');
      const desse = vozes.filter((v) => re.test(v.lang || ''));
      if (!desse.length) continue;
      // local (offline) primeiro; depois as de nome preferido
      const locais = desse.filter((v) => v.localService);
      achada = (locais.find((v) => PREFERIDAS[base].test(v.name)) || desse.find((v) => PREFERIDAS[base].test(v.name))
        || locais[0] || desse[0]);
      break;
    }
    vozEscolhida[base] = achada;
  }
  return true;
}

let semVozesAte = 0; // depois de esperar à toa, não espera de novo por um tempo (fala sem atraso)
function esperarVozes(ms = 900) {
  if (!temSintese) return Promise.resolve(false);
  if (listaVozes().length) { escolherVozes(); return Promise.resolve(true); }
  if (Date.now() < semVozesAte) return Promise.resolve(false);
  if (!vozesProntas) {
    vozesProntas = new Promise((resolve) => {
      let feito = false;
      const fim = (ok) => { if (feito) return; feito = true; resolve(ok); };
      try { speechSynthesis.addEventListener?.('voiceschanged', () => fim(escolherVozes())); } catch {}
      setTimeout(() => fim(escolherVozes()), ms);
    }).then((ok) => { if (!ok) { vozesProntas = null; semVozesAte = Date.now() + 20000; } return ok; });
  }
  return vozesProntas;
}
if (temSintese) {
  escolherVozes();
  try { speechSynthesis.addEventListener?.('voiceschanged', escolherVozes); } catch {}
}

// ---------------- fila ----------------
const ouvintes = new Set();
const ultimas = {}; // quem -> última frase que começou a ser dita
function avisar(ev) {
  if (ev.tipo === 'inicio') ultimas[ev.quem] = ev.texto;
  for (const o of [...ouvintes]) { try { o(ev); } catch {} }
}

const fila = [];       // { texto, quem, base, sempre, mostrar, extra?, resolver }
let atual = null;      // item em execução
let audioAtual = null; // a gravação que está tocando: { calar() }
let geracao = 0;       // muda a cada parar(), invalida falas antigas
// o motor de voz do aparelho só é chamado se houver fala nele: cancelar à toa, a cada toque, custa caro no celular
let sinteseEmUso = false, nativoEmUso = false;

function estimarMs(texto) { return Math.min(9000, 600 + String(texto).length * 65); }
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

/** divide a fala nas frases que podem ter sido gravadas separadas: "Isso! Muito bem!" -> ["Isso!", "Muito bem!"] */
export function frasesDaFala(texto) {
  return (String(texto).match(/[^.!?…:]+[.!?…:]*/g) || []).map((f) => f.trim()).filter((f) => normalizarFala(f));
}

// contas do Números, gravadas em dois pedaços: "Quatro balões" + "mais cinco." ("mais cinco?" tem outra entonação)
const PEDACOS = /^(Quanto é .+?|\S+ \S+) ((?:mais|menos) .+|com .+ em cada.*)$/;

/** arquivos, em ordem, que formam a frase na voz de `quem` (um, ou dois pedaços); null se faltar algum */
function arquivosDaFrase(frase, quem) {
  const inteira = indice[`${quem}@${normalizarFala(frase)}`];
  if (inteira) return [[inteira, frase]];
  const m = frase.match(PEDACOS);
  if (!m) return null;
  const fim = normalizarFala(m[2]) + (frase.endsWith('?') ? '?' : '');
  const a = indice[`${quem}@${normalizarFala(m[1])}`], b = indice[`${quem}@+${fim}`];
  return a && b ? [[a, m[1]], [b, m[2]]] : null;
}

const nomeArquivo = (arq) => (typeof arq === 'string' ? arq : arq.arquivo);

// UM tocador só para todas as falas. O iPhone bloqueia cada tocador novo que começa longe de um toque, e as falas
// quase sempre começam longe (a pergunta vem depois do elogio). Liberado uma vez dentro de um toque (destravar),
// este toca sempre. Nunca crie `new Audio()` por fala. Teste: node e2e/cortes.mjs --iphone
const SILENCIO = 'data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA';
let tocador = null;
let liberado = false;

function garantirTocador() {
  if (!tocador) { tocador = new Audio(); tocador.preload = 'auto'; tocador.setAttribute('playsinline', ''); }
  return tocador;
}

// Falas baixadas antes da hora: ficam na memória e começam na hora, mesmo com a internet ruim.
const MAX_ADIANTADAS = 120, MAX_JUNTAS = 3;
const adiantadas = new Map(); // arquivo -> endereço na memória (null enquanto baixa)
const aBaixar = [];
let baixando = 0;
function adiantarArquivo(nome) {
  if (adiantadas.has(nome) || MUDO) return;
  adiantadas.set(nome, null);
  aBaixar.push(nome);
  baixarProxima();
}
function baixarProxima() {
  while (baixando < MAX_JUNTAS && aBaixar.length) {
    const nome = aBaixar.shift();
    baixando++;
    fetch('assets/voz/' + nome).then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); })
      .then((b) => {
        adiantadas.set(nome, URL.createObjectURL(b.type.startsWith('audio/') ? b : new Blob([b], { type: 'audio/mpeg' })));
        for (const [velha, end] of adiantadas) { // as mais antigas saem da memória
          if (adiantadas.size <= MAX_ADIANTADAS) break;
          if (!end || velha === nome || velha === tocador?.dataset.fala) continue;
          URL.revokeObjectURL(end); adiantadas.delete(velha);
        }
      })
      .catch(() => { adiantadas.delete(nome); })
      .finally(() => { baixando--; baixarProxima(); });
  }
}

// a fala que não começou a soar neste tempo (internet ruim) fica só no balão: a rede nunca segura a brincadeira
const ESPERA_COMECAR = 2500;

function tocarArquivo(nome, texto) {
  return new Promise((resolve) => {
    const a = garantirTocador();
    const url = adiantadas.get(nome) || 'assets/voz/' + nome;
    a.dataset.fala = nome; // o endereço pode ser o da memória: os testes leem o nome aqui
    let feito = false, reserva = null;
    const vez = { calar() { a.pause(); reserva?.parar(); fim(true); } };
    const fim = (ok) => {
      if (feito) return;
      feito = true; clearTimeout(t); clearTimeout(tComeco);
      if (audioAtual === vez) { audioAtual = null; a.onended = null; a.onerror = null; }
      resolve(ok);
    };
    const t = setTimeout(() => vez.calar(), estimarMs(texto) + 4000);
    const tComeco = setTimeout(() => vez.calar(), ESPERA_COMECAR);
    audioAtual = vez;
    a.onended = () => fim(true);
    a.onerror = () => fim(false);
    a.src = url;
    a.play().then(() => { liberado = true; clearTimeout(tComeco); }).catch(async (e) => {
      clearTimeout(tComeco);
      if (feito) return;
      if (e?.name !== 'NotAllowedError') { fim(false); return; }
      // bloqueado: o dedo ainda pode estar encostado; ao sair, destravar() toca esta mesma fala
      await esperar(600);
      if (feito || !a.paused) return;
      reserva = await som.tocarArquivo(url); // última chance: pelo mesmo caminho dos efeitos
      if (!reserva) { fim(false); return; }
      if (feito) { reserva.parar(); return; }
      a.onended = null; a.onerror = null; a.src = SILENCIO; // um toque agora só libera, sem repetir a fala
      reserva.fim.then(() => fim(true));
    });
  });
}

/** gravações, em ordem, que formam a fala: [[arquivo, texto], ...]; [] se não há */
function arquivosDaFala(parte) {
  // a mesma frase pode ter sido gravada por mais de um personagem: "<quem>@<chave>" vem primeiro
  const chave = chaveFala(parte.texto, parte.base);
  const proprio = indice[`${parte.quem}@${chave}`];
  if (proprio) return [[proprio, parte.texto]];
  // sem a fala inteira: se todas as frases dela foram gravadas por quem fala, toca uma depois da outra
  if (parte.base === 'pt') {
    // faltou gravar uma delas? diz as que tem (melhor que calar tudo: no iPhone a voz do aparelho nem sempre sai)
    const partes = frasesDaFala(parte.texto).map((f) => arquivosDaFrase(f, parte.quem)).filter(Boolean);
    if (partes.length) return partes.flat();
  }
  const geral = indice[chave];
  return geral ? [[geral, parte.texto]] : [];
}

async function falarArquivo(parte, g) {
  await carregarIndice();
  const lista = arquivosDaFala(parte);
  if (!lista.length) return false;
  lista.slice(1).forEach(([arq]) => adiantarArquivo(nomeArquivo(arq))); // os pedaços seguintes vêm enquanto o 1º toca
  for (let i = 0; i < lista.length; i++) {
    if (g !== geracao) return true; // calaram no meio
    const ok = await tocarArquivo(nomeArquivo(lista[i][0]), lista[i][1]);
    if (!ok && i === 0) return false;
  }
  return true;
}

// plugin nativo: qual etiqueta do idioma o aparelho tem (consulta uma vez por idioma)
const etiquetaNativa = {}; // base -> Promise<string | null>
function etiquetaDoAparelho(tts, base) {
  if (!etiquetaNativa[base]) {
    etiquetaNativa[base] = (async () => {
      const opcoes = ETIQUETAS[base] || [base];
      if (typeof tts.isLanguageSupported !== 'function') return opcoes[0];
      for (const lang of opcoes) {
        try {
          const r = await Promise.race([tts.isLanguageSupported({ lang }), esperar(1500).then(() => null)]);
          if (r?.supported) return lang;
        } catch { /* tenta a próxima */ }
      }
      // pt-BR sempre tenta (comportamento de antes); outro idioma sem voz instalada: não fala com sotaque errado
      return base === 'pt' ? opcoes[0] : null;
    })();
  }
  return etiquetaNativa[base];
}

async function falarNativo(parte) {
  const tts = window.Capacitor?.Plugins?.TextToSpeech;
  if (!tts?.speak) return false;
  try {
    const lang = await etiquetaDoAparelho(tts, parte.base);
    if (!lang) return false;
    const estr = parte.base !== 'pt';
    nativoEmUso = true;
    await Promise.race([
      tts.speak({
        text: parte.texto, lang, volume: 1,
        rate: (estr ? VELOCIDADE_ESTRANGEIRO : VELOCIDADE)[parte.quem] || 1,
        pitch: (estr ? TOM_ESTRANGEIRO : TOM)[parte.quem] || 1.2,
      }),
      esperar(estimarMs(parte.texto) + 4000),
    ]);
    return true;
  } catch { return false; }
}

async function falarNavegador(parte) {
  if (!temSintese) return false;
  const base = parte.base;
  const chegaram = await esperarVozes(base === 'pt' ? 300 : 900);
  let v = vozEscolhida[base] || null;
  // há vozes, mas nenhuma desse idioma: melhor o balão do que uma voz lendo com a pronúncia errada
  if (chegaram && !v && base !== 'pt') return false;
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(parte.texto);
    u.lang = v?.lang || (ETIQUETAS[base] || [base])[0];
    if (v) u.voice = v;
    const estr = base !== 'pt';
    u.pitch = (estr ? TOM_ESTRANGEIRO : TOM)[parte.quem] || 1.2;
    u.rate = (estr ? VELOCIDADE_ESTRANGEIRO : VELOCIDADE)[parte.quem] || 1;
    let feito = false;
    const fim = () => { if (feito) return; feito = true; clearTimeout(t); resolve(true); };
    u.onend = fim; u.onerror = fim;
    // segurança: alguns navegadores nunca disparam onend
    const t = setTimeout(fim, estimarMs(parte.texto) + 3000);
    sinteseEmUso = true;
    try { speechSynthesis.speak(u); } catch { fim(); }
  });
}

/** tempo para ler o texto (sem voz): ~55 ms por caractere, mínimo 0,9 s, máximo 3,5 s */
export function tempoDeLeitura(texto) {
  return Math.max(900, Math.min(3500, String(texto || '').length * 55));
}

async function falarSilencio(parte) {
  // sem voz: o tempo de um adulto ler o balão em voz alta para a criança
  await esperar(tempoDeLeitura(parte.texto));
  return true;
}

async function falarParte(parte, g) {
  const ligada = !MUDO && (parte.sempre || store.estado.config.voz === true);
  let ok = false;
  if (ligada) {
    ok = await falarArquivo(parte, g);
    if (!ok && g === geracao) ok = await falarNativo(parte);
    if (!ok && g === geracao) ok = await falarNavegador(parte);
  }
  if (!ok && g === geracao) await falarSilencio(parte);
}

async function processar() {
  if (atual || !fila.length) return;
  atual = fila.shift();
  const g = geracao;
  const item = atual;
  avisar({ tipo: 'inicio', quem: item.quem, texto: item.texto, lang: item.base, mostrar: item.mostrar });
  try {
    await falarParte(item, g);
    if (item.extra && g === geracao) await falarParte(item.extra, g);
  } catch { /* nunca trava */ }
  if (g !== geracao) return; // parar() já resolveu e limpou
  avisar({ tipo: 'fim', quem: item.quem, texto: item.texto, lang: item.base, mostrar: item.mostrar });
  atual = null;
  item.resolver();
  processar();
}

/** Ivy bilíngue: { texto, base } da expressão no idioma escolhido, ou null */
function extraBilingue(texto, quem, base) {
  if (quem !== 'ivy' || base !== 'pt') return null;
  const cfg = store.estado.config || {};
  if (cfg.ivyBilingue !== true) return null;
  if (Math.random() > 0.4) return null; // "às vezes"
  let lang = cfg.idioma === 'es' ? 'es' : cfg.idioma === 'ambos' ? (Math.random() < 0.5 ? 'en' : 'es') : 'en';
  const t = traducaoBilingue(texto, lang);
  return t ? { texto: t, base: lang } : null;
}

export const voz = {
  /** dentro de um toque: libera o tocador das falas (iPhone). Barato: depois de liberado não faz nada */
  destravar() {
    if (MUDO || liberado) return;
    const a = garantirTocador();
    if (!audioAtual) a.src = SILENCIO; // há fala bloqueada esperando? então é ela que toca
    a.play().then(() => { liberado = true; }).catch(() => {});
  },

  get falando() { return !!atual; },
  /** a voz em português está ligada (opção dos pais)? */
  get ligada() { return !MUDO && store.estado.config.voz === true; },

  falar(texto, { quem = 'ivy', lang, sempre = false, mostrar } = {}) {
    if (!texto) return Promise.resolve();
    texto = String(texto);
    const base = idiomaBase(lang);
    const item = { texto, quem, base, sempre: sempre || base !== 'pt', mostrar: mostrar || undefined };
    const extra = extraBilingue(texto, quem, base);
    if (extra) {
      item.extra = { texto: extra.texto, quem, base: extra.base, sempre: true };
      item.mostrar = `${mostrar || texto} ${extra.texto}`;
    }
    return new Promise((resolver) => {
      fila.push({ ...item, resolver });
      processar();
      if (fila.length) this.adiantar(texto, { quem, lang }); // esperando a vez: já vai baixando
    });
  },

  /** baixa já as gravações destas falas, para começarem na hora (não toca nada; pode repetir à vontade) */
  async adiantar(textos, { quem = 'ivy', lang } = {}) {
    if (!this.ligada) return;
    await carregarIndice();
    const base = idiomaBase(lang);
    for (const texto of [textos].flat(3)) {
      if (texto) arquivosDaFala({ texto: String(texto), quem, base }).forEach(([arq]) => adiantarArquivo(nomeArquivo(arq)));
    }
  },

  parar() {
    geracao++;
    if (sinteseEmUso) { sinteseEmUso = false; try { speechSynthesis.cancel(); } catch {} }
    if (nativoEmUso) { nativoEmUso = false; try { window.Capacitor?.Plugins?.TextToSpeech?.stop?.(); } catch {} }
    audioAtual?.calar();
    const pendentes = [...fila]; fila.length = 0;
    if (atual) {
      avisar({ tipo: 'fim', quem: atual.quem, texto: atual.texto, lang: atual.base, mostrar: atual.mostrar });
      pendentes.unshift(atual); atual = null;
    }
    pendentes.forEach((p) => p.resolver());
  },

  /**
   * Espera todas as falas terminarem (a atual e as da fila), no máximo `max` ms. É o que os jogos usam antes
   * de seguir adiante, para o elogio nunca ser cortado pela pergunta seguinte. Com a voz desligada resolve na hora.
   */
  async terminar(max = 9000) {
    const ate = performance.now() + max;
    let quieto = 0;
    while (performance.now() < ate) {
      const audivel = this.ligada || atual?.sempre || fila.some((i) => i.sempre);
      if (!audivel) return;
      // uma folguinha de silêncio: falas em pedaços ("Muito bem!" + "Cinco!") entram uma logo depois da outra
      if (atual || fila.length) quieto = 0;
      else if (!quieto) quieto = performance.now();
      else if (performance.now() - quieto >= 100) return;
      await esperar(30);
    }
  },

  ouvir(fn) { ouvintes.add(fn); return () => ouvintes.delete(fn); },

  /** última frase que `quem` começou a dizer (o Leleco repete a última palavra da Ivy) */
  ultimaFala(quem = 'ivy') { return ultimas[quem] || ''; },

  /** carrega o índice de gravações e (se houver) a lista de vozes do navegador */
  preparar() { carregarIndice(); esperarVozes(); },

  /** para a Área dos pais / depuração: quais idiomas têm voz no navegador (o nativo só se sabe ao falar) */
  async vozesDisponiveis() {
    await esperarVozes();
    return { pt: !!vozEscolhida.pt, en: !!vozEscolhida.en, es: !!vozEscolhida.es,
      nomes: { pt: vozEscolhida.pt?.name || null, en: vozEscolhida.en?.name || null, es: vozEscolhida.es?.name || null } };
  },
};
