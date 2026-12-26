// Pacotes: arquivos pesados (hoje, os desenhos do Cineminha) que não vêm dentro do app. Baixam uma vez e ficam
// guardados no aparelho (IndexedDB), para usar sem internet. Só recebe arquivos: nada é enviado.
//
// Um item é { id, arquivo, bytes, sha }  (arquivo: endereço completo; bytes e sha conferem o que chegou).
//   await pacotes.preparar()            -> lê o que já está guardado (chamado uma vez ao abrir o app)
//   pacotes.fase(id)                    -> 'falta' | 'baixando' | 'guardado'
//   pacotes.progresso(id)               -> 0..1
//   await pacotes.baixar(item)          -> { ok, motivo? }  motivo: 'sem-internet' | 'sem-wifi' | 'sem-espaco' | 'erro' | 'parou'
//                                          (o mesmo item pedido duas vezes baixa uma vez só; continua se a criança sair da tela)
//   pacotes.parar(id)
//   await pacotes.abrir(id)             -> { url, soltar() } | null
//   await pacotes.apagar([ids])         pacotes.guardados() -> [{ id, bytes }]
//   pacotes.ouvir(fn)                   -> fn(id); devolve função que cancela
//   await pacotes.rede()                -> 'wifi' | 'movel' | 'nenhuma'
//
// Na cópia de teste, ?rede=sem | movel | lenta imita sem internet, internet do celular e internet devagar.

import { store } from './store.js';

const SIMULA = new URLSearchParams(location.search).get('rede');
const SEM_NOTICIA_MS = 20000; // sem chegar nada por este tempo: desiste (a criança pode tentar de novo)
const FOLGA = 1.3;            // espaço livre pedido, em relação ao tamanho do arquivo

const prontos = new Map();  // id -> { bytes, sha }
const baixando = new Map(); // id -> { promessa, parte, corte }
const naMemoria = new Map(); // sem IndexedDB (navegação privada): vale só até fechar
const ouvintes = new Set();
const avisar = (id) => { for (const o of [...ouvintes]) { try { o(id); } catch (e) { console.error('[pacotes]', e); } } };

// ---------------- guardar no aparelho ----------------
let banco = null;
function abrirBanco() {
  banco ??= new Promise((resolve) => {
    try {
      const p = indexedDB.open('mundodaivy-pacotes', 1);
      p.onupgradeneeded = () => p.result.createObjectStore('arquivos');
      p.onsuccess = () => resolve(p.result);
      p.onerror = p.onblocked = () => resolve(null);
    } catch { resolve(null); }
  });
  return banco;
}
/** fn(tabela) devolve um pedido do IndexedDB; resolve com o resultado depois de gravado de verdade */
async function noBanco(modo, fn) {
  const b = await abrirBanco();
  if (!b) return undefined;
  return new Promise((resolve, reject) => {
    const t = b.transaction('arquivos', modo);
    const p = fn(t.objectStore('arquivos'));
    t.oncomplete = () => resolve(p?.result);
    t.onabort = t.onerror = () => reject(t.error || p?.error || new Error('banco'));
  });
}
async function guardar(id, registro) {
  if (await abrirBanco()) await noBanco('readwrite', (t) => t.put(registro, id));
  else naMemoria.set(id, registro);
}
const ler = async (id) => naMemoria.get(id) || noBanco('readonly', (t) => t.get(id)).catch(() => null);

let preparo = null;
function preparar() {
  preparo ??= (async () => {
    const [ids, regs] = await Promise.all([noBanco('readonly', (t) => t.getAllKeys()), noBanco('readonly', (t) => t.getAll())]).catch(() => []);
    ids?.forEach((id, i) => prontos.set(id, { bytes: regs[i].bytes, sha: regs[i].sha }));
  })();
  return preparo;
}

// ---------------- rede ----------------
async function rede() {
  if (SIMULA === 'sem') return 'nenhuma';
  if (SIMULA === 'movel') return 'movel';
  try {
    const s = await window.Capacitor?.Plugins?.Network?.getStatus?.();
    if (s) return !s.connected ? 'nenhuma' : s.connectionType === 'cellular' ? 'movel' : 'wifi';
  } catch { /* sem o plugin: pergunta ao navegador */ }
  if (navigator.onLine === false) return 'nenhuma';
  return navigator.connection?.type === 'cellular' ? 'movel' : 'wifi';
}
const semRede = () => SIMULA === 'sem' || navigator.onLine === false;

// ---------------- baixar ----------------
class Motivo extends Error { constructor(m) { super(m); this.motivo = m; } }

