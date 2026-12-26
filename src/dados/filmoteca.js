// Filmoteca: de onde vem o vídeo de cada desenho do Cineminha.
// CONFIG.desenhos.noApp já vem dentro do app; os outros baixam (core/pacotes.js) de CONFIG.desenhos.endereco.
// Lá também mora o catalogo.json: um desenho novo publicado nele aparece na estante sem atualizar o app.
import { CONFIG } from '../../config.js';
import { store } from '../core/store.js';
import { pacotes } from '../core/pacotes.js';
import { icone } from '../core/icones.js';
import { DESENHOS, proximoDesenho } from './desenhos.js';
import { ARQUIVOS } from './desenhos-arquivos.js';

const { noApp, endereco } = CONFIG.desenhos;
const daCasa = new Set(DESENHOS.map((d) => d.id));
const dentroDoApp = (d) => daCasa.has(d.id) && (noApp === 'todos' || noApp.includes(d.id));
const url = (nome, sha) => `${endereco}${nome}?v=${String(sha).slice(0, 8)}`;

/** 'no-app' | 'guardado' | 'baixando' | 'falta' */
export const fase = (d) => (dentroDoApp(d) ? 'no-app' : pacotes.fase(d.id));
export const daParaVer = (d) => ['no-app', 'guardado'].includes(fase(d));
export const paraBaixar = () => DESENHOS.filter((d) => !dentroDoApp(d));
export const pesoDe = (d) => (d.arquivo || ARQUIVOS[d.id]).bytes;
export function baixar(d) {
  const { bytes, sha } = d.arquivo || ARQUIVOS[d.id];
  return pacotes.baixar({ id: d.id, arquivo: url(`${d.id}.mp4`, sha), bytes, sha });
}
/** { url, soltar } do vídeo; null se precisa baixar */
export const abrir = async (d) => (dentroDoApp(d) ? { url: d.video, soltar() {} } : pacotes.abrir(d.id));

/** o desenho para ver em seguida; sem internet, só entre os que dão para ver agora */
export function proximo(id) {
  const vistos = store.estado.cineminha.vistos;
  return proximoDesenho(id, vistos, pacotes.semRede() ? daParaVer : undefined);
}

// ---------------- desenhos novos (catalogo.json) ----------------
const JOGOS = ['letras', 'numeros', 'colorir'];
const texto = (t, max) => typeof t === 'string' && t.length > 0 && t.length <= max;
/** só aceita o que o app sabe mostrar; qualquer coisa estranha fica de fora */
function valido(x) {
  return x && /^[a-z0-9-]{3,60}$/.test(x.id) && texto(x.nome, 60) && Number.isInteger(x.bytes) && x.bytes > 0 && x.bytes < 40e6
    && /^[0-9a-f]{64}$/.test(x.sha);
}
function brincarDe(b) {
  if (!b || !JOGOS.includes(b.jogo) || !texto(b.texto, 30) || !/^[a-z0-9-]{1,60}$/.test(b.nivel || '')) return null;
  return { texto: b.texto, jogo: b.jogo, nivel: b.nivel, ...(/^[A-ZÀ-Ý0-9]$/.test(b.letra || '') ? { letra: b.letra } : { icone: icone(b.jogo) }) };
}
function juntar(lista) {
  let novos = 0;
  for (const x of Array.isArray(lista) ? lista : []) {
    if (!valido(x) || DESENHOS.some((d) => d.id === x.id)) continue;
    DESENHOS.push({ id: x.id, nome: x.nome, capa: url(`${x.id}.webp`, x.sha), mini: url(`${x.id}-mini.webp`, x.sha),
      brincar: brincarDe(x.brincar), arquivo: { bytes: x.bytes, sha: x.sha } });
    novos++;
  }
  return novos;
}

const HORAS = 6 * 3600e3;
let perguntou = 0;
/** pergunta se há desenho novo (no máximo a cada 6 h); resolve com quantos chegaram. Nunca falha */
export async function procurarNovos() {
  if (noApp === 'todos' || Date.now() - perguntou < HORAS || pacotes.semRede()) return 0;
  perguntou = Date.now();
  try {
    const r = await fetch(`${endereco}catalogo.json`, { cache: 'no-cache', credentials: 'omit', signal: AbortSignal.timeout?.(8000) });
    const { desenhos } = await r.json();
    const novos = juntar(desenhos);
    if (novos) store.mudar((e) => { e.cineminha.catalogo = desenhos.filter((x) => valido(x) && !daCasa.has(x.id)); }, 'cineminha');
    return novos;
  } catch { perguntou = 0; return 0; }
}
juntar(store.estado.cineminha.catalogo);
