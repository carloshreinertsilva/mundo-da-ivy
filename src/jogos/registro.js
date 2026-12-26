// Lista dos minijogos na ordem da casa (PLANO §2).
// Os módulos são carregados com import() dinâmico e tolerante a falha: se src/jogos/<id>/index.js
// ainda não existir (ou tiver erro), a ilha aparece como "em breve" e nada quebra.
// Quando o arquivo aparecer, ele funciona sem mexer aqui.

import { store } from '../core/store.js';
import { fasesSurpresa } from './surpresa.js';
import { carregarEstilo } from '../core/ui.js';

export const JOGOS = [
  { id: 'amora', nome: 'Amora', cor: '#A77BCB', grupo: 'amora' },
  { id: 'letras', nome: 'Letras', cor: '#F0508A', grupo: 'aprender' },
  { id: 'numeros', nome: 'Números', cor: '#FFC93C', grupo: 'aprender' },
  { id: 'bichos', nome: 'Bichos', cor: '#9CD66B', grupo: 'brincar' },
  { id: 'memoria', nome: 'Memória', cor: '#A77BCB', grupo: 'brincar' },
  { id: 'quebracabeca', nome: 'Quebra-cabeça', cor: '#FF9F45', grupo: 'brincar' },
  { id: 'musica', nome: 'Música', cor: '#5CC8A8', grupo: 'criar' },
  { id: 'tracar', nome: 'Escrever', cor: '#3D6FD9', grupo: 'aprender' },
  { id: 'colorir', nome: 'Colorir', cor: '#FF7A6B', grupo: 'criar' },
  { id: 'desenhar', nome: 'Desenhar', cor: '#8FD8E8', grupo: 'criar' },
  { id: 'idiomas', nome: 'Idiomas', cor: '#4FB3E8', grupo: 'aprender' },
  { id: 'mexer', nome: 'Mexe-Mexe', cor: '#FF8C5A', grupo: 'brincar' },
  { id: 'cade', nome: 'Cadê?', cor: '#FFB347', grupo: 'brincar' },
  { id: 'junto', nome: 'Jogar junto', cor: '#F78FB3', grupo: 'brincar' },
  { id: 'sentir', nome: 'Sentir', cor: '#F9A03F', grupo: 'aprender' },
  { id: 'rotina', nome: 'Meu dia', cor: '#66C7C0', grupo: 'aprender' },
  { id: 'karaoke', nome: 'Karaokê', cor: '#B388EB', grupo: 'criar' },
  { id: 'cozinha', nome: 'Cozinha', cor: '#7CC96B', grupo: 'brincar' },
];

// A casa mostra poucas opções de cada vez: a Amora e três caminhos; cada caminho abre as suas ilhas.
export const GRUPOS = [
  { id: 'aprender', nome: 'Aprender', cor: '#F0508A', icone: 'letras' },
  { id: 'brincar', nome: 'Brincar', cor: '#9CD66B', arte: 'bola' },
  { id: 'criar', nome: 'Criar', cor: '#8FD8E8', arte: 'paleta' },
];
/** caminho da casa onde o jogo mora (jogo novo sem grupo cai em "brincar"); null = fica solto na casa */
export function grupoDoJogo(id) {
  const g = JOGOS.find((j) => j.id === id)?.grupo ?? 'brincar';
  return GRUPOS.some((x) => x.id === g) ? g : null;
}

const cache = new Map(); // id -> Promise<modulo | null>

function validar(id, m) {
  const j = m?.default;
  if (!j || typeof j.criar !== 'function' || typeof j.niveis !== 'function') {
    console.warn(`[registro] src/jogos/${id}/index.js não segue o contrato (precisa de criar e niveis).`);
    return null;
  }
  // folha de estilo própria do jogo (opcional): estilo: new URL('./estilo.css', import.meta.url).href
  if (j.estilo) return carregarEstilo(j.estilo).then(() => j);
  return j;
}

/** devolve o objeto do jogo (export default) ou null se não existir / falhar */
export function carregarJogo(id) {
  if (!cache.has(id)) {
    cache.set(id, import(`./${id}/index.js`)
      .then((m) => validar(id, m))
      .catch((e) => {
        // módulo ausente é normal durante o desenvolvimento; erro de sintaxe merece aviso
        if (!/fetch|import|Failed to load|404|Cannot find|dynamically imported/i.test(String(e?.message))) {
          console.warn(`[registro] não consegui carregar o jogo "${id}":`, e);
        }
        return null;
      }));
  }
  return cache.get(id);
}

/** carrega todos (em paralelo); devolve [{ ...meta, jogo | null }] na ordem da casa */
export async function carregarTodos() {
  const r = await Promise.all(JOGOS.map(async (meta) => ({ ...meta, jogo: await carregarJogo(meta.id) })));
  return r;
}

export function metaDoJogo(id) { return JOGOS.find((j) => j.id === id) || null; }

/**
 * níveis do jogo para a faixa, com índice (0-based); [] se o jogo não existe.
 * Quem termina a trilha ganha fases surpresa, sem fim: as já vencidas e mais uma por fazer (ver surpresa.js).
 */
export function niveisDe(jogo, faixa) {
  try {
    const trilha = jogo?.niveis?.(faixa) || [];
    const venceu = (id) => store.estrelas(jogo.id, faixa, id) > 0;
    let quantas = 0;
    if (jogo?.tipo !== 'livre' && trilha.length && trilha.every((n) => venceu(n.id))) {
      for (quantas = 1; venceu(`surpresa-${quantas}`);) quantas++;
    }
    const lista = quantas ? [...trilha, ...fasesSurpresa(jogo.id, faixa, quantas, trilha)] : trilha;
    return lista.map((n, i) => ({ ...n, id: n.id ?? `n${i + 1}`, indice: i }));
  } catch (e) {
    console.error('[registro] niveis()', jogo?.id, e);
    return [];
  }
}