async function temEspaco(bytes) {
  try {
    const { quota, usage } = await navigator.storage.estimate();
    return !quota || quota - usage > bytes * FOLGA;
  } catch { return true; }
}
async function confere(blob, sha) {
  if (!sha || !globalThis.crypto?.subtle) return true; // endereço sem https (teste no celular): só o tamanho confere
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', await blob.arrayBuffer()));
  return [...h].map((x) => x.toString(16).padStart(2, '0')).join('') === sha;
}

async function buscar(item, eu) {
  const r = await rede();
  if (r === 'nenhuma') throw new Motivo('sem-internet');
  if (r === 'movel' && store.estado.config.soWifi !== false) throw new Motivo('sem-wifi');
  if (!(await temEspaco(item.bytes))) throw new Motivo('sem-espaco');
  if (eu.corte.signal.aborted) throw new Motivo('parou');
  let calado = 0;
  const vigiar = () => { clearTimeout(calado); calado = setTimeout(() => { eu.demorou = true; eu.corte.abort(); }, SEM_NOTICIA_MS); };
  try {
    vigiar();
    const resp = await fetch(item.arquivo, { signal: eu.corte.signal, cache: 'no-store', credentials: 'omit' });
    if (!resp.ok || !resp.body) throw new Motivo('erro');
    const leitor = resp.body.getReader(), partes = [];
    let chegou = 0, aviso = 0;
    for (;;) {
      const { done, value } = await leitor.read();
      if (done) break;
      vigiar();
      partes.push(value); chegou += value.length;
      if (chegou > item.bytes) throw new Motivo('erro');
      eu.parte = chegou / item.bytes;
      if (SIMULA === 'lenta') await new Promise((ok) => setTimeout(ok, value.length / 1000)); // ~1 MB por segundo
      if (performance.now() - aviso > 100) { aviso = performance.now(); avisar(item.id); }
    }
    clearTimeout(calado);
    const blob = new Blob(partes, { type: 'video/mp4' });
    if (blob.size !== item.bytes || !(await confere(blob, item.sha))) throw new Motivo('erro');
    if (eu.corte.signal.aborted) throw new Motivo('parou');
    await guardar(item.id, { blob, bytes: item.bytes, sha: item.sha });
  } catch (e) {
    if (e instanceof Motivo) throw e;
    if (eu.corte.signal.aborted && !eu.demorou) throw new Motivo('parou');
    if (e?.name === 'QuotaExceededError') throw new Motivo('sem-espaco');
    throw new Motivo((await rede()) === 'nenhuma' || eu.demorou ? 'sem-internet' : 'erro');
  } finally { clearTimeout(calado); eu.corte.abort(); }
}

function baixar(item) {
  const ja = baixando.get(item.id);
  if (ja) return ja.promessa;
  if (prontos.get(item.id)?.sha === item.sha) return Promise.resolve({ ok: true });
  const eu = { parte: 0, corte: new AbortController(), demorou: false };
  baixando.set(item.id, eu);
  eu.promessa = buscar(item, eu).then(() => {
    prontos.set(item.id, { bytes: item.bytes, sha: item.sha });
    navigator.storage?.persist?.().catch(() => {}); // pede ao aparelho para não apagar sozinho
    return { ok: true };
  }, (e) => ({ ok: false, motivo: e.motivo || 'erro' })).then((r) => { baixando.delete(item.id); avisar(item.id); return r; });
  avisar(item.id);
  return eu.promessa;
}

async function abrir(id) {
  const r = await ler(id);
  if (!r?.blob) { if (prontos.delete(id)) avisar(id); return null; } // o aparelho apagou: volta a ser "falta"
  const url = URL.createObjectURL(r.blob);
  return { url, soltar: () => URL.revokeObjectURL(url) };
}

async function apagar(ids) {
  for (const id of ids) {
    baixando.get(id)?.corte.abort();
    naMemoria.delete(id);
    await noBanco('readwrite', (t) => t.delete(id)).catch(() => {});
    prontos.delete(id); avisar(id);
  }
}

export const pacotes = {
  preparar, rede, semRede, baixar, abrir, apagar,
  fase: (id) => (baixando.has(id) ? 'baixando' : prontos.has(id) ? 'guardado' : 'falta'),
  progresso: (id) => baixando.get(id)?.parte ?? (prontos.has(id) ? 1 : 0),
  parar: (id) => baixando.get(id)?.corte.abort(),
  guardados: () => [...prontos].map(([id, r]) => ({ id, bytes: r.bytes })),
  ouvir(fn) { ouvintes.add(fn); return () => ouvintes.delete(fn); },
};
